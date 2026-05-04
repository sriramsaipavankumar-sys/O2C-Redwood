/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class saveEditUserChain extends ActionChain {
    async run(context) {
      const { $page } = context;

      var rec = $page.variables.editRecord;
      var userId = $page.variables.editingUserId;

      if (!userId) return;

      if (!rec.full_name) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Validation',
          message: 'Full Name is required.',
          type: 'warning',
          displayMode: 'transient'
        });
        return;
      }

      try {
        await $page.functions.updateUser(userId, {
          full_name: rec.full_name,
          role: rec.role
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Success',
          message: 'User updated successfully.',
          type: 'confirmation',
          displayMode: 'transient'
        });

        // Close dialog and reload
        $page.variables.editingUserId = null;
        var dlg = document.getElementById('editUserDialog');
        if (dlg) dlg.close();

        var users = await $page.functions.fetchUsers();
        $page.variables.allUsers = users;
        await Actions.callChain(context, { chain: 'applyFiltersChain' });
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to update user.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return saveEditUserChain;
});
