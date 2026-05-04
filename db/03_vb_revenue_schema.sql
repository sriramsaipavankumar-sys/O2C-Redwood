--==============================================================
-- 03_vb_revenue_schema.sql
-- Phase 1.3 — Revenue Calculation (T2) schema + Project stub
-- Run as:  CLEANSERITE
--==============================================================
SET DEFINE OFF
SET SERVEROUTPUT ON

PROMPT ============================================================
PROMPT [1/5] RM_VB_PROJECT  — project stub (until Project Master)
PROMPT ============================================================

BEGIN
  EXECUTE IMMEDIATE q'[
    CREATE TABLE rm_vb_project (
      PROJECT_ID      NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      PROJECT_NUMBER  VARCHAR2(40 CHAR) NOT NULL,
      PROJECT_NAME    VARCHAR2(200 CHAR) NOT NULL,
      CUSTOMER_ID     VARCHAR2(50 CHAR),
      OPPORTUNITY_ID  VARCHAR2(50 CHAR),
      STATUS          VARCHAR2(20) DEFAULT 'Active' NOT NULL,
      CREATED_BY      VARCHAR2(100),
      CREATED_ON      TIMESTAMP    DEFAULT SYSTIMESTAMP,
      CONSTRAINT uk_vb_proj_num UNIQUE (project_number),
      CONSTRAINT fk_vb_proj_cust FOREIGN KEY (customer_id)
        REFERENCES rm_customer(customer_id),
      CONSTRAINT chk_vb_proj_status CHECK (status IN ('Active','Inactive','Closed'))
    )
  ]';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE = -955 THEN NULL; ELSE RAISE; END IF;
END;
/


PROMPT ============================================================
PROMPT [2/5] RM_VB_REVENUE_CALC  — header
PROMPT ============================================================

CREATE TABLE rm_vb_revenue_calc (
  CALC_ID               NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CALC_NUMBER           VARCHAR2(40 CHAR),                  -- RCV-YYYY-NNNNNN
  CUSTOMER_ID           VARCHAR2(50 CHAR) NOT NULL,
  CUSTOMER_NAME         VARCHAR2(150 CHAR),
  PROJECT_ID            NUMBER            NOT NULL,
  PROJECT_NUMBER        VARCHAR2(40 CHAR) NOT NULL,
  PROJECT_NAME          VARCHAR2(200 CHAR),
  RATE_CARD_ID          NUMBER            NOT NULL,
  PERIOD_LABEL          VARCHAR2(10 CHAR) NOT NULL,          -- MMM-YYYY, e.g. Jan-2026
  PERIOD_YEAR           NUMBER(4)         NOT NULL,
  PERIOD_MONTH          NUMBER(2)         NOT NULL,
  CURRENCY_CODE         VARCHAR2(10 CHAR),
  TOTAL_CALC_REVENUE    NUMBER(18,2),
  TOTAL_FINAL_BILLING   NUMBER(18,2),
  STATUS                VARCHAR2(20)      DEFAULT 'Draft' NOT NULL,
  CREATED_BY            VARCHAR2(100)     NOT NULL,
  CREATED_ON            TIMESTAMP         DEFAULT SYSTIMESTAMP NOT NULL,
  UPDATED_BY            VARCHAR2(100),
  UPDATED_ON            TIMESTAMP,
  SUBMITTED_BY          VARCHAR2(100),
  SUBMITTED_ON          TIMESTAMP,
  L1_APPROVED_BY        VARCHAR2(100),
  L1_APPROVED_ON        TIMESTAMP,
  L2_APPROVED_BY        VARCHAR2(100),
  L2_APPROVED_ON        TIMESTAMP,
  POSTED_ON             TIMESTAMP,
  POSTED_REFERENCE      VARCHAR2(80 CHAR),                   -- ERP doc no. after posting
  REJECTION_REASON      VARCHAR2(500 CHAR),
  CONSTRAINT chk_vb_rc_calc_status CHECK (status IN
    ('Draft','PendingL1','PendingL2','Posted','Rejected')),
  CONSTRAINT fk_vb_rc_calc_cust   FOREIGN KEY (customer_id)
    REFERENCES rm_customer(customer_id),
  CONSTRAINT fk_vb_rc_calc_proj   FOREIGN KEY (project_id)
    REFERENCES rm_vb_project(project_id),
  CONSTRAINT fk_vb_rc_calc_rc     FOREIGN KEY (rate_card_id)
    REFERENCES rm_vb_rate_card(rate_card_id)
);

-- RULE-VB-T11: one Posted calc per (project, period)
CREATE UNIQUE INDEX uk_vb_calc_posted_unique
  ON rm_vb_revenue_calc(project_id, period_label,
       CASE WHEN status = 'Posted' THEN 1 ELSE NULL END);

CREATE INDEX ix_vb_calc_cust   ON rm_vb_revenue_calc(customer_id);
CREATE INDEX ix_vb_calc_proj   ON rm_vb_revenue_calc(project_id);
CREATE INDEX ix_vb_calc_period ON rm_vb_revenue_calc(period_year, period_month);
CREATE INDEX ix_vb_calc_status ON rm_vb_revenue_calc(status);

CREATE SEQUENCE seq_vb_calc_num START WITH 100001 INCREMENT BY 1 NOCACHE;

CREATE OR REPLACE TRIGGER trg_vb_calc_number
BEFORE INSERT ON rm_vb_revenue_calc
FOR EACH ROW
BEGIN
  IF :NEW.calc_number IS NULL THEN
    :NEW.calc_number :=
      'RCV-' || TO_CHAR(SYSDATE,'YYYY') || '-' || seq_vb_calc_num.NEXTVAL;
  END IF;
END;
/


PROMPT ============================================================
PROMPT [3/5] RM_VB_REVENUE_CALC_LINE  — per Item/Unit line
PROMPT ============================================================

CREATE TABLE rm_vb_revenue_calc_line (
  LINE_ID              NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CALC_ID              NUMBER             NOT NULL,
  RATE_CARD_LINE_ID    NUMBER             NOT NULL,
  LINE_NO              NUMBER             NOT NULL,
  ITEM_NAME            VARCHAR2(150 CHAR) NOT NULL,
  UNIT_NAME            VARCHAR2(100 CHAR) NOT NULL,
  BASELINE_VOLUME      NUMBER(18,4),
  UPPER_BOUNDARY       NUMBER(18,4),                        -- derived: baseline × (1+upside%)
  LOWER_BOUNDARY       NUMBER(18,4),                        -- derived: baseline × (1-downside%)
  ACCRUED_VOLUME       NUMBER(18,4)       DEFAULT 0 NOT NULL,
  CALCULATED_REVENUE   NUMBER(18,2),
  FINAL_BILLING_AMOUNT NUMBER(18,2),
  MBG_OVERRIDE_FLAG    VARCHAR2(1)        DEFAULT 'N',
  ZONE_LABEL           VARCHAR2(80 CHAR),                   -- "ARC", "RRC", "Within band"
  BREAKDOWN_JSON       CLOB,                                -- engine-emitted detail
  CORRECTION_AMOUNT    NUMBER(18,2),                        -- L2 correction
  HOLD_FLAG            VARCHAR2(1)        DEFAULT 'N',
  CONSTRAINT fk_vb_rcl_calc_hdr FOREIGN KEY (calc_id)
    REFERENCES rm_vb_revenue_calc(calc_id) ON DELETE CASCADE,
  CONSTRAINT fk_vb_rcl_calc_rcl FOREIGN KEY (rate_card_line_id)
    REFERENCES rm_vb_rate_card_line(line_id),
  CONSTRAINT chk_vb_rcl_calc_vol      CHECK (accrued_volume   >= 0),
  CONSTRAINT chk_vb_rcl_calc_mbgflag  CHECK (mbg_override_flag IN ('Y','N')),
  CONSTRAINT chk_vb_rcl_calc_hold     CHECK (hold_flag         IN ('Y','N'))
);

CREATE UNIQUE INDEX uk_vb_calc_line_no
  ON rm_vb_revenue_calc_line(calc_id, line_no);


PROMPT ============================================================
PROMPT [4/5] RM_VB_REVENUE_CALC_APPROVAL  — audit trail
PROMPT ============================================================

CREATE TABLE rm_vb_revenue_calc_approval (
  APPROVAL_ID    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CALC_ID        NUMBER             NOT NULL,
  ACTION         VARCHAR2(30 CHAR)  NOT NULL,
  PREV_STATUS    VARCHAR2(20),
  NEW_STATUS     VARCHAR2(20),
  PERFORMED_BY   VARCHAR2(100)      NOT NULL,
  PERFORMED_ON   TIMESTAMP          DEFAULT SYSTIMESTAMP,
  COMMENTS       VARCHAR2(1000 CHAR),
  CONSTRAINT fk_vb_calc_appr_hdr FOREIGN KEY (calc_id)
    REFERENCES rm_vb_revenue_calc(calc_id) ON DELETE CASCADE,
  CONSTRAINT chk_vb_calc_appr_action CHECK (action IN
    ('Submit','ApproveL1','ApproveL2','Correct','Hold','ReleaseHold',
     'FinalApprove','PostERP','Reject'))
);

CREATE INDEX ix_vb_calc_appr_hdr ON rm_vb_revenue_calc_approval(calc_id);


PROMPT ============================================================
PROMPT [5/5] V_VB_PROJECT_WITH_RC  — projects with approved Rate Card
PROMPT ============================================================

-- Feeds the Project LOV on the Revenue Calculation screen (PAGE-VB-T4).
-- Only projects whose Customer has at least one Approved Rate Card
-- are returned, along with the latest Approved Rate Card ID.

CREATE OR REPLACE VIEW v_vb_project_with_rc AS
SELECT p.project_id,
       p.project_number,
       p.project_name,
       p.customer_id,
       c.customer_name,
       rc.rate_card_id      AS approved_rate_card_id,
       rc.rate_card_number  AS approved_rate_card_number,
       rc.currency_code
  FROM rm_vb_project    p
  JOIN rm_customer      c  ON c.customer_id = p.customer_id
  JOIN rm_vb_rate_card  rc ON rc.client_id   = p.customer_id
                           AND rc.status      = 'Approved'
 WHERE p.status = 'Active';

PROMPT >> 03_vb_revenue_schema.sql complete.


--==============================================================
-- Rollback (commented).
--==============================================================
-- DROP VIEW  v_vb_project_with_rc;
-- DROP TABLE rm_vb_revenue_calc_approval CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_revenue_calc_line     CASCADE CONSTRAINTS PURGE;
-- DROP TABLE rm_vb_revenue_calc          CASCADE CONSTRAINTS PURGE;
-- DROP SEQUENCE seq_vb_calc_num;
-- DROP TABLE rm_vb_project               CASCADE CONSTRAINTS PURGE;
