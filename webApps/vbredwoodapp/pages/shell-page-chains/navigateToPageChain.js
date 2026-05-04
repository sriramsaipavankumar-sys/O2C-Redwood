/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class navigateToPageChain extends ActionChain {

    async run(context, { page, nav } = {}) {
      const { $page } = context;

      if (!page) {
        return;
      }

      // Close nav drawer after navigation (Redwood right-side drawer)
      const overlay = document.getElementById('ocNavOverlay');
      const drawer  = document.getElementById('ocNavDrawer');
      if (overlay) overlay.classList.remove('open');
      if (drawer)  drawer.classList.remove('open');

      context.$application.variables.activeNav = nav || page;

      await Actions.navigateToFlow(context, {
        flow: 'main',
        page: page
      });
    }
  }

  return navigateToPageChain;
});
