--==============================================================
-- 01_vb_delta_masters.sql
-- Phase 1.1 — Delta on existing master tables for Volume Billing
-- Run as:  CLEANSERITE
-- Idempotent: yes (every ALTER/CREATE is guarded).
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT [1/4] RM_CURRENCY_CONVERSION  — add VB fields + auto-calc
PROMPT ============================================================

-- ---------------- M4: Conversion Factor --------------------
-- Existing columns (from rm_schema_setup.sql):
--   CONVERSION_ID, FROM_CURRENCY, TO_CURRENCY, CONVERSION_RATE, EFFECTIVE_DATE
-- VB spec additions:
--   MULTIPLIER_RATE (NUMBER 18,6)
--   DIVISOR         (NUMBER 18,6)
--   EFFECTIVE_START_DATE (DATE)  — alias of EFFECTIVE_DATE kept
--   STATUS          (VARCHAR2 'Active'|'Inactive')
--   CREATED_BY, CREATED_ON, UPDATED_BY, UPDATED_ON

DECLARE
  PROCEDURE add_col(p_col VARCHAR2, p_def VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'ALTER TABLE rm_currency_conversion ADD (' || p_col || ' ' || p_def || ')';
  EXCEPTION WHEN OTHERS THEN
    IF SQLCODE = -1430 THEN NULL;             -- column already exists
    ELSE RAISE;
    END IF;
  END;
BEGIN
  add_col('MULTIPLIER_RATE',     'NUMBER(18,6)');
  add_col('DIVISOR',             'NUMBER(18,6)');
  add_col('EFFECTIVE_START_DATE','DATE DEFAULT SYSDATE');
  add_col('STATUS',              'VARCHAR2(20) DEFAULT ''Active''');
  add_col('CREATED_BY',          'VARCHAR2(100)');
  add_col('CREATED_ON',          'TIMESTAMP DEFAULT SYSTIMESTAMP');
  add_col('UPDATED_BY',          'VARCHAR2(100)');
  add_col('UPDATED_ON',          'TIMESTAMP');
END;
/

-- Copy legacy EFFECTIVE_DATE into EFFECTIVE_START_DATE where null
UPDATE rm_currency_conversion
   SET effective_start_date = NVL(effective_start_date, effective_date)
 WHERE effective_start_date IS NULL AND effective_date IS NOT NULL;
COMMIT;

-- Auto-calc trigger: entering MULTIPLIER_RATE computes DIVISOR and v-v.
CREATE OR REPLACE TRIGGER trg_vb_conv_autocalc
BEFORE INSERT OR UPDATE OF multiplier_rate, divisor ON rm_currency_conversion
FOR EACH ROW
BEGIN
  IF :NEW.multiplier_rate IS NOT NULL AND :NEW.divisor IS NULL THEN
     :NEW.divisor := ROUND(1 / :NEW.multiplier_rate, 6);
  ELSIF :NEW.divisor IS NOT NULL AND :NEW.multiplier_rate IS NULL THEN
     :NEW.multiplier_rate := ROUND(1 / :NEW.divisor, 6);
  END IF;
  -- Back-compat: keep legacy CONVERSION_RATE in sync with multiplier
  IF :NEW.multiplier_rate IS NOT NULL THEN
     :NEW.conversion_rate := :NEW.multiplier_rate;
  END IF;
  -- Audit
  IF INSERTING THEN
     :NEW.created_on := SYSTIMESTAMP;
  END IF;
  :NEW.updated_on := SYSTIMESTAMP;
END;
/

-- Guard: rule RULE-VB-M04 (currencyFrom != currencyTo)
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE rm_currency_conversion
    ADD CONSTRAINT chk_vb_conv_diff
    CHECK (from_currency <> to_currency)';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE IN (-2264, -2260) THEN NULL; ELSE RAISE; END IF;
END;
/


PROMPT ============================================================
PROMPT [2/4] RM_MASTER_CATALOGUE  — add STATUS + case-insens. uniq
PROMPT ============================================================

-- VB spec additions (M5 Items panel):
--   STATUS, CREATED_BY, CREATED_ON, UPDATED_BY, UPDATED_ON
DECLARE
  PROCEDURE add_col(p_col VARCHAR2, p_def VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'ALTER TABLE rm_master_catalogue ADD (' || p_col || ' ' || p_def || ')';
  EXCEPTION WHEN OTHERS THEN
    IF SQLCODE = -1430 THEN NULL; ELSE RAISE; END IF;
  END;
BEGIN
  add_col('STATUS',     'VARCHAR2(20) DEFAULT ''Active''');
  add_col('CREATED_BY', 'VARCHAR2(100)');
  add_col('CREATED_ON', 'TIMESTAMP DEFAULT SYSTIMESTAMP');
  add_col('UPDATED_BY', 'VARCHAR2(100)');
  add_col('UPDATED_ON', 'TIMESTAMP');
END;
/

-- RULE-VB-M06: case-insensitive uniqueness on ITEM_NAME
BEGIN
  EXECUTE IMMEDIATE 'CREATE UNIQUE INDEX uk_vb_item_name_ci
    ON rm_master_catalogue (UPPER(item_name))';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE = -955 THEN NULL; ELSE RAISE; END IF;       -- already exists
END;
/


PROMPT ============================================================
PROMPT [3/4] RM_UNIT_CATALOGUE  — reuse existing, add case-insens uniq
PROMPT ============================================================

-- RM_UNIT_CATALOGUE already exists in CLEANSERITE with:
--   (unit_id VARCHAR2, unit_name VARCHAR2, description VARCHAR2, status VARCHAR2)
-- We only need RULE-VB-M07: case-insensitive uniqueness on UNIT_NAME.

BEGIN
  EXECUTE IMMEDIATE 'CREATE UNIQUE INDEX uk_vb_unit_name_ci
    ON rm_unit_catalogue (UPPER(unit_name))';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE = -955 THEN NULL; ELSE RAISE; END IF;         -- index exists
END;
/


PROMPT ============================================================
PROMPT [4/4] V_VB_CATALOGUE_ITEM_LOCK  — lock-flag view (RULE-M08)
PROMPT ============================================================

-- Exposes a boolean IS_LOCKED per item/unit to drive the Master
-- Catalogue UI lock icon. "Locked" = referenced by ≥1 non-Cancelled
-- Rate Card. Defined against the new RM_VB_RATE_CARD_LINE created
-- in script 02 — CREATE OR REPLACE at that time.

-- Placeholder so this script can run before 02:
CREATE OR REPLACE VIEW v_vb_catalogue_item_lock AS
  SELECT item_id,
         item_name,
         description,
         status,
         'N'                                AS is_locked,
         created_by, created_on, updated_by, updated_on
    FROM rm_master_catalogue;

CREATE OR REPLACE VIEW v_vb_catalogue_unit_lock AS
  SELECT unit_id,
         unit_name,
         description,
         status,
         'N'                                AS is_locked
    FROM rm_unit_catalogue;

PROMPT >> 01_vb_delta_masters.sql complete.


--==============================================================
-- Rollback (commented). Uncomment to reverse this script only.
--==============================================================
-- DROP VIEW  v_vb_catalogue_unit_lock;
-- DROP VIEW  v_vb_catalogue_item_lock;
-- DROP INDEX uk_vb_unit_name_ci;
-- DROP INDEX uk_vb_item_name_ci;
-- ALTER TABLE rm_master_catalogue DROP (STATUS, CREATED_BY, CREATED_ON, UPDATED_BY, UPDATED_ON);
-- DROP TRIGGER trg_vb_conv_autocalc;
-- ALTER TABLE rm_currency_conversion DROP CONSTRAINT chk_vb_conv_diff;
-- ALTER TABLE rm_currency_conversion DROP (MULTIPLIER_RATE, DIVISOR, EFFECTIVE_START_DATE, STATUS, CREATED_BY, CREATED_ON, UPDATED_BY, UPDATED_ON);
