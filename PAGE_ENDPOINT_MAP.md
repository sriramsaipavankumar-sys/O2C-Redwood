# OC Volume Billing — Page & Endpoint Map

Base URL: `http://129.153.17.160:8080/ords/cleanserite`

---

## Part A — Master Data Pages

---

### PAGE-VB-M1: Customer Master (`/vb/masters/customers`)

Maintain customer groups and individual customers. Two-level hierarchy table grouped by Customer Group.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List all customer groups | GET | `/oc_customer_groups/` | oc_masters | getCustomerGroups |
| Get single group | GET | `/oc_customer_groups/{group_id}` | oc_masters | getCustomerGroupById |
| Create customer group | POST | `/oc/masters/customer-groups` | oc_masters | createCustomerGroup |
| Update customer group | PUT | `/oc_customer_groups/{group_id}` | oc_masters | updateCustomerGroup |
| Deactivate customer group | PUT | `/oc_customer_groups/{group_id}` | oc_masters | updateCustomerGroup |
| List all customers | GET | `/oc_customers/` | oc_masters | getCustomers |
| Get single customer | GET | `/oc_customers/{customer_id}` | oc_masters | getCustomerById |
| Create customer | POST | `/oc/masters/customers` | oc_masters | createCustomer |
| Update customer | PUT | `/oc_customers/{customer_id}` | oc_masters | updateCustomer |
| Deactivate customer | PUT | `/oc_customers/{customer_id}` | oc_masters | updateCustomer |
| LOV: Active groups (for filter) | GET | `/oc/lov/active-customer-groups` | oc_lov | lovActiveCustomerGroups |
| LOV: Active customers (for filter) | GET | `/oc/lov/active-customers?group_id=` | oc_lov | lovActiveCustomers |

**Request/Response samples:**

```json
// POST /oc/masters/customer-groups
{ "groupName": "Tata Group", "status": "Active", "createdBy": "admin" }
// Response 201
{ "groupId": 1 }

// POST /oc/masters/customers
{ "groupId": 1, "customerName": "Tata Consultancy Services", "createdBy": "admin" }
// Response 201
{ "customerId": 1 }

// PUT /oc_customer_groups/{group_id}  (deactivate)
{ "status": "Inactive" }
```

---

### PAGE-VB-M2: Country Master (`/vb/masters/countries`)

Maintain countries with continent and 3-char country code. Table grouped by Continent.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List all countries | GET | `/oc_countries/` | oc_masters | getCountries |
| Get single country | GET | `/oc_countries/{country_id}` | oc_masters | getCountryById |
| Create country | POST | `/oc/masters/countries` | oc_masters | createCountry |
| Update country | PUT | `/oc_countries/{country_id}` | oc_masters | updateCountry |
| LOV: Active countries (for filter) | GET | `/oc/lov/active-countries` | oc_lov | lovActiveCountries |

**Request/Response samples:**

```json
// POST /oc/masters/countries
{ "continent": "Asia", "countryName": "India", "countryCode": "IND", "createdBy": "admin" }
// Response 201
{ "countryId": 1 }
```

---

### PAGE-VB-M3: Currency Master (`/vb/masters/currencies`)

Maintain billing currencies linked to countries. Depends on Country Master (M2).

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List all currencies | GET | `/oc_currencies/` | oc_masters | getCurrencies |
| Get single currency | GET | `/oc_currencies/{currency_id}` | oc_masters | getCurrencyById |
| Create currency | POST | `/oc/masters/currencies` | oc_masters | createCurrency |
| Update currency | PUT | `/oc_currencies/{currency_id}` | oc_masters | updateCurrency |
| LOV: Active countries (for create form) | GET | `/oc/lov/active-countries` | oc_lov | lovActiveCountries |
| LOV: Active currencies (for filter) | GET | `/oc/lov/active-currencies?country_id=` | oc_lov | lovActiveCurrencies |

**Request/Response samples:**

```json
// POST /oc/masters/currencies
{ "countryId": 1, "currencyCode": "INR", "createdBy": "admin" }
// Response 201
{ "currencyId": 1 }
```

---

### PAGE-VB-M4: Conversion Factor (`/vb/masters/conversion`)

Maintain exchange rates between currencies with effective dates. Multiplier/Divisor auto-calculate.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List all conversion factors | GET | `/oc_conversion_factors/` | oc_masters | getConversionFactors |
| Get single factor | GET | `/oc_conversion_factors/{conversion_id}` | oc_masters | getConversionFactorById |
| Create conversion factor | POST | `/oc/masters/conversion-factors` | oc_masters | createConversionFactor |
| Update conversion factor | PUT | `/oc_conversion_factors/{conversion_id}` | oc_masters | updateConversionFactor |
| LOV: Active currencies (for From/To) | GET | `/oc/lov/active-currencies` | oc_lov | lovActiveCurrencies |
| LOV: Conversion factors (search) | GET | `/oc/lov/conversion-factors?currency_from=&currency_to=` | oc_lov | lovConversionFactors |

**Request/Response samples:**

```json
// POST /oc/masters/conversion-factors
{
  "currencyFrom": "USD", "currencyTo": "INR",
  "effectiveStartDate": "2026-01-01",
  "multiplierRate": 83.5,
  "divisor": 0.01198,
  "createdBy": "admin"
}
// Response 201
{ "conversionId": 1 }
```

---

### PAGE-VB-M5: Master Catalogue — Items & Units (`/vb/catalogue`)

Single page with two panels. Items panel (left) and Units panel (right). Lock icon on items/units in active Rate Card.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List all catalogue items | GET | `/oc_catalogue_items/` | oc_masters | getCatalogueItems |
| Get single item | GET | `/oc_catalogue_items/{item_id}` | oc_masters | getCatalogueItemById |
| Create item | POST | `/oc/masters/catalogue-items` | oc_masters | createCatalogueItem |
| Update item | PUT | `/oc_catalogue_items/{item_id}` | oc_masters | updateCatalogueItem |
| List all catalogue units | GET | `/oc_catalogue_units/` | oc_masters | getCatalogueUnits |
| Get single unit | GET | `/oc_catalogue_units/{unit_id}` | oc_masters | getCatalogueUnitById |
| Create unit | POST | `/oc/masters/catalogue-units` | oc_masters | createCatalogueUnit |
| Update unit | PUT | `/oc_catalogue_units/{unit_id}` | oc_masters | updateCatalogueUnit |
| LOV: Items with lock flag | GET | `/oc/lov/items-with-lock` | oc_lov | lovItemsWithLock |
| LOV: Units with lock flag | GET | `/oc/lov/units-with-lock` | oc_lov | lovUnitsWithLock |

**Request/Response samples:**

```json
// POST /oc/masters/catalogue-items
{ "itemName": "Cleansing", "description": "Data cleansing service", "createdBy": "admin" }
// Response 201
{ "itemId": 1 }

// GET /oc/lov/items-with-lock
{
  "items": [
    { "item_id": 1, "item_name": "Cleansing", "status": "Active", "is_locked": "Y" },
    { "item_id": 2, "item_name": "Enrichment", "status": "Active", "is_locked": "N" }
  ]
}
```

---

## Part B — Transactional Pages

---

### PAGE-VB-T1: Rate Card — List (`/vb/ratecard`)

Search and manage all rate cards. Table with status badges and action buttons.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List rate cards (with filters) | GET | `/oc/ratecards/list?status=&client_name=` | oc_ratecard | listRateCards |
| View rate card detail | GET | `/oc/ratecards/{id}` | oc_ratecard | getRateCardById |
| Submit for L1 | POST | `/oc/ratecards/{id}/submit` | oc_ratecard | submitRateCard |
| L1 Approve | POST | `/oc/ratecards/{id}/approve-l1` | oc_ratecard | approveL1RateCard |
| L2 Approve | POST | `/oc/ratecards/{id}/approve-l2` | oc_ratecard | approveL2RateCard |
| Reject | POST | `/oc/ratecards/{id}/reject` | oc_ratecard | rejectRateCard |
| Cancel | POST | `/oc/ratecards/{id}/cancel` | oc_ratecard | cancelRateCard |
| Copy to new Draft | POST | `/oc/ratecards/{id}/copy` | oc_ratecard | copyRateCard |
| View approval history | GET | `/oc_rate_card_approvals/?q={"rate_card_id":N}` | oc_ratecard | getRateCardApprovals |
| View version history | GET | `/oc_rate_card_history/?q={"rate_card_id":N}` | oc_ratecard | getRateCardHistory |

**State transition rules:**

```
Draft ──[Submit]──> PendingL1 ──[L1 Approve]──> PendingL2 ──[L2 Approve]──> Approved
  │                    │              │                           │
  ├──[Cancel]──> Cancelled     [Reject]──> Rejected        [Reject]──> Rejected
  │                    │
  │              [Cancel]──> Cancelled
  │
  └──[Submit]──> PendingL1 (re-submit after edit)
```

**Request/Response samples:**

```json
// POST /oc/ratecards/{id}/submit
{ "actor": "john.doe", "comments": "Ready for review" }
// Response 200
{ "rateCardId": 1, "prevStatus": "Draft", "status": "PendingL1" }

// POST /oc/ratecards/{id}/approve-l1  (SOD: actor != submitter)
{ "actor": "jane.smith", "comments": "Rates verified" }
// Response 200
{ "rateCardId": 1, "prevStatus": "PendingL1", "status": "PendingL2" }

// Response 403 (SOD violation)
{ "error": "SOD: L1 approver cannot equal submitter" }
```

---

### PAGE-VB-T2: Rate Card — Create/Edit (`/vb/ratecard/create`)

27-field form with dynamic sections. Rate Type selection drives sub-field visibility.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| Create rate card (nested JSON) | POST | `/oc/ratecards/` | oc_ratecard | createRateCard |
| LOV: Active customers (Client Name) | GET | `/oc/lov/active-customers` | oc_lov | lovActiveCustomers |
| LOV: Active customer groups | GET | `/oc/lov/active-customer-groups` | oc_lov | lovActiveCustomerGroups |
| LOV: Active currencies | GET | `/oc/lov/active-currencies` | oc_lov | lovActiveCurrencies |
| LOV: Active items | GET | `/oc/lov/active-items` | oc_lov | lovActiveItems |
| LOV: Active units | GET | `/oc/lov/active-units` | oc_lov | lovActiveUnits |
| Load existing rate card (edit) | GET | `/oc/ratecards/{id}` | oc_ratecard | getRateCardById |

**Dynamic visibility matrix:**

```
Rate Type = "Flat"
  → Show: rate
  → Hide: fixedAmount, slabs
  → Deadband: allowed

Rate Type = "Slab Incremental" or "Slab Bulk"
  → Show: slabs grid (volumeFrom, volumeTo, slabRate)
  → Hide: rate, fixedAmount
  → Deadband: DISABLED and hidden

Rate Type = "Fixed Amount"
  → Show: fixedAmount
  → Hide: rate, slabs
  → Deadband: allowed

Deadband = "Yes"
  → Show: deadbandType, baselineVolume, upsidePct, downsidePct

  Deadband Type = "Flat"
    → Show: arcUnitRate, rrcUnitRate
    → Hide: tier grid

  Deadband Type = "Tier Based"
    → Show: tier grid with tierUnitRate column
    → Hide: arcUnitRate, rrcUnitRate

  Deadband Type = "Tier Range Based"
    → Show: tier grid with tierAmount + volumeFrom/volumeTo columns
    → Hide: arcUnitRate, rrcUnitRate
```

**Request/Response sample (nested create):**

```json
// POST /oc/ratecards/
{
  "clientId": 1,
  "clientName": "Tata Consultancy Services",
  "opportunityName": "TCS Data Cleansing",
  "opportunityId": "OPP-001",
  "currencyCode": "INR",
  "contractNumber": "C-2026-001",
  "createdBy": "john.doe",
  "lines": [
    {
      "lineNo": 1,
      "itemId": 1, "itemName": "Cleansing",
      "unitId": 1, "unitName": "Records",
      "rateType": "Flat",
      "rate": 2.50,
      "mbgApplicable": "Yes", "mbgAmount": 50000,
      "deadbandApplicable": "Yes",
      "deadbandType": "Tier Based",
      "baselineVolume": 100000,
      "upsidePct": 10, "downsidePct": 10,
      "revenueCalcFrom": "Accrued Volume",
      "tiers": [
        { "direction": "ARC", "tierNo": 1, "tierLabel": "ARC T1", "unitRateChangePct": 10, "tierUnitRate": 2.75 },
        { "direction": "ARC", "tierNo": 2, "tierLabel": "ARC T2", "unitRateChangePct": 20, "tierUnitRate": 3.00 },
        { "direction": "RRC", "tierNo": 1, "tierLabel": "RRC T1", "unitRateChangePct": 10, "tierUnitRate": 2.25 },
        { "direction": "RRC", "tierNo": 2, "tierLabel": "RRC T2", "unitRateChangePct": 20, "tierUnitRate": 2.00 }
      ]
    },
    {
      "lineNo": 2,
      "itemId": 2, "itemName": "Enrichment",
      "unitId": 1, "unitName": "Records",
      "rateType": "Slab Incremental",
      "deadbandApplicable": "No",
      "mbgApplicable": "No",
      "slabs": [
        { "slabNo": 1, "volumeFrom": 0,     "volumeTo": 50000,  "slabRate": 3.00 },
        { "slabNo": 2, "volumeFrom": 50001,  "volumeTo": 100000, "slabRate": 2.50 },
        { "slabNo": 3, "volumeFrom": 100001, "volumeTo": null,   "slabRate": 2.00 }
      ]
    }
  ]
}
// Response 201
{ "rateCardId": 1, "rateCardNumber": "RC-000001", "status": "Draft" }
```

---

### PAGE-VB-T3: Revenue Calc — List (`/vb/revenue`)

Search revenue calculations by customer, project, period, status.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List revenue calcs (with filters) | GET | `/oc/revenue-calc/list?status=&customer_name=&project_number=` | oc_revenuecalc | listRevenueCalcs |
| View revenue calc detail | GET | `/oc/revenue-calc/{id}` | oc_revenuecalc | getRevenueCalcById |
| View approval history | GET | `/oc_revenue_calc_approvals/?q={"calc_id":N}` | oc_revenuecalc | getRevenueCalcApprovals |
| LOV: Projects with approved RC | GET | `/oc/lov/projects-with-approved-ratecard` | oc_lov | lovProjectsWithApprovedRatecard |

---

### PAGE-VB-T4: Revenue Calc — Create/Enter Volumes (`/vb/revenue/create`)

Enter accrued volumes per period. Only `accruedVolume` is user-editable. System computes everything else.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| Create revenue calc (auto-seeds lines) | POST | `/oc/revenue-calc/` | oc_revenuecalc | createRevenueCalc |
| Load existing calc | GET | `/oc/revenue-calc/{id}` | oc_revenuecalc | getRevenueCalcById |
| Enter/update accrued volumes | POST | `/oc/revenue-calc/{id}/volumes` | oc_revenuecalc | upsertVolumes |
| Compute revenue (PKG_OC_CALC) | POST | `/oc/revenue-calc/{id}/compute` | oc_revenuecalc | computeRevenueCalc |
| Submit for L1 | POST | `/oc/revenue-calc/{id}/submit` | oc_revenuecalc | submitRevenueCalc |
| LOV: Active customers | GET | `/oc/lov/active-customers` | oc_lov | lovActiveCustomers |
| LOV: Projects with approved RC | GET | `/oc/lov/projects-with-approved-ratecard?customer_id=` | oc_lov | lovProjectsWithApprovedRatecard |

**Workflow on this page:**

```
1. Select Customer → filters Project LOV
2. Select Project  → auto-fills project name, rate card, currency
3. Select Period   → creates calc, seeds lines from approved Rate Card
4. Enter Accrued Volume per line (ONLY user-editable field)
5. Click Compute   → PKG_OC_CALC runs all 7 calculation rules
6. Review results  → Calculated Revenue, MBG override badge, Final Billing
7. Save Draft or Submit for L1
```

**Request/Response samples:**

```json
// POST /oc/revenue-calc/
{ "projectId": 1, "periodLabel": "Jan-2026", "createdBy": "john.doe" }
// Response 201
{ "calcId": 1, "calcNumber": "CALC-000001", "status": "Draft" }

// POST /oc/revenue-calc/1/volumes
{
  "volumes": [
    { "lineId": 1, "accruedVolume": 115000 },
    { "lineId": 2, "accruedVolume": 82000 }
  ]
}
// Response 200
{ "updated": 2 }

// POST /oc/revenue-calc/1/compute
{}
// Response 200
{ "calcId": 1, "totalCalcRevenue": 478250.00, "totalFinalBilling": 478250.00 }
```

---

### PAGE-VB-T5: Revenue Calc — L1 Approval (`/vb/revenue/approvals`)

Read-only review for L1 approver. All fields read-only. SOD enforced.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List pending L1 calcs | GET | `/oc/revenue-calc/list?status=PendingL1` | oc_revenuecalc | listRevenueCalcs |
| View calc detail (read-only) | GET | `/oc/revenue-calc/{id}` | oc_revenuecalc | getRevenueCalcById |
| L1 Approve | POST | `/oc/revenue-calc/{id}/approve-l1` | oc_revenuecalc | approveL1RevenueCalc |
| Reject | POST | `/oc/revenue-calc/{id}/reject` | oc_revenuecalc | rejectRevenueCalc |
| View approval history | GET | `/oc_revenue_calc_approvals/?q={"calc_id":N}` | oc_revenuecalc | getRevenueCalcApprovals |

**Request/Response samples:**

```json
// POST /oc/revenue-calc/1/approve-l1  (SOD: actor != submitter)
{ "actor": "jane.smith", "comments": "Volumes verified against source" }
// Response 200
{ "calcId": 1, "prevStatus": "PendingL1", "status": "PendingL2" }
```

---

### PAGE-VB-T6: Revenue Calc — L2 Final Approval (`/vb/revenue/finance`)

Finance applies corrections, holds lines, and gives final approval. Posts to ERP on approval.

| Action | Method | Endpoint | Service | operationId |
|--------|--------|----------|---------|-------------|
| List pending L2 calcs | GET | `/oc/revenue-calc/list?status=PendingL2` | oc_revenuecalc | listRevenueCalcs |
| View calc detail | GET | `/oc/revenue-calc/{id}` | oc_revenuecalc | getRevenueCalcById |
| Apply correction to a line | POST | `/oc/revenue-calc/{id}/lines/{line_id}/correct` | oc_revenuecalc | correctCalcLine |
| Hold/release a line | POST | `/oc/revenue-calc/{id}/lines/{line_id}/hold` | oc_revenuecalc | holdCalcLine |
| Final Approve (ERP posting) | POST | `/oc/revenue-calc/{id}/final-approve` | oc_revenuecalc | finalApproveRevenueCalc |
| Reject | POST | `/oc/revenue-calc/{id}/reject` | oc_revenuecalc | rejectRevenueCalc |
| View approval history | GET | `/oc_revenue_calc_approvals/?q={"calc_id":N}` | oc_revenuecalc | getRevenueCalcApprovals |

**Request/Response samples:**

```json
// POST /oc/revenue-calc/1/lines/3/correct
{ "actor": "finance.lead", "correctionAmount": -500.00, "comments": "Adjustment for duplicate records" }
// Response 200
{ "lineId": 3, "correctionAmount": -500.00 }

// POST /oc/revenue-calc/1/lines/3/hold
{ "holdFlag": "Y", "actor": "finance.lead" }
// Response 200
{ "lineId": 3, "holdFlag": "Y" }

// POST /oc/revenue-calc/1/final-approve  (SOD: actor != L1 approver)
{ "actor": "finance.lead", "comments": "Approved for posting", "postedReference": "ERP-JE-2026-0142" }
// Response 200
{ "calcId": 1, "prevStatus": "PendingL2", "status": "Posted" }
```

**Revenue Calc state transitions:**

```
Draft ──[Submit]──> PendingL1 ──[L1 Approve]──> PendingL2 ──[Final Approve]──> Posted (locked)
                       │                            │
                  [Reject]──> Rejected         [Reject]──> Rejected
                                                    │
                                              [Correct / Hold] (before final approve)
```

---

## Persona → Page Access Summary

| Page | Admin | PM/PMO | L1 Approver | Finance (L2) | Read-Only |
|------|-------|--------|-------------|---------------|-----------|
| M1 Customer Master | CRUD | View | View | View | View |
| M2 Country Master | CRUD | View | View | View | View |
| M3 Currency Master | CRUD | View | View | View | View |
| M4 Conversion Factor | CRUD | View | View | CRUD | View |
| M5 Master Catalogue | CRUD | View | View | View | View |
| T1 Rate Card List | View | View + Submit/Copy/Cancel | View + L1 Approve/Reject | View + L2 Approve/Reject | View |
| T2 Rate Card Create | — | Create/Edit | — | — | — |
| T3 Revenue Calc List | View | View | View | View | View |
| T4 Revenue Calc Create | — | Create/Enter/Submit | — | — | — |
| T5 Revenue Calc L1 | — | — | Approve/Reject | — | — |
| T6 Revenue Calc L2 | — | — | — | Correct/Hold/Approve/Reject | — |

---

## VBCS Service Connection Summary

| Service Name | Backend | OpenAPI Spec | Operations |
|-------------|---------|-------------|------------|
| `oc_masters` | `http://129.153.17.160:8080/ords/cleanserite` | `services/oc_masters/openapi3.json` | 22 (auto-REST CRUD + 7 POST master create) |
| `oc_lov` | same | `services/oc_lov/openapi3.json` | 10 (active-only LOV GETs) |
| `oc_ratecard` | same | `services/oc_ratecard/openapi3.json` | 10 (nested CRUD + 5 transitions + copy + audit) |
| `oc_revenuecalc` | same | `services/oc_revenuecalc/openapi3.json` | 12 (create + compute + volumes + 4 transitions + correct + hold + audit) |

**Total: 54 operations across 4 service connections serving 11 pages.**
