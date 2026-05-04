/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class openEditCustomerChain extends ActionChain {

    async run(context, { customerId } = {}) {
      const { $page } = context;

      if (!customerId) return;

      var customers = $page.variables.allCustomers || [];
      var row = customers.find(function(c) { return c.customer_id === customerId; });
      if (!row) return;

      $page.variables.editingCustomerId = customerId;
      $page.variables.newCustomerRecord = {
        group_id: row.group_id,
        customer_name: row.customer_name
      };
      document.getElementById('addCustomerDialog').open();
    }
  }

  return openEditCustomerChain;
});
