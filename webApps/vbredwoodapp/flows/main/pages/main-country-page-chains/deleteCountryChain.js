/* Copyright (c) 2025, Oracle and/or its affiliates */

define(['vb/action/actionChain', 'vb/action/actions'], (ActionChain, Actions) => {
  'use strict';

  class deleteCountryChain extends ActionChain {

    async run(context, { countryId } = {}) {
      const { $page } = context;

      if (!countryId) return;

      if (!window.confirm('Are you sure you want to delete this country?')) return;

      try {
        const response = await Actions.callRest(context, {
          endpoint: 'oc_masters/deleteCountry',
          uriParams: { country_id: countryId }
        });

        if (response.ok || response.status === 204) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Success',
            message: 'Country deleted.',
            type: 'confirmation',
            displayMode: 'transient'
          });

          await Actions.callChain(context, { chain: 'fetchCountriesChain' });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Error',
            message: 'Failed to delete country: ' + response.statusText,
            type: 'error',
            displayMode: 'transient'
          });
        }
      } catch (err) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Error',
          message: err.message || 'Failed to delete country.',
          type: 'error',
          displayMode: 'transient'
        });
      }
    }
  }

  return deleteCountryChain;
});
