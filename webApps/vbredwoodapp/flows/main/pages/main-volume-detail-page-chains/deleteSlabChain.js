/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class deleteSlabChain extends ActionChain {

    async run(context, { slabNo } = {}) {
      const { $page } = context;

      if (!slabNo) return;

      var slabs = JSON.parse(JSON.stringify($page.variables.currentSlabs || []));
      slabs = slabs.filter(function(s) { return s.slabNo !== slabNo; });

      // Renumber
      for (var i = 0; i < slabs.length; i++) {
        slabs[i].slabNo = i + 1;
      }

      $page.variables.currentSlabs = slabs;
      $page.variables.currentSlabsADP.data = slabs;
    }
  }

  return deleteSlabChain;
});
