/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveLineToLocalChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var cl = $page.variables.currentLine;

      // ── Validation ──
      if (!cl.itemId) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'Item is required.', type: 'warning', displayMode: 'transient'
        });
        return;
      }
      if (!cl.unitId) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'Unit is required.', type: 'warning', displayMode: 'transient'
        });
        return;
      }
      if (!cl.rateType) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'Rate Type is required.', type: 'warning', displayMode: 'transient'
        });
        return;
      }

      // Line-level date validation
      if (cl.effectiveStartDate && cl.effectiveEndDate) {
        var lineStart = new Date(cl.effectiveStartDate);
        var lineEnd = new Date(cl.effectiveEndDate);
        if (lineEnd <= lineStart) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'Line End Date must be after Start Date.', type: 'warning', displayMode: 'transient'
          });
          return;
        }
      }

      // Rate type-specific validation
      if (cl.rateType === 'Flat' && (cl.rate === null || cl.rate === undefined)) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'Rate is required for Flat rate type.', type: 'warning', displayMode: 'transient'
        });
        return;
      }
      if (cl.rateType === 'Fixed Amount' && (cl.fixedAmount === null || cl.fixedAmount === undefined)) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'Fixed Amount is required.', type: 'warning', displayMode: 'transient'
        });
        return;
      }
      if ((cl.rateType === 'Slab Incremental' || cl.rateType === 'Slab Bulk') && (!$page.variables.currentSlabs || $page.variables.currentSlabs.length === 0)) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'At least one slab is required for slab rate types.', type: 'warning', displayMode: 'transient'
        });
        return;
      }

      // MBG validation (RULE-VB-T05)
      if (cl.mbgApplicable === 'Yes' && (!cl.mbgAmount || cl.mbgAmount <= 0)) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation', message: 'MBG Amount must be greater than 0.', type: 'warning', displayMode: 'transient'
        });
        return;
      }

      // Deadband validation (RULE-VB-T06)
      if (cl.deadbandApplicable === 'Yes') {
        if (!cl.deadbandType) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'Deadband Type is required.', type: 'warning', displayMode: 'transient'
          });
          return;
        }
        if (!cl.baselineVolume || cl.baselineVolume <= 0) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'Baseline Volume must be greater than 0.', type: 'warning', displayMode: 'transient'
          });
          return;
        }
        if (!cl.upsidePct || cl.upsidePct <= 0) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'Upside % must be greater than 0.', type: 'warning', displayMode: 'transient'
          });
          return;
        }
        if (!cl.downsidePct || cl.downsidePct <= 0) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'Downside % must be greater than 0.', type: 'warning', displayMode: 'transient'
          });
          return;
        }

        // Flat deadband: ARC/RRC required
        if (cl.deadbandType === 'Flat') {
          if (cl.arcUnitRate === null || cl.arcUnitRate === undefined) {
            await Actions.fireNotificationEvent(context, {
              summary: 'Validation', message: 'ARC Unit Rate is required for Flat deadband.', type: 'warning', displayMode: 'transient'
            });
            return;
          }
          if (cl.rrcUnitRate === null || cl.rrcUnitRate === undefined) {
            await Actions.fireNotificationEvent(context, {
              summary: 'Validation', message: 'RRC Unit Rate is required for Flat deadband.', type: 'warning', displayMode: 'transient'
            });
            return;
          }
        }

        // Tier/TierRange deadband: at least 1 tier required
        if ((cl.deadbandType === 'Tier Based' || cl.deadbandType === 'Tier Range Based') && (!$page.variables.currentTiers || $page.variables.currentTiers.length === 0)) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Validation', message: 'At least one ARC/RRC tier is required.', type: 'warning', displayMode: 'transient'
          });
          return;
        }
      }

      // ── Resolve names from LOV data ──
      var itemsData = $page.variables.itemsADP.data || [];
      var unitsData = $page.variables.unitsADP.data || [];
      cl.itemName = $page.functions.resolveItemName(itemsData, cl.itemId);
      cl.unitName = $page.functions.resolveUnitName(unitsData, cl.unitId);

      // ── Build line object ──
      var lineObj = JSON.parse(JSON.stringify(cl));
      lineObj.slabs = JSON.parse(JSON.stringify($page.variables.currentSlabs || []));
      lineObj.tiers = JSON.parse(JSON.stringify($page.variables.currentTiers || []));
      lineObj.slabCount = lineObj.slabs.length;
      lineObj.tierCount = lineObj.tiers.length;

      // ── Insert or Update ──
      var lines = JSON.parse(JSON.stringify($page.variables.linesArray || []));
      var editNo = $page.variables.editingLineNo;

      if (editNo) {
        for (var i = 0; i < lines.length; i++) {
          if (lines[i].lineNo === editNo) {
            lines[i] = lineObj;
            break;
          }
        }
      } else {
        lines.push(lineObj);
      }

      $page.variables.linesArray = lines;
      $page.variables.linesADP.data = lines;

      // Close dialog
      document.getElementById('lineDialog').close();
      $page.variables.editingLineNo = null;

      await Actions.fireNotificationEvent(context, {
        summary: 'Success',
        message: editNo ? 'Line updated.' : 'Line added.',
        type: 'confirmation',
        displayMode: 'transient'
      });
    }
  }

  return saveLineToLocalChain;
});
