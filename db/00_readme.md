# Volume Billing — Phase 1: Database Enabling (via ORDS)

**Target schema:** `CLEANSERITE` (existing)
**Target ORDS host:** `http://129.153.17.160:8080/ords/cleanserite`
**Approach:** Additive delta on existing `RM_*` tables — do **not** create a new schema.

The VB Redwood app `o2c_v1/webApps/vbredwoodapp` will consume the same ORDS
backend already used by the predecessor `o2c` app. All Volume-Billing-specific
tables carry the `RM_VB_*` prefix to keep them cleanly separated from the
older Labor-Rate-Card / Capacity Model tables.

## What already exists (don't touch)

Verified against live `metadata-catalog` on 2026-04-15:

| Entity | Existing table | Notes |
|---|---|---|
| Customer Group (M1) | `RM_CUSTOMER_GROUP` | reuse |
| Customer (M1) | `RM_CUSTOMER` | reuse |
| Country (M2) | `RM_COUNTRY_MASTER` | reuse |
| Currency (M3) | `RM_CURRENCY_MASTER` | reuse |
| Currency Conversion (M4) | `RM_CURRENCY_CONVERSION` | **delta in script 01** (adds multiplier/divisor/status/audit + auto-calc trigger) |
| Items (M5) | `RM_MASTER_CATALOGUE` | **delta in script 01** (adds status + audit, case-insens uniq) |
| Units (M6) | `RM_UNIT_CATALOGUE` | reuse; only adds case-insens uniq index on `unit_name`. `UNIT_ID` is **VARCHAR2** — all FKs in script 02 match this. |

Legacy skeletons dropped by script 02: `RM_ACCRUED_VOLUMES`,
`RM_REVENUE_RESULTS`, `RM_VOLUME_SLABS`, `RM_VOLUME_DETAIL`,
`RM_VOLUME_RATE_CARD`.

## What this Phase 1 delivers

| # | Script | What it does |
|---|---|---|
| 1 | `01_vb_delta_masters.sql` | Extend `RM_CURRENCY_CONVERSION` with multiplier/divisor/effective-date + auto-calc trigger; add Status + audit to `RM_MASTER_CATALOGUE`; add case-insens uniq index on `RM_UNIT_CATALOGUE.unit_name`; create LOCK views |
| 2 | `02_vb_ratecard_schema.sql` | Replace SQL-Server skeletons; create `RM_VB_RATE_CARD` header / line / slab / tier / approval tables |
| 3 | `03_vb_revenue_schema.sql` | Create `RM_VB_REVENUE_CALC` header / line / approval tables + `RM_VB_PROJECT` stub |
| 4 | `04_vb_pkg_calc.sql` | `PKG_VB_CALC` — calculation engine implementing RULE-VB-C01…C07 + self-test against the 23 sample scenarios |
| 5 | `05_vb_ords_enable.sql` | `ORDS.ENABLE_OBJECT` for all new tables |
| 6 | `06_vb_ords_modules.sql` | Custom ORDS modules: active-only LOVs, nested rate-card create/read, state transitions, compute endpoint |
| 7 | `07_vb_seed.sql` | Minimal seed (sample item/unit/project) so Page 1 smoke test works |

## Run order

One-shot (recommended):

```
sqlplus CLEANSERITE/<pwd>@<tns> @install_all.sql
```

Or manually 01 → 07 in order. `install_all.sql` also runs
`pkg_vb_calc.self_test` after 04. Script 06 needs the schema to be already
ORDS-enabled (it is, because `o2c` is live on this endpoint). Every script
is idempotent — safe to re-run.

## Verification

After 04 runs, the calc engine self-test must pass:

```sql
SET SERVEROUTPUT ON
EXEC pkg_vb_calc.self_test;
-- Expected: "SELF-TEST PASSED: 23/23 scenarios"
```

After 05+06 run, smoke test:

```bash
curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-items?status=Active" | jq
curl -s "http://129.153.17.160:8080/ords/cleanserite/vb/lov/active-units"           | jq
```

Both endpoints should return `{ "items": [...], "count": n, "hasMore": false }`.

## Rollback

Each script has a matching `..._rollback.sql` inline at the bottom (commented
out). Uncomment and run in reverse order to drop the new objects without
touching the existing masters.
