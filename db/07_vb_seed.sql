--==============================================================
-- 07_vb_seed.sql
-- Phase 1.7 — Minimal seed data for Volume Billing smoke test
-- Run as:  CLEANSERITE
--
-- Seeds:
--   * a pair of catalogue items + units (M5/M6 demo)
--   * one sample project tied to an existing customer
--   * one currency-conversion row (USD→INR) if missing
-- Idempotent: each INSERT is guarded by MERGE / NOT EXISTS.
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT [1/4] Master Catalogue — Items
PROMPT ============================================================

MERGE INTO rm_master_catalogue mc
USING (SELECT 'VB-ITEM-001' item_id, 'Transactions Processed' item_name,
              'Count of completed transactions' description FROM dual
       UNION ALL
       SELECT 'VB-ITEM-002', 'Invoices Processed',
              'Count of invoices processed end-to-end' FROM dual
       UNION ALL
       SELECT 'VB-ITEM-003', 'Tickets Resolved',
              'Count of support tickets closed' FROM dual) s
ON (UPPER(mc.item_name) = UPPER(s.item_name))
WHEN NOT MATCHED THEN
  INSERT (item_id, item_name, description, status, created_by, created_on)
  VALUES (s.item_id, s.item_name, s.description, 'Active', 'SEED', SYSTIMESTAMP);

PROMPT ============================================================
PROMPT [2/4] Catalogue Units  (uses existing RM_UNIT_CATALOGUE)
PROMPT ============================================================

MERGE INTO rm_unit_catalogue u
USING (SELECT 'Transactions' unit_name, 'Per-transaction unit'        description FROM dual UNION ALL
       SELECT 'Invoices',     'Per-invoice unit'                       FROM dual UNION ALL
       SELECT 'Tickets',      'Per-ticket unit'                        FROM dual) s
ON (UPPER(u.unit_name) = UPPER(s.unit_name))
WHEN NOT MATCHED THEN
  INSERT (unit_id, unit_name, description, status)
  VALUES (SYS_GUID(), s.unit_name, s.description, 'Active');


PROMPT ============================================================
PROMPT [3/4] Currency conversion USD->INR (demo)
PROMPT ============================================================

DECLARE
  l_cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO l_cnt FROM rm_currency_conversion
   WHERE from_currency = 'USD' AND to_currency = 'INR';
  IF l_cnt = 0 THEN
    INSERT INTO rm_currency_conversion (
      from_currency, to_currency, multiplier_rate,
      effective_start_date, status, created_by)
    VALUES ('USD', 'INR', 83.500000, SYSDATE, 'Active', 'SEED');
  END IF;
END;
/


PROMPT ============================================================
PROMPT [4/4] Sample project (uses first existing customer)
PROMPT ============================================================

DECLARE
  l_cust VARCHAR2(50);
  l_cnt  NUMBER;
BEGIN
  SELECT COUNT(*) INTO l_cnt FROM rm_vb_project WHERE project_number = 'PRJ-VB-0001';
  IF l_cnt = 0 THEN
    SELECT MIN(customer_id) INTO l_cust FROM rm_customer;
    IF l_cust IS NULL THEN
      DBMS_OUTPUT.PUT_LINE('  SKIP — no rows in RM_CUSTOMER yet; seed a customer first.');
    ELSE
      INSERT INTO rm_vb_project (
        project_number, project_name, customer_id, status, created_by)
      VALUES ('PRJ-VB-0001', 'VB Smoke Test Project', l_cust, 'Active', 'SEED');
      DBMS_OUTPUT.PUT_LINE('  Created project PRJ-VB-0001 for customer ' || l_cust);
    END IF;
  END IF;
END;
/

COMMIT;

PROMPT ============================================================
PROMPT Seed summary
PROMPT ============================================================
SELECT 'items'    label, COUNT(*) cnt FROM rm_master_catalogue WHERE NVL(status,'Active')='Active'
UNION ALL SELECT 'units',        COUNT(*) FROM rm_unit_catalogue     WHERE NVL(status,'Active')='Active'
UNION ALL SELECT 'projects',     COUNT(*) FROM rm_vb_project         WHERE status='Active'
UNION ALL SELECT 'currencies',   COUNT(*) FROM rm_currency_master
UNION ALL SELECT 'customers',    COUNT(*) FROM rm_customer;

PROMPT >> 07_vb_seed.sql complete.
PROMPT >> Smoke test:
PROMPT >>   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-items"  | jq
PROMPT >>   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-units"  | jq
PROMPT >>   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-customers" | jq


--==============================================================
-- Rollback (commented).
--==============================================================
-- DELETE FROM rm_vb_project           WHERE created_by = 'SEED';
-- DELETE FROM rm_currency_conversion  WHERE created_by = 'SEED';
-- DELETE FROM rm_unit_catalogue       WHERE unit_name IN ('Transactions','Invoices','Tickets');
-- DELETE FROM rm_master_catalogue     WHERE created_by = 'SEED';
-- COMMIT;
