/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  var BASE_URL = 'http://129.153.17.160:8080/ords/cleanserite';

  class checkSessionChain extends ActionChain {

    async run(context) {
      const { $application } = context;

      // Already logged in (e.g. same-tab remount) — make sure we land on home,
      // not on the flow's default page (main-login).
      if ($application.variables.isLoggedIn) {
        $application.variables.activeNav = 'main-start';
        await Actions.navigateToFlow(context, { flow: 'main', page: 'main-start' });
        return;
      }

      // Check localStorage for saved session
      var token = null;
      try {
        token = localStorage.getItem('oc_session_token');
      } catch (e) {
        // localStorage not available
      }

      if (!token) {
        // No saved session — stay on login page
        return;
      }

      // Validate token against server
      try {
        var resp = await fetch(BASE_URL + '/oc/auth/session?token=' + encodeURIComponent(token));

        if (resp.ok) {
          var data = await resp.json();

          // Restore session
          $application.variables.isLoggedIn = true;
          $application.variables.sessionToken = token;
          $application.variables.currentUserId = data.userId;
          $application.variables.currentEmail = data.email;
          $application.variables.currentRole = data.role;
          $application.variables.userName = data.fullName;
          $application.variables.activeNav = 'main-start';

          // Navigate to home page (use navigateToFlow since main-start lives inside the 'main' flow)
          await Actions.navigateToFlow(context, { flow: 'main', page: 'main-start' });
        } else {
          // Token expired/invalid — clear storage
          try {
            localStorage.removeItem('oc_session_token');
            localStorage.removeItem('oc_user_name');
            localStorage.removeItem('oc_user_email');
            localStorage.removeItem('oc_user_role');
            localStorage.removeItem('oc_user_id');
          } catch (e) {}
        }
      } catch (err) {
        // Network error — try offline restore from localStorage
        try {
          var savedName = localStorage.getItem('oc_user_name');
          var savedEmail = localStorage.getItem('oc_user_email');
          var savedRole = localStorage.getItem('oc_user_role');
          var savedId = localStorage.getItem('oc_user_id');

          if (savedName && savedRole) {
            $application.variables.isLoggedIn = true;
            $application.variables.sessionToken = token;
            $application.variables.currentUserId = Number(savedId);
            $application.variables.currentEmail = savedEmail || '';
            $application.variables.currentRole = savedRole;
            $application.variables.userName = savedName;
            $application.variables.activeNav = 'main-start';

            await Actions.navigateToFlow(context, { flow: 'main', page: 'main-start' });
          }
        } catch (e2) {}
      }
    }
  }

  return checkSessionChain;
});
