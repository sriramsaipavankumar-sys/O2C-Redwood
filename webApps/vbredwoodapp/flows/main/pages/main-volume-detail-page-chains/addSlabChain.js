/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class addSlabChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var slabs = JSON.parse(JSON.stringify($page.variables.currentSlabs || []));
      var nextNo = slabs.length + 1;

      slabs.push({
        slabNo: nextNo,
        volumeFrom: 0,
        volumeTo: null,
        slabRate: 0
      });

      $page.variables.currentSlabs = slabs;
      $page.variables.currentSlabsADP.data = slabs;
    }
  }

  return addSlabChain;
});
