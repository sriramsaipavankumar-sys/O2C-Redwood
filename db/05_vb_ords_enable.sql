--==============================================================
-- 05_vb_ords_enable.sql
-- Phase 1.5 — ORDS auto-REST enablement for new VB tables/views
-- Run as:  CLEANSERITE
--
-- Pre-req: schema is already ORDS-enabled (done by o2c's
--          rm_schema_setup.sql with url_mapping_pattern='revenue').
-- Effect:  each table gets auto-REST at
--          http://129.153.17.160:8080/ords/cleanserite/<alias>/
-- Custom business endpoints (LOVs, nested rate card, compute,
-- state transitions) are defined separately in 06_vb_ords_modules.sql.
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT [1/2] ORDS.ENABLE_OBJECT — new VB tables
PROMPT ============================================================

DECLARE
  PROCEDURE enable_tbl(p_object VARCHAR2, p_alias VARCHAR2) IS
  BEGIN
    ORDS.ENABLE_OBJECT(
      p_enabled      => TRUE,
      p_schema       => 'CLEANSERITE',
      p_object       => p_object,
      p_object_type  => 'TABLE',
      p_object_alias => p_alias,
      p_auto_rest_auth => FALSE
    );
    DBMS_OUTPUT.PUT_LINE('  enabled TABLE  ' || p_object || ' -> ' || p_alias);
  END;

  PROCEDURE enable_view(p_object VARCHAR2, p_alias VARCHAR2) IS
  BEGIN
    ORDS.ENABLE_OBJECT(
      p_enabled      => TRUE,
      p_schema       => 'CLEANSERITE',
      p_object       => p_object,
      p_object_type  => 'VIEW',
      p_object_alias => p_alias,
      p_auto_rest_auth => FALSE
    );
    DBMS_OUTPUT.PUT_LINE('  enabled VIEW   ' || p_object || ' -> ' || p_alias);
  END;
BEGIN
  ----------------------------------------------------------------
  -- Master deltas
  ----------------------------------------------------------------
  -- RM_UNIT_CATALOGUE is already auto-REST-enabled on the schema
  -- (alias 'rm_unit_catalogue'); nothing to do here.

  ----------------------------------------------------------------
  -- Rate Card (T1)
  ----------------------------------------------------------------
  enable_tbl('RM_VB_RATE_CARD',              'vb_rate_cards');
  enable_tbl('RM_VB_RATE_CARD_LINE',         'vb_rate_card_lines');
  enable_tbl('RM_VB_RATE_CARD_SLAB',         'vb_rate_card_slabs');
  enable_tbl('RM_VB_RATE_CARD_TIER',         'vb_rate_card_tiers');
  enable_tbl('RM_VB_RATE_CARD_APPROVAL',     'vb_rate_card_approvals');

  ----------------------------------------------------------------
  -- Revenue Calculation (T2) + Project stub
  ----------------------------------------------------------------
  enable_tbl('RM_VB_PROJECT',                'vb_projects');
  enable_tbl('RM_VB_REVENUE_CALC',           'vb_revenue_calcs');
  enable_tbl('RM_VB_REVENUE_CALC_LINE',      'vb_revenue_calc_lines');
  enable_tbl('RM_VB_REVENUE_CALC_APPROVAL',  'vb_revenue_calc_approvals');

  ----------------------------------------------------------------
  -- Lock / helper views (read-only consumption by UI)
  ----------------------------------------------------------------
  enable_view('V_VB_CATALOGUE_ITEM_LOCK',    'vb_items_with_lock');
  enable_view('V_VB_CATALOGUE_UNIT_LOCK',    'vb_units_with_lock');
  enable_view('V_VB_PROJECT_WITH_RC',        'vb_projects_with_approved_rc');

  COMMIT;
END;
/


PROMPT ============================================================
PROMPT [2/2] Verify ORDS mapping
PROMPT ============================================================

-- Quick sanity list of VB objects visible to ORDS:
SELECT object_name, type, status
  FROM user_ords_enabled_objects
 WHERE object_name LIKE 'RM\_VB\_%'    ESCAPE '\'
    OR object_name LIKE 'V\_VB\_%'     ESCAPE '\'
 ORDER BY type, object_name;

PROMPT >> 05_vb_ords_enable.sql complete.
PROMPT >> Smoke test (run from shell):
PROMPT >>   curl -s "http://129.153.17.160:8080/ords/cleanserite/vb_rate_cards/" | jq '.count'


--==============================================================
-- Rollback (commented).
--==============================================================
-- BEGIN
--   FOR r IN (SELECT object_name, type FROM user_ords_enabled_objects
--              WHERE object_name LIKE 'RM\_VB\_%' ESCAPE '\'
--                 OR object_name LIKE 'V\_VB\_%'  ESCAPE '\') LOOP
--     ORDS.ENABLE_OBJECT(
--       p_enabled     => FALSE,
--       p_schema      => 'CLEANSERITE',
--       p_object      => r.object_name,
--       p_object_type => r.type);
--   END LOOP;
--   COMMIT;
-- END;
-- /
