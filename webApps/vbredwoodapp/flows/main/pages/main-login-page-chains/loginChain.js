/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class loginChain extends ActionChain {

    async run(context) {
      const { $page, $application } = context;

      var email = ($page.variables.email || '').trim();
      var password = $page.variables.password || '';

      // Validate
      if (!email || !password) {
        $page.variables.errorMessage = 'Please enter both email and password.';
        var el = document.getElementById('loginError');
        if (el) el.classList.add('visible');
        return;
      }

      // Show loading
      $page.variables.isLoggingIn = true;
      $page.variables.errorMessage = '';
      var errEl = document.getElementById('loginError');
      if (errEl) errEl.classList.remove('visible');

      try {
        var result = await $page.functions.loginUser(email, password);

        // Store session in app variables
        $application.variables.isLoggedIn = true;
        $application.variables.sessionToken = result.token;
        $application.variables.currentUserId = result.userId;
        $application.variables.currentEmail = result.email;
        $application.variables.currentRole = result.role;
        $application.variables.userName = result.fullName;

        // Persist to localStorage for session survival across refreshes
        try {
          localStorage.setItem('oc_session_token', result.token);
          localStorage.setItem('oc_user_name', result.fullName);
          localStorage.setItem('oc_user_email', result.email);
          localStorage.setItem('oc_user_role', result.role);
          localStorage.setItem('oc_user_id', String(result.userId));
        } catch (e) {
          // localStorage not available, session won't survive refresh
        }

        // Navigate to home
        await Actions.navigateToPage(context, { page: 'main-start' });

      } catch (err) {
        $page.variables.errorMessage = err.message || 'Login failed. Please try again.';
        var el2 = document.getElementById('loginError');
        if (el2) el2.classList.add('visible');
      } finally {
        $page.variables.isLoggingIn = false;
      }
    }
  }

  return loginChain;
});
