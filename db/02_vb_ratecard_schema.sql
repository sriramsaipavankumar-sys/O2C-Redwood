--==============================================================
-- 02_vb_ratecard_schema.sql
-- Phase 1.2 — Volume Billing Rate Card (T1) schema
-- Run as:  CLEANSERITE
--
-- Drops the SQL-Server dialect skeletons from rm_schema_volume.sql
-- and recreates as Oracle DDL aligned with VB spec (v2).
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT [0/6] Drop legacy SQL-Server skeletons (if present)
PROMPT ============================================================

DECLARE
  PROCEDURE drop_if(p_name VARCHAR2) IS
  BEGIN
    EXECUTE IMMEDIATE 'DROP TABLE ' || p_name || ' CASCADE CONSTRAINTS PURGE';
  EXCEPTION WHEN OTHERS THEN
    IF SQLCODE = -942 THEN NULL; ELSE RAISE; END IF;
  END;
BEGIN
  drop_if('rm_accrued_volumes');
  drop_if('rm_revenue_results');
  drop_if('rm_volume_slabs');
  drop_if('rm_volume_detail');
  drop_if('rm_volume_rate_card');
END;
/


PROMPT ============================================================
PROMPT [1/6] RM_VB_RATE_CARD  — header
PROMPT ============================================================

CREATE TABLE rm_vb_rate_card (
  RATE_CARD_ID       NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  RATE_CARD_NUMBER   VARCHAR2(40 CHAR),                    -- human-readable, populated by trigger
  CLIENT_ID          VARCHAR2(50 CHAR),                    -- FK → RM_CUSTOMER.CUSTOMER_ID
  CLIENT_NAME        VARCHAR2(150 CHAR) NOT NULL,          -- denormalised for reporting
  OPPORTUNITY_NAME   VARCHAR2(125 CHAR) NOT NULL,
  OPPORTUNITY_ID     VARCHAR2(50 CHAR),
  CURRENCY_CODE      VARCHAR2(10 CHAR)  NOT NULL,          -- FK → RM_CURRENCY_MASTER
  CONTRACT_NUMBER    VARCHAR2(40 CHAR),
  STATUS             VARCHAR2(20)       DEFAULT 'Draft' NOT NULL,
  VERSION_NO         NUMBER             DEFAULT 1 NOT NULL,
  CREATED_BY         VARCHAR2(100)      NOT NULL,
  CREATED_ON         TIMESTAMP          DEFAULT SYSTIMESTAMP NOT NULL,
  UPDATED_BY         VARCHAR2(100),
  UPDATED_ON         TIMESTAMP,
  SUBMITTED_BY       VARCHAR2(100),
  SUBMITTED_ON       TIMESTAMP,
  L1_APPROVED_BY     VARCHAR2(100),
  L1_APPROVED_ON     TIMESTAMP,
  L2_APPROVED_BY     VARCHAR2(100),
  L2_APPROVED_ON     TIMESTAMP,
  CANCELLED_BY       VARCHAR2(100),
  CANCELLED_ON       TIMESTAMP,
  REJECTION_REASON   VARCHAR2(500 CHAR),
  CONSTRAINT chk_vb_rc_status CHECK (status IN
    ('Draft','PendingL1','PendingL2','Approved','Rejected','Cancelled')),
  CONSTRAINT fk_vb_rc_client   FOREIGN KEY (client_id)
    REFERENCES rm_customer(customer_id),
  CONSTRAINT fk_vb_rc_currency FOREIGN KEY (currency_code)
    REFERENCES rm_currency_master(currency_code)
);

CREATE INDEX ix_vb_rc_client  ON rm_vb_rate_card(client_id);
CREATE INDEX ix_vb_rc_status  ON rm_vb_rate_card(status);
CREATE INDEX ix_vb_rc_opp     ON rm_vb_rate_card(opportunity_name);

-- Auto-populate human-readable Rate Card Number: RC-YYYY-NNNNNN
CREATE SEQUENCE seq_vb_rate_card_num START WITH 100001 INCREMENT BY 1 NOCACHE;

CREATE OR REPLACE TRIGGER trg_vb_rc_number
BEFORE INSERT ON rm_vb_rate_card
FOR EACH ROW
BEGIN
  IF :NEW.rate_card_number IS NULL THEN
    :NEW.rate_card_number :=
      'RC-' || TO_CHAR(SYSDATE,'YYYY') || '-' || seq_vb_rate_card_num.NEXTVAL;
  END IF;
END;
/


PROMPT ============================================================
PROMPT [2/6] RM_VB_RATE_CARD_LINE  — per Item/Unit line
PROMPT ============================================================

CREATE TABLE rm_vb_rate_card_line (
  LINE_ID             NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  RATE_CARD_ID        NUMBER             NOT NULL,
  LINE_NO             NUMBER             NOT NULL,
  ITEM_ID             VARCHAR2(50 CHAR)  NOT NULL,         -- FK → RM_MASTER_CATALOGUE
  ITEM_NAME           VARCHAR2(150 CHAR) NOT NULL,         -- denormalised
  UNIT_ID             VARCHAR2(50 CHAR)  NOT NULL,         -- FK → RM_UNIT_CATALOGUE
  UNIT_NAME           VARCHAR2(100 CHAR) NOT NULL,
  RATE_TYPE           VARCHAR2(30 CHAR)  NOT NULL,
  RATE                NUMBER(18,4),                        -- Flat Rate
  FIXED_AMOUNT        NUMBER(18,4),                        -- Fixed Amount
  -- MBG
  MBG_APPLICABLE      VARCHAR2(3)        DEFAULT 'No' NOT NULL,
  MBG_AMOUNT          NUMBER(18,4),
  -- Deadband
  DEADBAND_APPLICABLE VARCHAR2(3)        DEFAULT 'No' NOT NULL,
  DEADBAND_TYPE       VARCHAR2(30 CHAR),                   -- Flat / Tier Based / Tier Range Based
  BASELINE_VOLUME     NUMBER(18,4),
  UPSIDE_PCT          NUMBER(5,2),                         -- e.g. 10 → 10%
  DOWNSIDE_PCT        NUMBER(5,2),
  ARC_UNIT_RATE       NUMBER(18,4),                        -- Flat deadband only
  RRC_UNIT_RATE       NUMBER(18,4),                        -- Flat deadband only
  REVENUE_CALC_FROM   VARCHAR2(20 CHAR),                   -- Baseline Volume / Deadband Volume
  QUARTERLY_ADHOC     VARCHAR2(3)        DEFAULT 'No',
  CONSTRAINT fk_vb_rcl_hdr  FOREIGN KEY (rate_card_id)
    REFERENCES rm_vb_rate_card(rate_card_id) ON DELETE CASCADE,
  CONSTRAINT fk_vb_rcl_item FOREIGN KEY (item_id)
    REFERENCES rm_master_catalogue(item_id),
  CONSTRAINT fk_vb_rcl_unit FOREIGN KEY (unit_id)
    REFERENCES rm_unit_catalogue(unit_id),
  CONSTRAINT chk_vb_rcl_rate_type CHECK (rate_type IN
    ('Flat','Slab Incremental','Slab Bulk','Fixed Amount')),
  CONSTRAINT chk_vb_rcl_mbg_flag  CHECK (mbg_applicable      IN ('Yes','No')),
  CONSTRAINT chk_vb_rcl_db_flag   CHECK (deadband_applicable IN ('Yes','No')),
  CONSTRAINT chk_vb_rcl_db_type   CHECK (deadband_type IS NULL OR deadband_type IN
    ('Flat','Tier Based','Tier Range Based')),
  CONSTRAINT chk_vb_rcl_mbg_amt   CHECK (mbg_applicable = 'No' OR mbg_amount > 0),
  -- RULE-VB-T04: deadband disabled for slab rate types
  CONSTRAINT chk_vb_rcl_db_slab   CHECK (
     deadband_applicable = 'No'
     OR rate_type NOT IN ('Slab Incremental','Slab Bulk'))
);

CREATE UNIQUE INDEX uk_vb_rcl_lineno   ON rm_vb_rate_card_line(rate_card_id, line_no);
CREATE INDEX ix_vb_rcl_item  ON rm_vb_rate_card_line(item_id);
CREATE INDEX ix_vb_rcl_unit  ON rm_vb_rate_card_line(unit_id);


PROMPT ============================================================
PROMPT [3/6] RM_VB_RATE_CARD_SLAB  — volume slabs (Slab Incr/Bulk)
PROMPT ============================================================

CREATE TABLE rm_vb_rate_card_slab (
  SLAB_ID      NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LINE_ID      NUMBER             NOT NULL,
  SLAB_NO      NUMBER             NOT NULL,
  VOLUME_FROM  NUMBER(18,4)       NOT NULL,
  VOLUME_TO    NUMBER(18,4),                                  -- NULL = open upper
  SLAB_RATE    NUMBER(18,4)       NOT NULL,
  CONSTRAINT fk_vb_slab_line FOREIGN KEY (line_id)
    REFERENCES rm_vb_rate_card_line(line_id) ON DELETE CASCADE,
  CONSTRAINT chk_vb_slab_range
    CHECK (volume_to IS NULL OR volume_to > volume_from)
);

CREATE UNIQUE INDEX uk_vb_slab_no ON rm_vb_rate_card_slab(line_id, slab_no);


PROMPT ============================================================
PROMPT [4/6] RM_VB_RATE_CARD_TIER  — ARC/RRC deadband tiers
PROMPT ============================================================

CREATE TABLE rm_vb_rate_card_tier (
  TIER_ID               NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LINE_ID               NUMBER             NOT NULL,
  DIRECTION             VARCHAR2(3)        NOT NULL,          -- ARC | RRC
  TIER_NO               NUMBER             NOT NULL,          -- 0 = tier-0 (4a2 only), 1..n = outer tiers
  TIER_LABEL            VARCHAR2(20 CHAR)  NOT NULL,
  UNIT_RATE_CHANGE_PCT  NUMBER(6,2)        NOT NULL,
  TIER_UNIT_RATE        NUMBER(18,4),                         -- Tier Based
  TIER_AMOUNT           NUMBER(18,4),                         -- Tier Range Based
  VOLUME_FROM           NUMBER(18,4),
  VOLUME_TO             NUMBER(18,4),
  CONSTRAINT fk_vb_tier_line FOREIGN KEY (line_id)
    REFERENCES rm_vb_rate_card_line(line_id) ON DELETE CASCADE,
  CONSTRAINT chk_vb_tier_dir CHECK (direction IN ('ARC','RRC'))
);

CREATE UNIQUE INDEX uk_vb_tier_no
  ON rm_vb_rate_card_tier(line_id, direction, tier_no);


PROMPT ============================================================
PROMPT [5/6] RM_VB_RATE_CARD_APPROVAL  — audit trail
PROMPT ============================================================

CREATE TABLE rm_vb_rate_card_approval (
  APPROVAL_ID    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  RATE_CARD_ID   NUMBER             NOT NULL,
  ACTION         VARCHAR2(20 CHAR)  NOT NULL,              -- Submit|ApproveL1|ApproveL2|Reject|Cancel|Copy
  PREV_STATUS    VARCHAR2(20),
  NEW_STATUS     VARCHAR2(20),
  PERFORMED_BY   VARCHAR2(100)      NOT NULL,
  PERFORMED_ON   TIMESTAMP          DEFAULT SYSTIMESTAMP,
  COMMENTS       VARCHAR2(1000 CHAR),
  CONSTRAINT fk_vb_rca_hdr FOREIGN KEY (rate_card_id)
    REFERENCES rm_vb_rate_card(rate_card_id) ON DELETE CASCADE,
  CONSTRAINT chk_vb_rca_action CHECK (action IN
    ('Submit','ApproveL1','ApproveL2','Reject','Cancel','Copy'))
);

CREATE INDEX ix_vb_rca_hdr ON rm_vb_rate_card_approval(rate_card_id);


PROMPT ============================================================
PROMPT [6/6] Refresh lock-flag views (RULE-VB-M08)
PROMPT ============================================================

-- Now that RM_VB_RATE_CARD_LINE exists, redefine the views so
-- IS_LOCKED = 'Y' when the item/unit is referenced by any
-- Rate Card not in 'Cancelled' status.

CREATE OR REPLACE VIEW v_vb_catalogue_item_lock AS
  SELECT mc.item_id,
         mc.item_name,
         mc.description,
         mc.status,
         CASE WHEN EXISTS (
           SELECT 1
             FROM rm_vb_rate_card_line rcl
             JOIN rm_vb_rate_card      rc  ON rc.rate_card_id = rcl.rate_card_id
            WHERE rcl.item_id = mc.item_id
              AND rc.status <> 'Cancelled'
         ) THEN 'Y' ELSE 'N' END                    AS is_locked,
         mc.created_by, mc.created_on, mc.updated_by, mc.updated_on
    FROM rm_master_catalogue mc;

CREATE OR REPLACE VIEW v_vb_catalogue_unit_lock AS
  SELECT u.unit_id,
         u.unit_name,
         u.description,
         u.status,
         CASE WHEN EXISTS (
           SELECT 1
             FROM rm_vb_rate_card_line rcl
             JOIN rm_vb_rate_card      rc  ON rc.rate_card_id = rcl.rate_card_id
            WHERE rcl.unit_id = u.unit_id
              AND rc.status <> 'Cancelled'
         ) THEN 'Y' ELSE 'N' END                    AS is_locked
    FROM rm_unit_catalogue u;

PROMPT >> 02_vb_ratecard_schema.sql complete.


--==============================================================
-- Rollback (commented). Run in reverse order to undo this script.
--==============================================================
-- DROP VIEW  v_vb_catalogue_unit_lock;
-- DROP VIEW  v_vb_catalogue_item_lock;
-- DROP TABLE rm_vb_rate_card_approval CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_rate_card_tier     CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_rate_card_slab     CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_rate_card_line     CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_rate_card          CASCADE CONSTRAINTS PURGE;
-- DROP SEQUENCE seq_vb_rate_card_num;
