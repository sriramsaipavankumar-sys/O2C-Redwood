/* Copyright (c) 2025, Oracle and/or its affiliates. Redwood Theme - Close Nav Drawer */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class closeNavDrawerChain extends ActionChain {
    async run(context) {
      const overlay = document.getElementById('ocNavOverlay');
      const drawer  = document.getElementById('ocNavDrawer');
      if (overlay) overlay.classList.remove('open');
      if (drawer)  drawer.classList.remove('open');
    }
  }

  return closeNavDrawerChain;
});
