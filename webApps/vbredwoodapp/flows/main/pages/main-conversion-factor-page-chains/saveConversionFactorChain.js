/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveConversionFactorChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var rec = $page.variables.newCFRecord;
      if (!rec.currency_from || !rec.currency_to || !rec.multiplier_rate) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Please fill in all required fields.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var editId = $page.variables.editingCFId;

        if (editId) {
          var updateResp = await Actions.callRest(context, {
            endpoint: 'oc_masters/patchConversionFactor',
            uriParams: { conversion_id: editId },
            body: {
              currencyFrom: rec.currency_from,
              currencyTo: rec.currency_to,
              effectiveStartDate: rec.effective_start_date || null,
              multiplierRate: rec.multiplier_rate,
              divisor: rec.divisor || null,
              updatedBy: 'VBCS_USER'
            }
          });

          if (!updateResp.ok) {
            throw new Error((updateResp.body && updateResp.body.error) || 'HTTP ' + updateResp.status);
          }
        } else {
          var response = await Actions.callRest(context, {
            endpoint: 'oc_masters/createConversionFactor',
            body: {
              currencyFrom: rec.currency_from,
              currencyTo: rec.currency_to,
              effectiveStartDate: rec.effective_start_date || null,
              multiplierRate: rec.multiplier_rate,
              divisor: rec.divisor || null,
              createdBy: 'VBCS_USER'
            }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }
        }

        $page.variables.newCFRecord = {
          currency_from: '', currency_to: '',
          effective_start_date: '', multiplier_rate: null, divisor: null
        };
        $page.variables.editingCFId = null;
        document.getElementById('addCFDialog').close();

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: editId ? 'Conversion factor updated successfully.' : 'Conversion factor created.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'fetchConversionFactorsChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to save conversion factor.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveConversionFactorChain;
});
