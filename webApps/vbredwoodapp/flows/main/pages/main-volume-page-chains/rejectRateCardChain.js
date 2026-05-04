/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class rejectRateCardChain extends ActionChain {

    async run(context) {
      const { $page, $application } = context;

      var rateCardId = $page.variables.rejectTargetId;
      var comments = ($page.variables.rejectComments || '').trim();

      if (!rateCardId) return;

      if (!comments) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Please provide rejection comments.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        var response = await Actions.callRest(context, {
          endpoint: 'oc_ratecard/rejectRateCard',
          uriParams: { id: rateCardId },
          body: {
            actor: $application.variables.currentEmail || $application.variables.userName,
            comments: comments
          }
        });

        if (!response.ok) {
          throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
        }

        // Close dialog
        var dlg = document.getElementById('rejectDialog');
        if (dlg) dlg.close();

        $page.variables.rejectTargetId = null;
        $page.variables.rejectComments = '';

        await Actions.fireNotificationEvent(context, {
          summary: 'Rejected',
          message: 'Rate card rejected.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        await Actions.callChain(context, { chain: 'loadRateCardsChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to reject rate card.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return rejectRateCardChain;
});
