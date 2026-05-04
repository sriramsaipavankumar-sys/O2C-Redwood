/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class toggleCustomerStatusChain extends ActionChain {

    async run(context, { customerId, currentStatus } = {}) {
      const { $page } = context;

      if (!customerId) return;

      var newStatus = (currentStatus === 'Active') ? 'Inactive' : 'Active';

      try {
        var response = await Actions.callRest(context, {
          endpoint: 'oc_masters/patchCustomer',
          uriParams: { customer_id: customerId },
          body: { status: newStatus }
        });

        if (!response.ok) {
          throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
        }

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: 'Customer status changed to ' + newStatus + '.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'fetchCustomersChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to toggle customer status.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return toggleCustomerStatusChain;
});
