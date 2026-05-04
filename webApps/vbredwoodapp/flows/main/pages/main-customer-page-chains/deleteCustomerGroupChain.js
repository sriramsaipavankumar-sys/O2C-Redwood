/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class deleteCustomerGroupChain extends ActionChain {

    async run(context, { groupId } = {}) {
      const { $page } = context;

      if (!groupId) return;

      if (!window.confirm('Are you sure you want to delete this group?')) return;

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'oc_masters/deleteCustomerGroup',
          uriParams: { group_id: groupId }
        });

        if (response.ok || response.status === 204) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Success',
            message: 'Customer group deleted.',
            type: 'confirmation',
            displayMode: 'transient'
          });

          await Actions.callChain(context, { chain: 'fetchCustomerGroupsChain' });
          await Actions.callChain(context, { chain: 'fetchCustomersChain' });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Error',
            message: 'Failed to delete group: ' + response.statusText,
            type: 'error',
            displayMode: 'transient'
          });
        }
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to delete customer group.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return deleteCustomerGroupChain;
});
