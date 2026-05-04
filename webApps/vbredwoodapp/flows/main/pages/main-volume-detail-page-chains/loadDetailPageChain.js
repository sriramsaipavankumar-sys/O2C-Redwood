/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class loadDetailPageChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      $page.variables.isFetching = true;

      try {
        // Fetch all lookups in parallel
        await Actions.callChain(context, { chain: 'fetchLookupsChain' });

        // If editing an existing rate card, load it
        var rcId = $page.variables.rateCardId;
        if (rcId) {
          $page.variables.isEditMode = true;

          var response = await Actions.callRest(context, {
            endpoint: 'oc_ratecard/getRateCardById',
            uriParams: { id: rcId }
          });

          if (!response.ok) {
            throw new Error((response.body && response.body.error) || 'HTTP ' + response.status);
          }

          var rc = response.body;

          // Populate header
          $page.variables.headerRecord = {
            clientId: rc.clientId,
            clientName: rc.clientName,
            opportunityName: rc.opportunityName || '',
            opportunityId: rc.opportunityId || '',
            currencyCode: rc.currencyCode,
            contractNumber: rc.contractNumber || '',
            status: rc.status,
            rateCardNumber: rc.rateCardNumber,
            versionNo: rc.versionNo,
            effectiveStartDate: rc.effectiveStartDate || null,
            effectiveEndDate: rc.effectiveEndDate || null
          };

          // Populate lines with slab/tier counts
          var lines = rc.lines || [];
          var displayLines = [];
          for (var i = 0; i < lines.length; i++) {
            var ln = lines[i];
            displayLines.push({
              lineNo: ln.lineNo,
              itemId: ln.itemId,
              itemName: ln.itemName,
              unitId: ln.unitId,
              unitName: ln.unitName,
              rateType: ln.rateType,
              rate: ln.rate,
              fixedAmount: ln.fixedAmount,
              mbgApplicable: ln.mbgApplicable || 'No',
              mbgAmount: ln.mbgAmount,
              deadbandApplicable: ln.deadbandApplicable || 'No',
              deadbandType: ln.deadbandType,
              baselineVolume: ln.baselineVolume,
              upsidePct: ln.upsidePct,
              downsidePct: ln.downsidePct,
              arcUnitRate: ln.arcUnitRate,
              rrcUnitRate: ln.rrcUnitRate,
              revenueCalcFrom: ln.revenueCalcFrom,
              quarterlyAdhoc: ln.quarterlyAdhoc || 'No',
              slabCount: (ln.slabs || []).length,
              tierCount: (ln.tiers || []).length,
              slabs: ln.slabs || [],
              tiers: (ln.tiers || []).map(function(t) {
                t.tierKey = t.direction + '-' + t.tierNo;
                return t;
              })
            });
          }

          $page.variables.linesArray = displayLines;
          $page.variables.linesADP.data = displayLines;

          // Fetch approval history
          try {
            var approvalsResp = await Actions.callRest(context, {
              endpoint: 'oc_ratecard/getRateCardApprovals',
              queryParams: { q: JSON.stringify({ rate_card_id: rcId }) }
            });
            if (approvalsResp.ok && approvalsResp.body && approvalsResp.body.items) {
              $page.variables.approvalsADP.data = approvalsResp.body.items;
            }
          } catch (appErr) {
            // Non-fatal: approval history is informational
            console.warn('Could not load approval history:', appErr.message);
          }

        }
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to load rate card data.',
          type: 'error',
          displayMode: 'transient'
        });
      } finally {
        $page.variables.isFetching = false;
      }
    }
  }

  return loadDetailPageChain;
});
