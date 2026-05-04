--==============================================================
-- install_all.sql
-- One-shot installer for Volume Billing Phase 1 into CLEANSERITE.
--
-- Usage:
--   sqlplus CLEANSERITE/<pwd>@<tns> @install_all.sql
--
-- Live-DB audit (as of install cut):
--   Reused  : RM_CUSTOMER, RM_CUSTOMER_GROUP, RM_COUNTRY_MASTER,
--             RM_CURRENCY_MASTER, RM_CURRENCY_CONVERSION (+delta),
--             RM_MASTER_CATALOGUE (+delta), RM_UNIT_CATALOGUE (+uniq idx)
--   Dropped : RM_ACCRUED_VOLUMES, RM_REVENUE_RESULTS, RM_VOLUME_SLABS,
--             RM_VOLUME_DETAIL, RM_VOLUME_RATE_CARD  (legacy skeletons)
--   Created : RM_VB_RATE_CARD(+LINE,+SLAB,+TIER,+APPROVAL),
--             RM_VB_PROJECT,
--             RM_VB_REVENUE_CALC(+LINE,+APPROVAL),
--             PKG_VB_CALC, 3 views, 3 ORDS modules, seed rows
-- All scripts are idempotent — safe to re-run.
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON
SET ECHO ON
WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK

PROMPT ##############################################################
PROMPT # install_all.sql  —  Volume Billing Phase 1 into CLEANSERITE
PROMPT ##############################################################

PROMPT --- [1/7] Master deltas ------------------------------------------
@@01_vb_delta_masters.sql

PROMPT --- [2/7] Rate Card schema --------------------------------------
@@02_vb_ratecard_schema.sql

PROMPT --- [3/7] Revenue Calculation schema ----------------------------
@@03_vb_revenue_schema.sql

PROMPT --- [4/7] PKG_VB_CALC + self-test -------------------------------
@@04_vb_pkg_calc.sql
EXEC pkg_vb_calc.self_test;

PROMPT --- [5/7] ORDS auto-REST ----------------------------------------
@@05_vb_ords_enable.sql

PROMPT --- [6/7] ORDS custom modules -----------------------------------
@@06_vb_ords_modules.sql

PROMPT --- [7/7] Seed data ---------------------------------------------
@@07_vb_seed.sql

PROMPT ##############################################################
PROMPT # install_all.sql complete.
PROMPT # Smoke test (run from shell):
PROMPT #   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-items"    | jq
PROMPT #   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-units"    | jq
PROMPT #   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-customers"| jq
PROMPT ##############################################################

EXIT
