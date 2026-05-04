/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveCustomerGroupChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var groupName = $page.variables.newGroupRecord.group_name;

      if (!groupName || !groupName.trim()) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Group Name is required.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var editId = $page.variables.editingGroupId;

        if (editId) {
          var updateResp = await Actions.callRest(context, {
            endpoint: 'oc_masters/patchCustomerGroup',
            uriParams: { group_id: editId },
            body: {
              groupName: groupName.trim(),
              updatedBy: 'VBCS_USER'
            }
          });

          if (!updateResp.ok) {
            throw new Error((updateResp.body && updateResp.body.error) || 'HTTP ' + updateResp.status);
          }
        } else {
          var response = await Actions.callRest(context, {
            endpoint: 'oc_masters/createCustomerGroup',
            body: {
              groupName: groupName.trim(),
              status: 'Active',
              createdBy: 'VBCS_USER'
            }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }
        }

        document.getElementById('addGroupDialog').close();
        $page.variables.newGroupRecord = { group_name: '' };
        $page.variables.editingGroupId = null;

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: editId ? 'Group updated successfully.' : 'Group created successfully.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'fetchCustomerGroupsChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to save group.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveCustomerGroupChain;
});
