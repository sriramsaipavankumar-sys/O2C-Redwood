/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class applyFiltersChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var src  = $page.variables.allUsers || [];
      var role = $page.variables.filterRole;
      var stat = $page.variables.filterStatus;

      var out = src.filter(function (row) {
        if (role && row.role   !== role) return false;
        if (stat && row.status !== stat) return false;
        return true;
      });

      $page.variables.usersADP.data = out;
    }
  }

  return applyFiltersChain;
});
