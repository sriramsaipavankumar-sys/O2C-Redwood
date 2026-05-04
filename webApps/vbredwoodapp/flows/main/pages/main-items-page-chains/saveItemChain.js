/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveItemChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var itemName    = $page.variables.newItemRecord.item_name;
      var description = $page.variables.newItemRecord.description;

      if (!itemName || !itemName.trim()) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Item Name is required.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var editId = $page.variables.editingItemId;

        if (editId) {
          var updateResp = await Actions.callRest(context, {
            endpoint: 'oc_masters/patchCatalogueItem',
            uriParams: { item_id: editId },
            body: {
              itemName: itemName.trim(),
              description: description ? description.trim() : '',
              updatedBy: 'VBCS_USER'
            }
          });

          if (!updateResp.ok) {
            throw new Error((updateResp.body && updateResp.body.error) || 'HTTP ' + updateResp.status);
          }
        } else {
          var response = await Actions.callRest(context, {
            endpoint: 'oc_masters/createCatalogueItem',
            body: {
              itemName: itemName.trim(),
              description: description ? description.trim() : '',
              status: 'Active',
              createdBy: 'VBCS_USER'
            }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }
        }

        document.getElementById('addItemDialog').close();
        $page.variables.newItemRecord = { item_name: '', description: '' };
        $page.variables.editingItemId = null;

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: editId ? 'Item updated successfully.' : 'Item created successfully.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'loadItemsPageDataChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to save item.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveItemChain;
});
