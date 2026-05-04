/* Copyright (c) 2025, Oracle and/or its affiliates */
/* Redwood Maroon Theme — Smart Search Quick-Filter Definitions v3.1 */

/* ═══════════════════════════════════════════════════════════════════
   GLOBAL QUICK_FILTERS
   Each constant is a list of { field, value, label } objects used by
   the Smart Search strip on the corresponding page.
   The JS var names must match what each page references.
═══════════════════════════════════════════════════════════════════ */

/* ── Volume Rate Cards ────────────────────────────────────────── */
var QUICK_FILTERS_volume = [
  { field: 'status',     value: 'Draft',    label: 'Status: Draft'     },
  { field: 'status',     value: 'Pending',  label: 'Status: Pending'   },
  { field: 'status',     value: 'Approved', label: 'Status: Approved'  },
  { field: 'status',     value: 'Rejected', label: 'Status: Rejected'  },
  { field: 'currency',   value: 'USD',      label: 'Currency: USD'     },
  { field: 'currency',   value: 'EUR',      label: 'Currency: EUR'     },
  { field: 'currency',   value: 'GBP',      label: 'Currency: GBP'     },
  { field: 'created_by', value: 'me',       label: 'Created By: Me'    },
];

/* ── Volume Rate Card Detail ──────────────────────────────────── */
var QUICK_FILTERS_volumedetail = [
  { field: 'tier_type',   value: 'Volume',   label: 'Tier: Volume'    },
  { field: 'tier_type',   value: 'Slab',     label: 'Tier: Slab'      },
  { field: 'tier_type',   value: 'Flat',     label: 'Tier: Flat'      },
  { field: 'item_type',   value: 'Service',  label: 'Item: Service'   },
  { field: 'item_type',   value: 'Product',  label: 'Item: Product'   },
  { field: 'status',      value: 'Active',   label: 'Status: Active'  },
  { field: 'status',      value: 'Inactive', label: 'Status: Inactive' },
];

/* ── Volume Version History ───────────────────────────────────── */
var QUICK_FILTERS_volhistory = [
  { field: 'version_status', value: 'Current',   label: 'Version: Current'   },
  { field: 'version_status', value: 'Superseded', label: 'Version: Superseded' },
  { field: 'version_status', value: 'Draft',      label: 'Version: Draft'      },
  { field: 'changed_by',     value: 'me',         label: 'Changed By: Me'      },
  { field: 'change_type',    value: 'Major',       label: 'Change: Major'       },
  { field: 'change_type',    value: 'Minor',       label: 'Change: Minor'       },
];

/* ── Volume Version View ──────────────────────────────────────── */
var QUICK_FILTERS_volversionview = [
  { field: 'item_type', value: 'Service',  label: 'Type: Service'   },
  { field: 'item_type', value: 'Product',  label: 'Type: Product'   },
  { field: 'tier_type', value: 'Volume',   label: 'Tier: Volume'    },
  { field: 'tier_type', value: 'Slab',     label: 'Tier: Slab'      },
  { field: 'tier_type', value: 'Flat',     label: 'Tier: Flat'      },
];

/* ── Revenue Calculations ─────────────────────────────────────── */
var QUICK_FILTERS_revcalc = [
  { field: 'status',    value: 'Draft',      label: 'Status: Draft'      },
  { field: 'status',    value: 'Pending',    label: 'Status: Pending'    },
  { field: 'status',    value: 'Approved',   label: 'Status: Approved'   },
  { field: 'status',    value: 'Rejected',   label: 'Status: Rejected'   },
  { field: 'currency',  value: 'USD',        label: 'Currency: USD'      },
  { field: 'currency',  value: 'EUR',        label: 'Currency: EUR'      },
  { field: 'period',    value: 'thisMonth',  label: 'Period: This Month' },
  { field: 'period',    value: 'lastMonth',  label: 'Period: Last Month' },
  { field: 'period',    value: 'thisYear',   label: 'Period: This Year'  },
];

/* ── Revenue Calc Detail ──────────────────────────────────────── */
var QUICK_FILTERS_revcalcdetail = [
  { field: 'line_status',  value: 'Calculated', label: 'Line: Calculated'  },
  { field: 'line_status',  value: 'Override',   label: 'Line: Override'    },
  { field: 'line_status',  value: 'Error',      label: 'Line: Error'       },
  { field: 'item_type',    value: 'Service',    label: 'Item: Service'     },
  { field: 'item_type',    value: 'Product',    label: 'Item: Product'     },
  { field: 'billing_type', value: 'Volume',     label: 'Billing: Volume'   },
  { field: 'billing_type', value: 'Fixed',      label: 'Billing: Fixed'    },
];

/* ── Customers ────────────────────────────────────────────────── */
var QUICK_FILTERS_customer = [
  { field: 'status',  value: 'Active',   label: 'Status: Active'    },
  { field: 'status',  value: 'Inactive', label: 'Status: Inactive'  },
  { field: 'group',   value: 'Tier1',    label: 'Group: Tier 1'     },
  { field: 'group',   value: 'Tier2',    label: 'Group: Tier 2'     },
  { field: 'group',   value: 'SMB',      label: 'Group: SMB'        },
  { field: 'group',   value: 'Enterprise', label: 'Group: Enterprise' },
  { field: 'region',  value: 'APAC',     label: 'Region: APAC'      },
  { field: 'region',  value: 'EMEA',     label: 'Region: EMEA'      },
  { field: 'region',  value: 'AMER',     label: 'Region: AMER'      },
];

/* ── Catalogue Items ──────────────────────────────────────────── */
var QUICK_FILTERS_items = [
  { field: 'status',    value: 'Active',   label: 'Status: Active'   },
  { field: 'status',    value: 'Inactive', label: 'Status: Inactive' },
  { field: 'in_use',    value: 'true',     label: 'In Use: Yes'      },
  { field: 'in_use',    value: 'false',    label: 'In Use: No'       },
  { field: 'item_type', value: 'Service',  label: 'Type: Service'    },
  { field: 'item_type', value: 'Product',  label: 'Type: Product'    },
  { field: 'item_type', value: 'Usage',    label: 'Type: Usage'      },
];

/* ── Units of Measure ─────────────────────────────────────────── */
var QUICK_FILTERS_units = [
  { field: 'status',        value: 'Active',   label: 'Status: Active'      },
  { field: 'status',        value: 'Inactive', label: 'Status: Inactive'    },
  { field: 'unit_category', value: 'Weight',   label: 'Category: Weight'    },
  { field: 'unit_category', value: 'Volume',   label: 'Category: Volume'    },
  { field: 'unit_category', value: 'Time',     label: 'Category: Time'      },
  { field: 'unit_category', value: 'Count',    label: 'Category: Count'     },
  { field: 'unit_category', value: 'Distance', label: 'Category: Distance'  },
  { field: 'in_use',        value: 'true',     label: 'In Use: Yes'         },
];

/* ── Conversion Factors ───────────────────────────────────────── */
var QUICK_FILTERS_convfactor = [
  { field: 'status',       value: 'Active',   label: 'Status: Active'      },
  { field: 'status',       value: 'Inactive', label: 'Status: Inactive'    },
  { field: 'from_unit',    value: 'KG',       label: 'From: KG'            },
  { field: 'from_unit',    value: 'LB',       label: 'From: LB'            },
  { field: 'from_unit',    value: 'MT',       label: 'From: MT'            },
  { field: 'direction',    value: 'Bilateral',label: 'Direction: Bilateral' },
  { field: 'direction',    value: 'Unilateral',label:'Direction: Unilateral'},
];

/* ── Countries ────────────────────────────────────────────────── */
var QUICK_FILTERS_country = [
  { field: 'status',    value: 'Active',   label: 'Status: Active'    },
  { field: 'status',    value: 'Inactive', label: 'Status: Inactive'  },
  { field: 'continent', value: 'Asia',     label: 'Continent: Asia'   },
  { field: 'continent', value: 'Europe',   label: 'Continent: Europe' },
  { field: 'continent', value: 'Africa',   label: 'Continent: Africa' },
  { field: 'continent', value: 'Americas', label: 'Continent: Americas' },
  { field: 'continent', value: 'Oceania',  label: 'Continent: Oceania' },
];

/* ── Currencies ───────────────────────────────────────────────── */
var QUICK_FILTERS_currency = [
  { field: 'status',   value: 'Active',   label: 'Status: Active'    },
  { field: 'status',   value: 'Inactive', label: 'Status: Inactive'  },
  { field: 'country',  value: 'US',       label: 'Country: USA'      },
  { field: 'country',  value: 'EU',       label: 'Country: EU'       },
  { field: 'country',  value: 'GB',       label: 'Country: UK'       },
  { field: 'country',  value: 'IN',       label: 'Country: India'    },
  { field: 'country',  value: 'AU',       label: 'Country: Australia' },
  { field: 'iso_code', value: 'USD',      label: 'ISO: USD'          },
  { field: 'iso_code', value: 'EUR',      label: 'ISO: EUR'          },
];

/* ── Users ────────────────────────────────────────────────────── */
var QUICK_FILTERS_users = [
  { field: 'status', value: 'Active',   label: 'Status: Active'    },
  { field: 'status', value: 'Inactive', label: 'Status: Inactive'  },
  { field: 'status', value: 'Pending',  label: 'Status: Pending'   },
  { field: 'role',   value: 'Admin',    label: 'Role: Admin'       },
  { field: 'role',   value: 'Manager',  label: 'Role: Manager'     },
  { field: 'role',   value: 'Viewer',   label: 'Role: Viewer'      },
  { field: 'role',   value: 'Approver', label: 'Role: Approver'    },
];

/* ─────────────────────────────────────────────────────────────── */

define(['oj-sp/spectra-shell/config/config'], function() {
  'use strict';

  class AppModule {
  }

  return AppModule;
});
