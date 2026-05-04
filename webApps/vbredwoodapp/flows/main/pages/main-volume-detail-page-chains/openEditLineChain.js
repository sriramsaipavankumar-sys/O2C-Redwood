/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class openEditLineChain extends ActionChain {

    async run(context, { lineNo } = {}) {
      const { $page } = context;

      if (!lineNo) return;

      var lines = $page.variables.linesArray || [];
      var line = null;
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].lineNo === lineNo) {
          line = lines[i];
          break;
        }
      }
      if (!line) return;

      $page.variables.editingLineNo = lineNo;
      $page.variables.currentLine = {
        lineNo: line.lineNo,
        itemId: line.itemId,
        itemName: line.itemName,
        unitId: line.unitId,
        unitName: line.unitName,
        rateType: line.rateType,
        rate: line.rate,
        fixedAmount: line.fixedAmount,
        mbgApplicable: line.mbgApplicable || 'No',
        mbgAmount: line.mbgAmount,
        deadbandApplicable: line.deadbandApplicable || 'No',
        deadbandType: line.deadbandType,
        baselineVolume: line.baselineVolume,
        upsidePct: line.upsidePct,
        downsidePct: line.downsidePct,
        arcUnitRate: line.arcUnitRate,
        rrcUnitRate: line.rrcUnitRate,
        revenueCalcFrom: line.revenueCalcFrom,
        quarterlyAdhoc: line.quarterlyAdhoc || 'No'
      };

      // Load slabs
      var slabs = line.slabs || [];
      $page.variables.currentSlabs = JSON.parse(JSON.stringify(slabs));
      $page.variables.currentSlabsADP.data = JSON.parse(JSON.stringify(slabs));

      // Load tiers (add tierKey for ADP key)
      var tiers = (line.tiers || []).map(function(t) {
        var copy = JSON.parse(JSON.stringify(t));
        copy.tierKey = copy.direction + '-' + copy.tierNo;
        return copy;
      });
      $page.variables.currentTiers = tiers;
      $page.variables.currentTiersADP.data = JSON.parse(JSON.stringify(tiers));

      document.getElementById('lineDialog').open();
    }
  }

  return openEditLineChain;
});
