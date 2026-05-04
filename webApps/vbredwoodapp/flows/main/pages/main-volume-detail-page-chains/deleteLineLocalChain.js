/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class deleteLineLocalChain extends ActionChain {

    async run(context, { lineNo } = {}) {
      const { $page } = context;

      if (!lineNo) return;

      if (!window.confirm('Delete line ' + lineNo + '?')) return;

      var lines = JSON.parse(JSON.stringify($page.variables.linesArray || []));
      lines = lines.filter(function(l) { return l.lineNo !== lineNo; });

      // Renumber remaining lines
      for (var i = 0; i < lines.length; i++) {
        lines[i].lineNo = i + 1;
      }

      $page.variables.linesArray = lines;
      $page.variables.linesADP.data = lines;

      await Actions.fireNotificationEvent(context, {
        summary: 'Success',
        message: 'Line removed.',
        type: 'confirmation',
        displayMode: 'transient'
      });
    }
  }

  return deleteLineLocalChain;
});
