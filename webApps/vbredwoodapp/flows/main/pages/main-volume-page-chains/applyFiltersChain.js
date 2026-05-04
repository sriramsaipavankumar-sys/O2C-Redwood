/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class applyFiltersChain extends ActionChain {

    async run(context) {
      const { $page } = context;

      var src = $page.variables.allRateCards || [];

      var cli  = $page.variables.filterClient;
      var cur  = $page.variables.filterCurrency;
      var stat = $page.variables.filterStatus;
      var cb   = $page.variables.filterCreatedBy;

      var out = src.filter(function (row) {
        if (cli  && row.client_name   !== cli)  return false;
        if (cur  && row.currency_code !== cur)  return false;
        if (stat && row.status        !== stat) return false;
        if (cb   && row.created_by    !== cb)   return false;
        return true;
      });

      $page.variables.rateCardsADP.data = out;
    }
  }

  return applyFiltersChain;
});
