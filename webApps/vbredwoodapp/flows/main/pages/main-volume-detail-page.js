/* Copyright (c) 2025, Oracle and/or its affiliates */

define([], () => {
  'use strict';

  class MainVolumeDetailPage {

    buildPayload(headerRecord, linesArray, currentUser) {
      var payload = {
        clientId: headerRecord.clientId,
        clientName: headerRecord.clientName,
        opportunityName: headerRecord.opportunityName,
        opportunityId: headerRecord.opportunityId || '',
        currencyCode: headerRecord.currencyCode,
        contractNumber: headerRecord.contractNumber || '',
        effectiveStartDate: headerRecord.effectiveStartDate || null,
        effectiveEndDate: headerRecord.effectiveEndDate || null,
        createdBy: currentUser,
        lines: []
      };

      for (var i = 0; i < linesArray.length; i++) {
        var line = linesArray[i];
        var linePayload = {
          lineNo: line.lineNo,
          itemId: line.itemId,
          itemName: line.itemName,
          unitId: line.unitId,
          unitName: line.unitName,
          rateType: line.rateType,
          rate: line.rate || null,
          fixedAmount: line.fixedAmount || null,
          mbgApplicable: line.mbgApplicable || 'No',
          mbgAmount: line.mbgAmount || null,
          deadbandApplicable: line.deadbandApplicable || 'No',
          deadbandType: line.deadbandType || null,
          baselineVolume: line.baselineVolume || null,
          upsidePct: line.upsidePct || null,
          downsidePct: line.downsidePct || null,
          arcUnitRate: line.arcUnitRate || null,
          rrcUnitRate: line.rrcUnitRate || null,
          revenueCalcFrom: line.revenueCalcFrom || null,
          quarterlyAdhoc: line.quarterlyAdhoc || 'No',
          effectiveStartDate: line.effectiveStartDate || null,
          effectiveEndDate: line.effectiveEndDate || null
        };

        // Attach slabs
        if (line.slabs && line.slabs.length > 0) {
          linePayload.slabs = line.slabs.map(function(s) {
            return {
              slabNo: s.slabNo,
              volumeFrom: s.volumeFrom,
              volumeTo: s.volumeTo || null,
              slabRate: s.slabRate
            };
          });
        }

        // Attach tiers
        if (line.tiers && line.tiers.length > 0) {
          linePayload.tiers = line.tiers.map(function(t) {
            return {
              direction: t.direction,
              tierNo: t.tierNo,
              tierLabel: t.tierLabel,
              unitRateChangePct: t.unitRateChangePct || 0,
              tierUnitRate: t.tierUnitRate || null,
              tierAmount: t.tierAmount || null,
              volumeFrom: t.volumeFrom || null,
              volumeTo: t.volumeTo || null
            };
          });
        }

        payload.lines.push(linePayload);
      }

      return payload;
    }

    resolveItemName(itemsData, itemId) {
      for (var i = 0; i < itemsData.length; i++) {
        if (itemsData[i].item_id === itemId) return itemsData[i].item_name;
      }
      return '';
    }

    resolveUnitName(unitsData, unitId) {
      for (var i = 0; i < unitsData.length; i++) {
        if (unitsData[i].unit_id === unitId) return unitsData[i].unit_name;
      }
      return '';
    }

    resolveCustomerName(customersData, customerId) {
      for (var i = 0; i < customersData.length; i++) {
        if (customersData[i].customer_id === customerId) return customersData[i].customer_name;
      }
      return '';
    }
  }

  return MainVolumeDetailPage;
});
