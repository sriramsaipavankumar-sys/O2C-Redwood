# Configuration — Visual Wireframes

---

## App Sidebar — Multi-Level Flyout Navigation

```
+--------------------+                                    
|                    |                                    
|  Home              |                                    
|  Configuration   > |----+------------------------+     
|  Billing         > |--+ |  Customer              |     
|  Revenue Calc      |  | |  Country               |     
|                    |  | |  Currency               |     
|                    |  | |  Conversion Factor      |     
|                    |  | |  Catalogue            > |---+------------------+
|                    |  | +------------------------+   |  Items           |
|                    |  |                              |  Units           |
|                    |  |                              +------------------+
|                    |  +-------------------+                              
|                    |  | Volume Rate Cards |                              
|                    |  +-------------------+                              
|                    |                                    
+--------------------+----------------------------------------------------+
                     |                                                    |
                     |       << Page Content for Selected Item >>         |
                     |                                                    |
                     +----------------------------------------------------+
```

- Sidebar is always visible (md-3 left panel)
- Top-level items: **Home**, **Configuration**, **Billing**, **Revenue Calc**
- Hovering/clicking **Configuration** opens a flyout submenu
- Hovering/clicking **Billing** opens a flyout submenu (Volume for now, more in future)
- Hovering/clicking **Catalogue** in the Configuration submenu opens a second-level flyout
- Clicking any leaf item (Customer, Country, etc.) navigates to that page
- The `>` arrow indicates a submenu exists

### VBCS Implementation — Shell Page

Uses `oj-navigation-list` for the sidebar + `oj-menu` with nested submenus for the flyout.

```html
<!-- Sidebar -->
<div class="oj-flex-item" style="width:260px; ...">

  <h1 class="oj-typography-heading-sm">OC Volume Billing</h1>

  <oj-navigation-list
    id="navList"
    selection="{{ $variables.selectedNavItem }}"
    on-selection-changed="[[$listeners.navSelectionChanged]]"
    data="[[ $variables.navItemsADP ]]"
    edge="start"
    drill-mode="none"
    display="all">
    <template slot="itemTemplate" data-oj-as="item">
      <li>
        <a href="#">
          <span :class="[[ 'oj-navigationlist-item-icon ' + item.data.icon ]]"></span>
          <oj-bind-text value="[[ item.data.label ]]"></oj-bind-text>
          <!-- Arrow for items with submenus -->
          <oj-bind-if test="[[ item.data.hasSubmenu ]]">
            <span class="oj-ux-ico-arrow-end oj-sm-margin-2x-start"></span>
          </oj-bind-if>
        </a>
      </li>
    </template>
  </oj-navigation-list>

  <!-- Configuration Flyout Menu -->
  <oj-menu id="configMenu" on-oj-action="[[$listeners.menuItemSelected]]"
           open-options.launcher="configMenuItem" open-options.position.my="start top"
           open-options.position.at="end top">
    <oj-option id="menu-customer"          value="main-customer">
      <span slot="startIcon" class="oj-ux-ico-contact-group"></span>
      Customer
    </oj-option>
    <oj-option id="menu-country"           value="main-country">
      <span slot="startIcon" class="oj-ux-ico-globe"></span>
      Country
    </oj-option>
    <oj-option id="menu-currency"          value="main-currency">
      <span slot="startIcon" class="oj-ux-ico-currency"></span>
      Currency
    </oj-option>
    <oj-option id="menu-conversion-factor" value="main-conversion-factor">
      <span slot="startIcon" class="oj-ux-ico-refresh"></span>
      Conversion Factor
    </oj-option>

    <!-- Catalogue submenu (second-level flyout) -->
    <oj-menu id="catalogueSubmenu" label="Catalogue">
      <oj-option id="menu-items" value="main-items">
        <span slot="startIcon" class="oj-ux-ico-box"></span>
        Items
      </oj-option>
      <oj-option id="menu-units" value="main-units">
        <span slot="startIcon" class="oj-ux-ico-ruler"></span>
        Units
      </oj-option>
    </oj-menu>
  </oj-menu>

</div>
```

```json
Shell Variables:

"selectedNavItem" →  type: "string",  defaultValue: "main-customer"

"navItemsADP" →  type: "vb/ArrayDataProvider2",  data:
  [
    { "id": "main-start",        "label": "Home",           "icon": "oj-ux-ico-home",            "hasSubmenu": false },
    { "id": "configuration",     "label": "Configuration",  "icon": "oj-ux-ico-settings",        "hasSubmenu": true  },
    { "id": "main-rate-card",    "label": "Rate Card",      "icon": "oj-ux-ico-document",        "hasSubmenu": false },
    { "id": "main-revenue-calc", "label": "Revenue Calc",   "icon": "oj-ux-ico-calculator",      "hasSubmenu": false }
  ]

Navigation chain logic:
  - If clicked item has hasSubmenu=true → open the oj-menu flyout (don't navigate)
  - If clicked item has hasSubmenu=false → navigate to page directly
  - If oj-menu item selected → navigate to the page from the menu option value
```

### Pages Created per Flyout Item

| Section | Flyout Item | Page File | Page ID |
|---|---|---|---|
| Configuration | Customer | `main-customer-page.*` | `main-customer` |
| Configuration | Country | `main-country-page.*` | `main-country` |
| Configuration | Currency | `main-currency-page.*` | `main-currency` |
| Configuration | Conversion Factor | `main-conversion-factor-page.*` | `main-conversion-factor` |
| Configuration > Catalogue | Items | `main-items-page.*` | `main-items` |
| Configuration > Catalogue | Units | `main-units-page.*` | `main-units` |
| Billing | Volume Rate Cards (List) | `main-volume-page.*` | `main-volume` |
| Billing | Volume Rate Card (Detail) | `main-volume-detail-page.*` | `main-volume-detail` |
| Sidebar | Revenue Calculations (List) | `main-revenue-calc-page.*` | `main-revenue-calc` |
| Sidebar | Revenue Calculation (Detail) | `main-revenue-calc-detail-page.*` | `main-revenue-calc-detail` |

Each is a **separate page** — no tabs, no conditional rendering. Clicking a flyout leaf navigates directly.

---

## Page 1 — Customer (Group-Detail Layout)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  CUSTOMER                                                          |
|  Configuration > * |  Define customer groups and the customers under each group.        |
|  Rate Card         |                                                                    |
|  Revenue Calc      |                                     [+ Add Group]  [+ Add Customer] |
|                    |                                                                    |
|                    |  +--- md-5 ---+  +------------ md-7 ----------------------+        |
|                    |  | GROUPS      |  | CUSTOMERS  — Tata                     |        |
|                    |  +-------------+  +----------------------------------------+        |
|                    |  | ID | Name   |  | ID  | Customer Name     | Status      |        |
|                    |  |----|--------|  |-----|------------------|-------------|        |
|                    |  | >1 | Tata   |  |  1  | Tata Motors      | [Active]    |        |
|                    |  |  2 | Relanc |  |  2  | Tata Consultancy | [Active]    |        |
|                    |  |  3 | Infos  |  |  3  | Tata Steel       | [Active]    |        |
|                    |  |  4 | Wipro  |  |  4  | Tata Power       | [Active]    |        |
|                    |  |    |        |  |     |                  |             |        |
|                    |  +-------------+  +----------------------------------------+        |
|                    |                                                                    |
|                    |  > = selected row, right table filters by selected group           |
+--------------------+--------------------------------------------------------------------+
```

### Add Group Dialog
```
+-----------------------------------+
|  Add Group                   [X]  |
+-----------------------------------+
|                                   |
|  Group Name *                     |
|  +-----------------------------+  |
|  | e.g. Tata                   |  |
|  +-----------------------------+  |
|                                   |
+-----------------------------------+
|              [Cancel]  [  Save  ] |
+-----------------------------------+
```

### Add Customer Dialog
```
+-----------------------------------+
|  Add Customer                [X]  |
+-----------------------------------+
|                                   |
|  Group *                          |
|  +-----------------------------+  |
|  | Tata                      v |  |
|  +-----------------------------+  |
|                                   |
|  Customer Name *                  |
|  +-----------------------------+  |
|  | e.g. Tata Motors            |  |
|  +-----------------------------+  |
|                                   |
+-----------------------------------+
|              [Cancel]  [  Save  ] |
+-----------------------------------+
```

---

## Page 2 — Country (Single Table)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  COUNTRY                                                           |
|  Configuration > * |                                                   [+ Add Country]  |
|  Rate Card         |                                                                    |
|  Revenue Calc      |  +--------------------------------------------------------------+  |
|                    |  | ID  | Continent     | Country Name      | Country Code       |  |
|                    |  |-----|---------------|-------------------|-----------          |  |
|                    |  |  1  | Asia          | India             | IND                |  |
|                    |  |  2  | Asia          | Japan             | JPN                |  |
|                    |  |  3  | Europe        | United Kingdom    | GBR                |  |
|                    |  |  4  | N. America    | United States     | USA                |  |
|                    |  |  5  | Europe        | Germany           | DEU                |  |
|                    |  |     |               |                   |                    |  |
|                    |  +--------------------------------------------------------------+  |
+--------------------+--------------------------------------------------------------------+
```

### Add Country Dialog
```
+-------------------------------------------+
|  Add Country                         [X]  |
+-------------------------------------------+
|                                           |
|  Continent *          Country Name *      |
|  +------------------+ +------------------+|
|  | e.g. Asia        | | e.g. India       ||
|  +------------------+ +------------------+|
|                                           |
|  Country Code * (max 3 chars)             |
|  +------------------+                     |
|  | e.g. IND         |                     |
|  +------------------+                     |
|                                           |
+-------------------------------------------+
|                    [Cancel]  [  Save  ]   |
+-------------------------------------------+
```

---

## Page 3 — Currency (Table + Country LOV)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  CURRENCY                                                          |
|  Configuration > * |                                                  [+ Add Currency]  |
|  Rate Card         |                                                                    |
|  Revenue Calc      |  +--------------------------------------------------------------+  |
|                    |  | ID  | Country           | Currency Code                      |  |
|                    |  |-----|-------------------|---------------                      |  |
|                    |  |  1  | India             | INR                                |  |
|                    |  |  2  | United States     | USD                                |  |
|                    |  |  3  | United Kingdom    | GBP                                |  |
|                    |  |  4  | Japan             | JPY                                |  |
|                    |  |  5  | Germany           | EUR                                |  |
|                    |  |     |                   |                                    |  |
|                    |  +--------------------------------------------------------------+  |
+--------------------+--------------------------------------------------------------------+
```

### Add Currency Dialog
```
+-------------------------------------------+
|  Add Currency                        [X]  |
+-------------------------------------------+
|                                           |
|  Country *  (LOV: lovActiveCountries)     |
|  +-------------------------------------+ |
|  | India                             v | |
|  +-------------------------------------+ |
|                                           |
|  Currency Code * (max 3 chars)            |
|  +------------------+                     |
|  | e.g. INR         |                     |
|  +------------------+                     |
|                                           |
+-------------------------------------------+
|                    [Cancel]  [  Save  ]   |
+-------------------------------------------+
```

---

## Page 4 — Conversion Factor (Table + Dual Currency LOV + Auto-Calc)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  CONVERSION FACTOR                                                 |
|  Configuration > * |  Define functional-to-billing currency conversion rates.           |
|  Rate Card         |  Entering a multiplier auto-calculates the divisor.                |
|  Revenue Calc      |                                                                    |
|                    |                                    [+ Add Conversion Factor]        |
|                    |                                                                    |
|                    |  +--------------------------------------------------------------+  |
|                    |  | Curr From | Curr To | Eff. Date  | Multiplier | Divisor     |  |
|                    |  |-----------|---------|------------|------------|-------------|  |
|                    |  | USD       | INR     | 2026-01-01 | 83.50      | 0.01198     |  |
|                    |  | GBP       | INR     | 2026-01-01 | 105.20     | 0.00951     |  |
|                    |  | EUR       | INR     | 2026-01-01 | 91.30      | 0.01095     |  |
|                    |  | USD       | GBP     | 2026-01-01 | 0.7935     | 1.26024     |  |
|                    |  |           |         |            |            |             |  |
|                    |  +--------------------------------------------------------------+  |
+--------------------+--------------------------------------------------------------------+
```

### Add Conversion Factor Dialog
```
+---------------------------------------------------+
|  Add Conversion Factor                       [X]  |
+---------------------------------------------------+
|                                                   |
|  Currency From *         Currency To *            |
|  (LOV: lovActiveCurrencies)                       |
|  +---------------------+ +---------------------+ |
|  | USD               v | | INR               v | |
|  +---------------------+ +---------------------+ |
|                                                   |
|  Effective Start Date *                           |
|  +---------------------+                         |
|  | [calendar] 2026-04-16                        | |
|  +---------------------+                         |
|                                                   |
|  Multiplier Rate *       Divisor (auto)           |
|  +---------------------+ +---------------------+ |
|  | 83.50               | | 0.01198   (readonly)| |
|  +---------------------+ +---------------------+ |
|                                                   |
|  * Divisor = 1 / Multiplier (auto-calculated)     |
|                                                   |
+---------------------------------------------------+
|                       [Cancel]  [  Save  ]        |
+---------------------------------------------------+
```

---

## Page 5 — Items (Catalogue > Items)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  ITEMS                                                             |
|  Configuration > * |  Types of services offered by the organisation.                    |
|  Rate Card         |  Items in use on a rate card cannot be edited or deleted.          |
|  Revenue Calc      |                                                                    |
|                    |                                                    [+ Add Item]    |
|                    |                                                                    |
|                    |  +--------------------------------------------------------------+  |
|                    |  | Item Name           | Description                | Status    |  |
|                    |  |---------------------|----------------------------|---------  |  |
|                    |  | Emails              | Outbound email campaigns   | [Active]  |  |
|                    |  | Phone Calls         | Inbound/outbound voice     | [Active]  |  |
|                    |  | Chat Sessions       | Live chat support          | [Active]  |  |
|                    |  | SMS Messages        | Text message notifications | [Inactive]|  |
|                    |  | Data Processing     | Batch data processing      | [Active]  |  |
|                    |  |                     |                            |           |  |
|                    |  +--------------------------------------------------------------+  |
+--------------------+--------------------------------------------------------------------+
```

### Add Item Dialog
```
+-------------------------------------------+
|  Add Item                            [X]  |
+-------------------------------------------+
|                                           |
|  Item Name *                              |
|  +-------------------------------------+ |
|  | e.g. Emails                         | |
|  +-------------------------------------+ |
|                                           |
|  Description                              |
|  +-------------------------------------+ |
|  | Brief description of the            | |
|  | service item                        | |
|  +-------------------------------------+ |
|                                           |
|  Status *                                 |
|  +-------------------------------------+ |
|  | Active                            v | |
|  +-------------------------------------+ |
|                                           |
+-------------------------------------------+
|                    [Cancel]  [  Save  ]   |
+-------------------------------------------+
```

---

## Page 6 — Units (Catalogue > Units)

```
+--------------------+--------------------------------------------------------------------+
|                    |                                                                    |
|  Home              |  UNITS                                                             |
|  Configuration > * |  Units of measurement for service items.                           |
|  Rate Card         |  Units in use on a rate card cannot be edited or deleted.          |
|  Revenue Calc      |                                                                    |
|                    |                                                    [+ Add Unit]    |
|                    |                                                                    |
|                    |  +--------------------------------------------------------------+  |
|                    |  | Unit Name           | Description                | Status    |  |
|                    |  |---------------------|----------------------------|---------  |  |
|                    |  | Per Hour            | Hourly rate measurement    | [Active]  |  |
|                    |  | Per Minute          | Minute-based measurement   | [Active]  |  |
|                    |  | Per Transaction     | Per single transaction     | [Active]  |  |
|                    |  | Per 1000 Units      | Bulk unit (1K batch)       | [Active]  |  |
|                    |  |                     |                            |           |  |
|                    |  +--------------------------------------------------------------+  |
+--------------------+--------------------------------------------------------------------+
```

### Add Unit Dialog
```
+-------------------------------------------+
|  Add Unit                            [X]  |
+-------------------------------------------+
|                                           |
|  Unit Name *                              |
|  +-------------------------------------+ |
|  | e.g. Per Hour                       | |
|  +-------------------------------------+ |
|                                           |
|  Description                              |
|  +-------------------------------------+ |
|  | Brief description of the            | |
|  | measurement unit                    | |
|  +-------------------------------------+ |
|                                           |
|  Status *                                 |
|  +-------------------------------------+ |
|  | Active                            v | |
|  +-------------------------------------+ |
|                                           |
+-------------------------------------------+
|                    [Cancel]  [  Save  ]   |
+-------------------------------------------+
```

---

## Page 7 — Volume Rate Cards List (Billing > Volume Rate Cards)

```
+--------------------+------------------------------------------------------------------------+
|                    |                                                                        |
|  Home              |  VOLUME RATE CARDS                                         [+ New]     |
|  Configuration   > |                                                                        |
|  Billing       > * |  +------------------------------------------------------------------+  |
|  Revenue Calc      |  | S.No| RC Number      | Client      | Opportunity  | Cur | Ln |St |  |
|                    |  |-----|---------------|-------------|--------------|-----|----|----|  |
|                    |  |  1  | RC-2025-000001| Acme Corp   | Cloud Migr.  | USD |  3 |Dft|  |
|                    |  |  2  | RC-2025-000002| Beta Inc    | Infra Setup  | EUR |  5 |App|  |
|                    |  |  3  | RC-2025-000003| Gamma Ltd   | Support FY26 | INR |  2 |PL1|  |
|                    |  |     |               |             |              |     |    |   |  |
|                    |  +------------------------------------------------------------------+  |
|                    |                                                                        |
|                    |  Actions per row: [View] [Copy] [Submit*] [Cancel*]                     |
|                    |  * Submit visible only when status = Draft                              |
|                    |  * Cancel visible when status != Cancelled                              |
|                    |                                                                        |
|                    |  Status badges:                                                        |
|                    |    Draft     → gray     (#e2e8f0/#475569)                               |
|                    |    PendingL1 → blue     (#dbeafe/#1e40af)                               |
|                    |    PendingL2 → blue     (#dbeafe/#1e40af)                               |
|                    |    Approved  → green    (#d4edda/#155724)                               |
|                    |    Rejected  → red      (#fecaca/#991b1b)                               |
|                    |    Cancelled → yellow   (#fff3cd/#856404)                               |
+--------------------+------------------------------------------------------------------------+
```

### Page Interaction Flow (List)
```
  vbEnter
    └─→ loadRateCardsChain (GET /oc/ratecards/list → rateCardsADP)

  [+ New]
    └─→ navigateToNewRateCardChain (navigateToPage → main-volume-detail)

  [View] button
    └─→ set pendingViewRateCardId → navigateToDetailChain
           (navigateToPage → main-volume-detail with rateCardId param)

  [Copy] button
    └─→ set pendingCopyRateCardId → copyRateCardChain
           (POST /oc/ratecards/:id/copy → reload list → toast)

  [Submit] button
    └─→ set pendingSubmitRateCardId → submitRateCardChain
           (POST /oc/ratecards/:id/submit → reload list → toast)

  [Cancel] button
    └─→ set pendingCancelRateCardId → cancelRateCardChain
           (POST /oc/ratecards/:id/cancel → reload list → toast)
```

---

## Page 8 — Volume Rate Card Detail (Create / View)

```
+--------------------+------------------------------------------------------------------------+
|                    |                                                                        |
|  Home              |  [← Back]  New Rate Card / RC-2025-000001  [Draft]    [Save Draft]     |
|  Configuration   > |                                                                        |
|  Billing       > * |  ┌─ Header Details ─────────────────────────────────────────────────┐  |
|  Revenue Calc      |  │  Client *       [Select a client    v]                           │  |
|                    |  │  Opportunity *  [Cloud Migration FY26     ]                       │  |
|                    |  │  Currency *     [Select currency     v]                           │  |
|                    |  │  Contract #     [CON-2025-001 (opt)       ]                       │  |
|                    |  └──────────────────────────────────────────────────────────────────┘  |
|                    |                                                                        |
|                    |  ┌─ Rate Card Lines ──────────────────────────────── [+ Add Line] ──┐  |
|                    |  │ # | Item      | Unit   | Rate Type       | Rate | MBG | DB | Sl |  |
|                    |  │---|-----------|--------|-----------------|------|-----|----|----|  |
|                    |  │ 1 | Hosting   | Hours  | Flat            | 25.5 | No  | No |  0 |  |
|                    |  │ 2 | Support   | Tickets| Slab Incremental| slabs| Yes | No |  3 |  |
|                    |  │ 3 | Consulting| Hours  | Flat            | 100  | No  | Yes|  0 |  |
|                    |  └──────────────────────────────────────────────────────────────────┘  |
+--------------------+------------------------------------------------------------------------+
```

### Add / Edit Line Dialog (700px)
```
+-------------------------------------------------------------+
|  Add Line / Edit Line 1                                [X]  |
+-------------------------------------------------------------+
|                                                             |
|  Item *           [Select an item         v]                |
|  Unit *           [Select a unit          v]                |
|  Rate Type *      [Flat / Slab Inc / Slab Bulk / Fixed v]   |
|                                                             |
|  ── Conditional on Rate Type ──                             |
|  [Flat]:          Rate * [25.50]                            |
|  [Fixed Amount]:  Fixed Amount * [5000.00]                  |
|  [Slab *]:        Volume Slabs table                        |
|    +-------------------------------------------+            |
|    | Slab # | Vol From | Vol To | Slab Rate    |            |
|    |--------|----------|--------|------------|            |
|    |   1    |    0     |  1000  |   20.00    |            |
|    |   2    |  1001    |  5000  |   15.00    |            |
|    |   3    |  5001    |  null  |   10.00    |            |
|    +-------------------------------------------+            |
|    [+ Add Slab]                                             |
|                                                             |
|  ── MBG ──                                                  |
|  MBG Applicable   [Yes / No v]                              |
|  [if Yes]: MBG Amount * [10000]                             |
|                                                             |
|  ── Deadband (hidden if Slab rate types, RULE-VB-T04) ──   |
|  Deadband Applicable  [Yes / No v]                          |
|  [if Yes]:                                                  |
|    Deadband Type   [Flat / Tier Based / Tier Range v]       |
|    Baseline Volume * [1000]                                 |
|    Upside %  * [10]        Downside %  * [10]               |
|    Revenue Calc From [Baseline Volume v]                    |
|                                                             |
|    [Flat deadband]:                                         |
|      ARC Unit Rate * [5.00]    RRC Unit Rate * [3.00]       |
|                                                             |
|    [Tier Based / Tier Range Based]:                         |
|      +--------------------------------------------------+   |
|      | Dir | Tier# | Label       | %Chg | Rate | Amt   |   |
|      |-----|-------|-------------|------|------|-------|   |
|      | ARC |   1   | ARC Tier 1  |  5%  | 26.7 |       |   |
|      | ARC |   2   | ARC Tier 2  | 10%  | 28.0 |       |   |
|      | RRC |   1   | RRC Tier 1  |  5%  | 24.2 |       |   |
|      +--------------------------------------------------+   |
|      [+ Add ARC Tier]  [+ Add RRC Tier]                     |
|                                                             |
|  ── Other ──                                                |
|  Quarterly Adhoc  [Yes / No v]                              |
|                                                             |
+-------------------------------------------------------------+
|                        [Cancel]  [Add Line / Update Line]   |
+-------------------------------------------------------------+
```

### Conditional Field Visibility Rules
```
| Field/Section        | Visible When                                                |
|----------------------|-------------------------------------------------------------|
| Rate input           | rateType === 'Flat'                                         |
| Fixed Amount input   | rateType === 'Fixed Amount'                                 |
| Slabs sub-table      | rateType === 'Slab Incremental' || 'Slab Bulk'              |
| MBG Amount           | mbgApplicable === 'Yes'                                     |
| Deadband section     | rateType !== 'Slab Incremental' && !== 'Slab Bulk'          |
| Deadband fields      | deadbandApplicable === 'Yes'                                |
| ARC/RRC Unit Rate    | deadbandType === 'Flat'                                     |
| Tiers sub-table      | deadbandType === 'Tier Based' || 'Tier Range Based'         |
```

### Backend (fully built — no changes needed)
```
Tables:  OC_RATE_CARD, OC_RATE_CARD_LINE, OC_RATE_CARD_SLAB, OC_RATE_CARD_TIER,
         OC_RATE_CARD_APPROVAL, OC_RATE_CARD_HISTORY
Scripts: scripts/02_oc_ratecard_tables.sql, scripts/08_oc_ords_modules.sql

API Endpoints (service: oc_ratecard):
  POST   /oc/ratecards/              → create (nested JSON: header + lines + slabs + tiers)
  GET    /oc/ratecards/{id}          → get by ID (nested JSON response)
  GET    /oc/ratecards/list          → summary list
  POST   /oc/ratecards/{id}/submit   → Draft → PendingL1
  POST   /oc/ratecards/{id}/approve-l1 → PendingL1 → PendingL2 (SOD enforced)
  POST   /oc/ratecards/{id}/approve-l2 → PendingL2 → Approved (SOD enforced)
  POST   /oc/ratecards/{id}/reject   → PendingL1/L2 → Rejected
  POST   /oc/ratecards/{id}/cancel   → any → Cancelled
  POST   /oc/ratecards/{id}/copy     → clone to new Draft (version+1)

LOV Endpoints (service: oc_lov):
  GET    /oc/lov/active-customers    → customer dropdown
  GET    /oc/lov/active-currencies   → currency dropdown
  GET    /oc/lov/active-items        → item dropdown
  GET    /oc/lov/active-units        → unit dropdown

Enum values:
  Rate Type:     Flat, Slab Incremental, Slab Bulk, Fixed Amount
  Deadband Type: Flat, Tier Based, Tier Range Based
  Status:        Draft, PendingL1, PendingL2, Approved, Rejected, Cancelled
  Tier Dir:      ARC, RRC
```

---

## Interaction Notes

| Interaction | Behavior |
|---|---|
| **Sidebar "Configuration"** | Hover/click opens flyout with 5 items (Customer, Country, Currency, Conversion Factor, Catalogue >) |
| **Sidebar "Billing"** | Hover/click opens flyout with Volume Rate Cards (more options in future) |
| **Flyout "Catalogue"** | Hover opens second-level flyout with Items and Units |
| **Clicking a leaf item** | Navigates to that page directly, flyout closes |
| **Active page highlight** | Sidebar highlights "Configuration" when any config sub-page is active |
| **Customer group row click** | Filters right-side Customers table by `GROUP_ID` |
| **Multiplier input** | `on-value-changed` computes `divisor = 1 / multiplier` in real-time |
| **Status badges** | Green for Active, grey for Inactive (`oj-badge variant="success"/"warning"`) |
| **Save in any dialog** | POST to create endpoint → close dialog → show success toast → refresh table |
| **Loading state** | `oj-progress-circle` spinner shown while any REST call is in flight |
| **Empty table** | VBCS default "No data to display" message from `oj-table` |

---

## File Structure

```
webApps/vbredwoodapp/
├── pages/
│   ├── shell-page.html                          ← UPDATE (add sidebar + oj-menu flyout)
│   ├── shell-page.json                          ← UPDATE (add nav variables, listeners)
│   └── shell-page-chains/
│       ├── navigateToPageChain.js               ← NEW
│       └── openConfigMenuChain.js               ← NEW
└── flows/main/
    ├── main-flow.json                           ← UPDATE (add page refs + navigation)
    └── pages/
        ├── main-start-page.*                    (existing)
        ├── main-customer-page.html              ← NEW
        ├── main-customer-page.json              ← NEW
        ├── main-customer-page.js                ← NEW
        ├── main-customer-page-chains/           ← NEW (5 chains)
        ├── main-country-page.html               ← NEW
        ├── main-country-page.json               ← NEW
        ├── main-country-page.js                 ← NEW
        ├── main-country-page-chains/            ← NEW (2 chains)
        ├── main-currency-page.html              ← NEW
        ├── main-currency-page.json              ← NEW
        ├── main-currency-page.js                ← NEW
        ├── main-currency-page-chains/           ← NEW (2 chains)
        ├── main-conversion-factor-page.html     ← NEW
        ├── main-conversion-factor-page.json     ← NEW
        ├── main-conversion-factor-page.js       ← NEW
        ├── main-conversion-factor-page-chains/  ← NEW (2 chains)
        ├── main-items-page.html                 ← NEW
        ├── main-items-page.json                 ← NEW
        ├── main-items-page.js                   ← NEW
        ├── main-items-page-chains/              ← NEW (4 chains)
        ├── main-units-page.html                 ← NEW
        ├── main-units-page.json                 ← NEW
        ├── main-units-page.js                   ← NEW
        ├── main-units-page-chains/              ← NEW (4 chains)
        ├── main-volume-page.html                ← Rate Card List (Billing > Volume Rate Cards)
        ├── main-volume-page.json
        ├── main-volume-page.js
        ├── main-volume-page-chains/             ← 6 chains (load, navigate, copy, submit, cancel)
        ├── main-volume-detail-page.html         ← Rate Card Detail (Create / View)
        ├── main-volume-detail-page.json
        ├── main-volume-detail-page.js
        ├── main-volume-detail-page-chains/      ← 12 chains (load, lookups, line CRUD, slab/tier, save)
        ├── main-revenue-calc-page.html          ← Revenue Calc List
        ├── main-revenue-calc-page.json
        ├── main-revenue-calc-page.js
        ├── main-revenue-calc-page-chains/       ← 8 chains (load, new dialog, customer changed, create, navigate, submit, approve, reject)
        ├── main-revenue-calc-detail-page.html   ← Revenue Calc Detail (view/compute/approve)
        ├── main-revenue-calc-detail-page.json
        ├── main-revenue-calc-detail-page.js
        └── main-revenue-calc-detail-page-chains/← 12 chains (load, save volumes, compute, submit, approve, reject, correct, hold, breakdown, back)
```

---

## Component Summary

| Component | Used In |
|---|---|
| `oj-navigation-list` | Sidebar (4 top-level items: Home, Configuration, Rate Card, Revenue Calc) |
| `oj-menu` / `oj-option` | Configuration flyout (5 items) + Catalogue sub-flyout (2 items) |
| `oj-table` | All 10 pages (tables: Groups, Customers, Countries, Currencies, Conv Factors, Items, Units, Rate Cards List, Lines, Slabs, Tiers, Revenue Calc List, Revenue Calc Lines) |
| `oj-dialog` | 11 dialogs (Group, Customer, Country, Currency, Conv Factor, Item, Unit, Rate Card Line, New Calculation, Reject, Breakdown) |
| `oj-form-layout` | Inside every dialog |
| `oj-input-text` | Names, codes, continent |
| `oj-input-number` | Multiplier, Divisor |
| `oj-input-date` | Effective Start Date |
| `oj-text-area` | Item/Unit descriptions |
| `oj-select-single` | Country LOV, Currency LOV (x2), Group LOV, Status LOV, Client LOV, Item LOV, Unit LOV, Rate Type LOV, Deadband Type LOV, Yes/No LOV, Project LOV (filtered by customer) |
| `oj-text-area` | Item/Unit descriptions, Rejection reason |
| `oj-switch` | Hold flag toggle (Revenue Calc detail, PendingL2) |
| `oj-badge` | Status columns in Customer, Items, Units tables |
| `oj-progress-circle` | Loading spinner per page |
| `oj-bind-if` | Loading state conditional |

---

## Page 9 — Revenue Calculation List (Sidebar > Revenue Calc)

```
+--------------------+------------------------------------------------------------------------+
|                    |                                                                        |
|  Home              |  REVENUE CALCULATIONS                          [+ New Calculation]     |
|  Configuration   > |                                                                        |
|  Billing         > |  +------------------------------------------------------------------+  |
|  Revenue Calc  > * |  | # |Calc Number     |Customer    |Project     |Period   |Ccy|St   |  |
|                    |  |---|---------------|------------|------------|---------|---|------|  |
|                    |  | 1 |RCV-2026-100001|Acme Corp   |PRJ-001 Mig |Apr-2026 |USD|Draft |  |
|                    |  | 2 |RCV-2026-100002|Beta Inc    |PRJ-002 Ops |Mar-2026 |EUR|PL1   |  |
|                    |  | 3 |RCV-2026-100003|Gamma Ltd   |PRJ-003 Supp|Feb-2026 |INR|Posted|  |
|                    |  |   |               |            |            |         |   |      |  |
|                    |  +------------------------------------------------------------------+  |
|                    |                                                                        |
|                    |  Actions per row: [View] [Submit*] [Approve*] [Reject*]                 |
|                    |  * Submit visible only when status = Draft                              |
|                    |  * Approve visible when status = PendingL1 or PendingL2                 |
|                    |  * Reject visible when status = PendingL1 or PendingL2                  |
|                    |                                                                        |
|                    |  Status badges:                                                        |
|                    |    Draft     → gray     (#e2e8f0/#475569)                               |
|                    |    PendingL1 → blue     (#dbeafe/#1e40af)                               |
|                    |    PendingL2 → blue     (#dbeafe/#1e40af)                               |
|                    |    Posted    → green    (#d4edda/#155724)                               |
|                    |    Rejected  → red      (#fecaca/#991b1b)                               |
+--------------------+------------------------------------------------------------------------+
```

### New Calculation Dialog
```
+-------------------------------------------------------------+
|  New Revenue Calculation                               [X]  |
+-------------------------------------------------------------+
|                                                             |
|  Customer *   [Select customer     v]                       |
|    (LOV: active-customers, on change → filter projects)     |
|                                                             |
|  Project *    [Select project      v]                       |
|    (LOV: projects-with-approved-ratecard?customer_id=...)   |
|    Shows: project_number - project_name                     |
|    Only projects with an Approved Rate Card appear.         |
|                                                             |
|  Period *     [Select month   v]                            |
|    (MMM-YYYY format, e.g. Apr-2026)                         |
|    Uses oj-input-date with date-picker="month"              |
|    Or oj-select-single with generated months list           |
|                                                             |
|  ── Auto-resolved (read-only) ──                            |
|  Rate Card:   RC-2026-100001                                |
|  Currency:    USD                                           |
|                                                             |
+-------------------------------------------------------------+
|                       [Cancel]  [Create Calculation]        |
+-------------------------------------------------------------+
```

### Page Interaction Flow (List)
```
  vbEnter
    └─→ loadCalcListChain (GET /oc/revenue-calc/list → calcsADP)

  [+ New Calculation]
    └─→ openNewCalcDialogChain (fetch customer LOV → open dialog)

  Customer changed in dialog
    └─→ customerChangedChain (GET /oc/lov/projects-with-approved-ratecard?customer_id=...
         → projectsADP. Auto-fill rateCardNumber + currency when project selected)

  [Create Calculation]
    └─→ createCalcChain (POST /oc/revenue-calc with {projectId, periodLabel, createdBy}
         → on success: navigate to detail page with calcId)

  [View] button
    └─→ set pendingViewCalcId → navigateToDetailChain
           (navigateToPage → main-revenue-calc-detail with calcId param)

  [Submit] button
    └─→ set pendingSubmitCalcId → submitCalcChain
           (POST /oc/revenue-calc/:id/submit → reload list → toast)

  [Approve] button
    └─→ set pendingApproveCalcId → approveCalcChain
           (POST /oc/revenue-calc/:id/approve-l1 or final-approve
            based on current status → reload list → toast)

  [Reject] button
    └─→ set pendingRejectCalcId → rejectCalcChain
           (open reject dialog for comments →
            POST /oc/revenue-calc/:id/reject → reload list → toast)
```

---

## Page 10 — Revenue Calculation Detail (View / Compute / Approve)

```
+--------------------+------------------------------------------------------------------------+
|                    |                                                                        |
|  Home              |  [← Back]  RCV-2026-100001  [Draft]                                    |
|  Configuration   > |                                                                        |
|  Billing         > |  ┌─ Calculation Header ──────────────────────────────────────────────┐  |
|  Revenue Calc  > * |  │  Customer:    Acme Corp        Project:   PRJ-001 Cloud Migration │  |
|                    |  │  Rate Card:   RC-2026-100001   Period:    Apr-2026                 │  |
|                    |  │  Currency:    USD               Status:    Draft                   │  |
|                    |  └───────────────────────────────────────────────────────────────────┘  |
|                    |                                                                        |
|                    |  ┌─ Totals ──────────────────────────────────────────────────────────┐  |
|                    |  │  Total Calculated Revenue:  $125,400.00                           │  |
|                    |  │  Total Final Billing:       $130,000.00                           │  |
|                    |  └───────────────────────────────────────────────────────────────────┘  |
|                    |                                                                        |
|                    |  ┌─ Calculation Lines ──────────── [Save Volumes] [Compute] ─────────┐  |
|                    |  │ # |Item     |Unit    |Type |Baseline|Upper |Lower |Accrued|CalcRev|  |
|                    |  │---|---------|--------|-----|--------|------|------|-------|-------|  |
|                    |  │ 1 |Emails   |Per 1000|Flat |  —     |  —   |  —   |[5000]| 75000 |  |
|                    |  │ 2 |Calls    |Per Min |SlabI|  —     |  —   |  —   |[7000]| 38500 |  |
|                    |  │ 3 |Support  |Tickets |Fixed| 4000   | 4400 | 3800 |[4600]| 15000 |  |
|                    |  │   |         |        |     |        |      |      |       |       |  |
|                    |  └──────────────────────────────────────────────────────────────────┘  |
|                    |                                                                        |
|                    |  Action buttons (status-dependent):                                     |
|                    |  [Draft]:      [Save Volumes] [Compute] [Submit]                        |
|                    |  [PendingL1]:  [Approve L1] [Reject]  (read-only lines)                 |
|                    |  [PendingL2]:  [Final Approve] [Reject]  (per-line: Correct, Hold)      |
|                    |  [Posted]:     Read-only                                                |
+--------------------+------------------------------------------------------------------------+
```

### Lines Table — Full Column Layout
```
+---------------------------------------------------------------------------+
| #  | Item    | Unit   | Rate  | Baseline| Upper | Lower | Accrued*| Calc  |
|    |         |        | Type  | Volume  | Bound | Bound | Volume  | Rev   |
|----|---------|--------|-------|---------|-------|-------|---------|-------|
| 1  | Emails  |Per 1000| Flat  |   —     |   —   |   —   | [5000]  | 75000 |
| 2  | Calls   |Per Min | SlabI |   —     |   —   |   —   | [70000] |630000 |
| 3  | Support |Tickets | Fixed |  4000   |  4400 |  3800 | [4600]  | 24000 |
+---------------------------------------------------------------------------+

  Continued columns →

+------------------------------------------------------------------------+
| Final   | MBG | Zone        | Correction*| Hold*| Breakdown            |
| Billing | Ovr | Label       | Amount     |      |                      |
|---------|-----|-------------|------------|------|----------------------|
|  75000  |  N  | Flat        |     —      |  —   | [View]               |
| 630000  |  N  | Slab Incr   |     —      |  —   | [View]               |
|  24000  |  N  | ARC         |  +1000.00  |  N   | [View]               |
+------------------------------------------------------------------------+

* Accrued Volume:   Editable (oj-input-number) only when status = 'Draft'
* Correction Amount: Editable only when status = 'PendingL2' (L2 approver)
* Hold:              Toggle only when status = 'PendingL2'
* Breakdown [View]:  Opens a popup/dialog showing step-by-step calc detail
```

### Breakdown Popup (per line)
```
+---------------------------------------------------+
|  Calculation Breakdown — Line 3: Support      [X] |
+---------------------------------------------------+
|                                                   |
|  Rate Type:      Fixed Amount                     |
|  Fixed Amount:   15,000.00                        |
|  Deadband:       Flat                             |
|  Baseline:       4,000   Accrued: 4,600           |
|  Band:           [3,800 — 4,400]                  |
|  Zone:           ARC (above upper boundary)       |
|                                                   |
|  Calculation:                                     |
|  Fixed 15000 + ARC(200 x 45) = 24000             |
|                                                   |
|  MBG Amount:     12,000  → Not triggered          |
|  Final Billing:  24,000.00                        |
|                                                   |
+---------------------------------------------------+
|                                         [Close]   |
+---------------------------------------------------+
```

### Reject Dialog
```
+---------------------------------------------------+
|  Reject Calculation                          [X]  |
+---------------------------------------------------+
|                                                   |
|  Rejection Reason *                               |
|  +---------------------------------------------+ |
|  |                                             | |
|  | e.g. Volume figures need verification       | |
|  |                                             | |
|  +---------------------------------------------+ |
|                                                   |
+---------------------------------------------------+
|                       [Cancel]  [Confirm Reject]  |
+---------------------------------------------------+
```

### Action Button Visibility Rules
```
| Button / Field       | Visible When                                             |
|----------------------|----------------------------------------------------------|
| [Save Volumes]       | status === 'Draft'                                       |
| [Compute]            | status === 'Draft'                                       |
| [Submit]             | status === 'Draft'                                       |
| [Approve L1]         | status === 'PendingL1'                                   |
| [Final Approve]      | status === 'PendingL2'                                   |
| [Reject]             | status === 'PendingL1' || status === 'PendingL2'         |
| Accrued Volume input | status === 'Draft'  (read-only otherwise)                |
| Correction column    | status === 'PendingL2'                                   |
| Hold toggle          | status === 'PendingL2'                                   |
| Breakdown [View]     | calculated_revenue IS NOT NULL                           |
```

### Page Interaction Flow (Detail)
```
  vbEnter (with calcId param)
    └─→ loadCalcDetailChain
           (GET /oc/revenue-calc/:id → populate header + linesADP)

  [Save Volumes]
    └─→ saveVolumesChain
           (collect all accrued_volume values from linesArray →
            POST /oc/revenue-calc/:id/volumes with
            { volumes: [{lineId, accruedVolume}, ...] }
            → toast "Volumes saved")

  [Compute]
    └─→ computeChain
           (POST /oc/revenue-calc/:id/compute →
            reload detail to show calculated_revenue, final_billing,
            zone_label, breakdown_json, totals → toast "Calculation complete")

  [Submit]
    └─→ submitCalcChain
           (POST /oc/revenue-calc/:id/submit
            with { actor: currentUser }
            → toast "Submitted for L1 approval" → reload)

  [Approve L1]
    └─→ approveL1Chain
           (POST /oc/revenue-calc/:id/approve-l1
            with { actor: currentUser }
            SOD enforced: actor ≠ submitter
            → toast "L1 Approved" → reload)

  [Final Approve]
    └─→ finalApproveChain
           (POST /oc/revenue-calc/:id/final-approve
            with { actor: currentUser }
            SOD enforced: actor ≠ L1 approver
            → toast "Posted" → reload)

  [Reject]
    └─→ openRejectDialogChain → user enters comments →
         rejectCalcChain
           (POST /oc/revenue-calc/:id/reject
            with { actor: currentUser, comments: ... }
            → toast "Rejected" → reload)

  Correction Amount changed (per line, PendingL2)
    └─→ saveCorrectionChain
           (POST /oc/revenue-calc/:id/lines/:line_id/correct
            with { actor: currentUser, correctionAmount: ..., comments: ... }
            → update line in table)

  Hold toggle (per line, PendingL2)
    └─→ toggleHoldChain
           (POST /oc/revenue-calc/:id/lines/:line_id/hold
            with { actor: currentUser, holdFlag: 'Y'|'N' }
            → update line in table)

  [Back]
    └─→ navigateBackChain (navigateToPage → main-revenue-calc)
```

---

## Revenue Calculation — Backend Reference (fully built)

### Tables
```
OC_PROJECT               — project stub (PROJECT_ID, PROJECT_NUMBER, PROJECT_NAME, CUSTOMER_ID, STATUS)
OC_REVENUE_CALC          — header (CALC_ID, CALC_NUMBER, CUSTOMER, PROJECT, RATE_CARD_ID, PERIOD, CURRENCY, TOTALS, STATUS)
OC_REVENUE_CALC_LINE     — lines (LINE_ID, CALC_ID, RATE_CARD_LINE_ID, ITEM, UNIT, BOUNDARIES, ACCRUED_VOLUME, CALC_REV, FINAL_BILLING, ZONE, HOLD)
OC_REVENUE_CALC_APPROVAL — audit trail (APPROVAL_ID, CALC_ID, ACTION, STATUS_CHANGE, ACTOR, COMMENTS)

Scripts: 03_oc_revenue_tables.sql, 05_oc_pkg_calc.sql, 08_oc_ords_modules.sql (oc.revenuecalc)
```

### Calculation Engine (PKG_OC_CALC)
```
compute_flat()          — RULE-VB-C01: volume × rate
compute_slab_incr()     — RULE-VB-C02: incremental slab pricing
compute_slab_bulk()     — RULE-VB-C03: bulk slab (single rate for volume)
compute_fixed_no_db()   — RULE-VB-C04: fixed amount, no deadband
compute_fixed_flat_db() — RULE-VB-C04: fixed + flat deadband (ARC/RRC unit rates)
compute_fixed_tier_db() — RULE-VB-C05/C06: fixed + tier-based deadband
apply_mbg()             — RULE-VB-C07: MBG floor (universally applied)

compute_line(line_id)   — dispatches to correct function based on rate_type + deadband_type
compute_calc(calc_id)   — recomputes all lines, updates totals
```

### API Endpoints (service: oc_revenuecalc)
```
POST   /oc/revenue-calc/                        → create draft (auto-seeds lines from rate card)
GET    /oc/revenue-calc/{id}                     → nested JSON detail
GET    /oc/revenue-calc/list                     → summary list
POST   /oc/revenue-calc/{id}/volumes             → save accrued volumes (batch)
POST   /oc/revenue-calc/{id}/compute             → run PKG_OC_CALC
POST   /oc/revenue-calc/{id}/submit              → Draft → PendingL1
POST   /oc/revenue-calc/{id}/approve-l1          → PendingL1 → PendingL2 (SOD)
POST   /oc/revenue-calc/{id}/final-approve       → PendingL2 → Posted (SOD)
POST   /oc/revenue-calc/{id}/reject              → PendingL1/L2 → Rejected
POST   /oc/revenue-calc/{id}/lines/{line_id}/correct  → L2 correction amount
POST   /oc/revenue-calc/{id}/lines/{line_id}/hold     → toggle hold flag
```

### LOV Endpoints
```
GET    /oc/lov/active-customers                              → customer dropdown
GET    /oc/lov/projects-with-approved-ratecard?customer_id=  → project dropdown (filtered)
```

### State Machine
```
                     Submit           Approve L1         Final Approve
  Draft ─────────→ PendingL1 ─────────→ PendingL2 ─────────→ Posted
                      │                    │
                      │ Reject             │ Reject
                      └──────→ Rejected ←──┘

  SOD Rules:
    - L1 Approver ≠ Submitter
    - L2 (Final) Approver ≠ L1 Approver
  Unique Constraint:
    - RULE-VB-T11: Only one Posted calc per (project, period)
```

### Enum Values
```
Status:        Draft, PendingL1, PendingL2, Posted, Rejected
Approval Actions: Submit, ApproveL1, ApproveL2, Correct, Hold, ReleaseHold, FinalApprove, PostERP, Reject
Zone Labels:   Flat, Slab Incremental, Slab Bulk, Fixed, ARC, RRC, Within Band
```

---

## Revenue Calculation — Files to Create

### New Pages
```
flows/main/pages/
├── main-revenue-calc-page.html             ← List page
├── main-revenue-calc-page.json             ← Variables, events, types
├── main-revenue-calc-page.js               ← fetchCalcList, submitCalc, rejectCalc
├── main-revenue-calc-page-chains/
│   ├── loadCalcListChain.js                ← vbEnter → GET /list → calcsADP
│   ├── openNewCalcDialogChain.js           ← fetch customers LOV, open dialog
│   ├── customerChangedChain.js             ← fetch projects-with-approved-ratecard
│   ├── createCalcChain.js                  ← POST /oc/revenue-calc → navigate to detail
│   ├── navigateToDetailChain.js            ← navigate to main-revenue-calc-detail
│   ├── submitCalcChain.js                  ← POST /:id/submit → reload
│   ├── approveCalcChain.js                 ← POST /:id/approve-l1 or final-approve → reload
│   └── rejectCalcChain.js                  ← POST /:id/reject → reload
│
├── main-revenue-calc-detail-page.html      ← Detail page (view/compute/approve)
├── main-revenue-calc-detail-page.json      ← Variables, events, types
├── main-revenue-calc-detail-page.js        ← getCalcById, saveVolumes, compute, etc.
├── main-revenue-calc-detail-page-chains/
│   ├── loadCalcDetailChain.js              ← vbEnter → GET /:id → populate all
│   ├── saveVolumesChain.js                 ← POST /:id/volumes → toast
│   ├── computeChain.js                     ← POST /:id/compute → reload detail
│   ├── submitCalcDetailChain.js            ← POST /:id/submit → reload
│   ├── approveL1Chain.js                   ← POST /:id/approve-l1 → reload
│   ├── finalApproveChain.js                ← POST /:id/final-approve → reload
│   ├── openRejectDialogChain.js            ← open reject dialog
│   ├── rejectCalcDetailChain.js            ← POST /:id/reject → reload
│   ├── saveCorrectionChain.js              ← POST /:id/lines/:line_id/correct
│   ├── toggleHoldChain.js                  ← POST /:id/lines/:line_id/hold
│   ├── openBreakdownChain.js               ← show breakdown popup
│   └── navigateBackChain.js                ← navigate to list
```

### Variables (Detail Page)
```
Variables:
  isFetching: boolean (false)
  calcId: number (null, input fromCaller)

  — Header (read-only after creation) —
  calcRecord: object {
    calcId, calcNumber, customerId, customerName,
    projectId, projectNumber, projectName,
    rateCardId, periodLabel, currencyCode,
    totalCalcRevenue, totalFinalBilling,
    status, createdBy, createdOn,
    submittedBy, l1ApprovedBy, l2ApprovedBy,
    postedOn, postedReference, rejectionReason
  }

  — Lines —
  linesArray: array (working copy)
  linesADP: vb/ArrayDataProvider2 (keyAttributes: lineId)

  — Reject Dialog —
  showRejectDialog: boolean (false)
  rejectComments: string ("")

  — Breakdown Dialog —
  showBreakdownDialog: boolean (false)
  breakdownLineNo: number (null)
  breakdownText: string ("")

Types:
  calcLineType: {
    lineId: number,
    rateCardLineId: number,
    lineNo: number,
    itemName: string,
    unitName: string,
    rateType: string,
    baselineVolume: number,
    upperBoundary: number,
    lowerBoundary: number,
    accruedVolume: number,
    calculatedRevenue: number,
    finalBillingAmount: number,
    mbgOverrideFlag: string,
    zoneLabel: string,
    breakdownJson: string,
    correctionAmount: number,
    holdFlag: string
  }

Event Listeners:
  vbEnter → loadCalcDetailChain
  saveVolumes → saveVolumesChain
  compute → computeChain
  submitCalc → submitCalcDetailChain
  approveL1 → approveL1Chain
  finalApprove → finalApproveChain
  openRejectDialog → openRejectDialogChain
  confirmReject → rejectCalcDetailChain
  goBack → navigateBackChain
  pendingCorrectionLineId (onValueChanged) → saveCorrectionChain
  pendingHoldLineId (onValueChanged) → toggleHoldChain
  pendingBreakdownLineId (onValueChanged) → openBreakdownChain
```

### Variables (List Page)
```
Variables:
  isFetching: boolean (false)
  calcsADP: vb/ArrayDataProvider2 (keyAttributes: calc_id, itemType: calcSummaryType)
  pendingViewCalcId: any (null, onValueChanged → navigateToDetailChain)
  pendingSubmitCalcId: any (null, onValueChanged → submitCalcChain)
  pendingApproveCalcId: any (null, onValueChanged → approveCalcChain)
  pendingRejectCalcId: any (null, onValueChanged → rejectCalcChain)

  — New Calc Dialog —
  showNewCalcDialog: boolean (false)
  newCalcCustomerId: number (null)
  newCalcProjectId: number (null)
  newCalcPeriodLabel: string ("")
  customersADP: vb/ArrayDataProvider2 (keyAttributes: customer_id)
  projectsADP: vb/ArrayDataProvider2 (keyAttributes: project_id)
  resolvedRateCardNumber: string ("")  (auto-filled from project selection)
  resolvedCurrency: string ("")         (auto-filled from project selection)

  — Reject Dialog —
  showRejectDialog: boolean (false)
  rejectCalcIdForDialog: number (null)
  rejectComments: string ("")

Types:
  calcSummaryType: {
    calc_id: number,
    calc_number: string,
    customer_name: string,
    project_number: string,
    project_name: string,
    period_label: string,
    currency_code: string,
    total_calc_revenue: number,
    total_final_billing: number,
    status: string,
    created_by: string,
    created_on: string
  }

Event Listeners:
  vbEnter → loadCalcListChain
  openNewCalcDialog → openNewCalcDialogChain
  newCalcCustomerChanged → customerChangedChain
  createCalc → createCalcChain
```
