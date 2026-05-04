/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveUnitChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var unitName    = $page.variables.newUnitRecord.unit_name;
      var description = $page.variables.newUnitRecord.description;

      if (!unitName || !unitName.trim()) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Unit Name is required.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var editId = $page.variables.editingUnitId;

        if (editId) {
          var updateResp = await Actions.callRest(context, {
            endpoint: 'oc_masters/patchCatalogueUnit',
            uriParams: { unit_id: editId },
            body: {
              unitName: unitName.trim(),
              description: description ? description.trim() : '',
              updatedBy: 'VBCS_USER'
            }
          });

          if (!updateResp.ok) {
            throw new Error((updateResp.body && updateResp.body.error) || 'HTTP ' + updateResp.status);
          }
        } else {
          var response = await Actions.callRest(context, {
            endpoint: 'oc_masters/createCatalogueUnit',
            body: {
              unitName: unitName.trim(),
              description: description ? description.trim() : '',
              status: 'Active',
              createdBy: 'VBCS_USER'
            }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }
        }

        document.getElementById('addUnitDialog').close();
        $page.variables.newUnitRecord = { unit_name: '', description: '' };
        $page.variables.editingUnitId = null;

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: editId ? 'Unit updated successfully.' : 'Unit created successfully.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'loadUnitsPageDataChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to save unit.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveUnitChain;
});
