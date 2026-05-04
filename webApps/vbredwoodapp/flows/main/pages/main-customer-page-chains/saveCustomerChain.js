/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveCustomerChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var groupId = $page.variables.newCustomerRecord.group_id;
      var customerName = $page.variables.newCustomerRecord.customer_name;

      if (!groupId || !customerName || !customerName.trim()) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Group and Customer Name are required.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var editId = $page.variables.editingCustomerId;

        if (editId) {
          var updateResp = await Actions.callRest(context, {
            endpoint: 'oc_masters/patchCustomer',
            uriParams: { customer_id: editId },
            body: {
              groupId: groupId,
              customerName: customerName.trim(),
              updatedBy: 'VBCS_USER'
            }
          });

          if (!updateResp.ok) {
            throw new Error((updateResp.body && updateResp.body.error) || 'HTTP ' + updateResp.status);
          }
        } else {
          var response = await Actions.callRest(context, {
            endpoint: 'oc_masters/createCustomer',
            body: {
              groupId: groupId,
              customerName: customerName.trim(),
              status: 'Active',
              createdBy: 'VBCS_USER'
            }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }
        }

        document.getElementById('addCustomerDialog').close();
        $page.variables.newCustomerRecord = { group_id: null, customer_name: '' };
        $page.variables.editingCustomerId = null;

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: editId ? 'Customer updated successfully.' : 'Customer created successfully.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'fetchCustomersChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to save customer.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveCustomerChain;
});
