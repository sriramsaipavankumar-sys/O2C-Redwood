/* Copyright (c) 2025, Oracle and/or its affiliates. Redwood Theme - Open Nav Drawer */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class openNavDrawerChain extends ActionChain {
    async run(context) {
      const overlay = document.getElementById('ocNavOverlay');
      const drawer  = document.getElementById('ocNavDrawer');
      if (overlay) overlay.classList.add('open');
      if (drawer)  drawer.classList.add('open');
    }
  }

  return openNavDrawerChain;
});
