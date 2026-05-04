/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class deleteCustomerChain extends ActionChain {

    async run(context, { customerId } = {}) {
      const { $page } = context;

      if (!customerId) return;

      if (!window.confirm('Are you sure you want to delete this customer?')) return;

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'oc_masters/deleteCustomer',
          uriParams: { customer_id: customerId }
        });

        if (response.ok || response.status === 204) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Success',
            message: 'Customer deleted.',
            type: 'confirmation',
            displayMode: 'transient'
          });

          await Actions.callChain(context, { chain: 'fetchCustomersChain' });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Error',
            message: 'Failed to delete customer: ' + response.statusText,
            type: 'error',
            displayMode: 'transient'
          });
        }
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to delete customer.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return deleteCustomerChain;
});
