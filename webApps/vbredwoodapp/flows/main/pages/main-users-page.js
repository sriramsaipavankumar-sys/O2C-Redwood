/* Copyright (c) 2025, Oracle and/or its affiliates */

define([], () => {
  'use strict';

  var BASE_URL = 'http://129.153.17.160:8080/ords/cleanserite';

  var PageModule = {

    fetchUsers: async function () {
      var resp = await fetch(BASE_URL + '/oc/auth/users');
      if (!resp.ok) throw new Error('Failed to load users');
      var data = await resp.json();
      return data.items || [];
    },

    inviteUser: async function (email, fullName, role) {
      var resp = await fetch(BASE_URL + '/oc/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          full_name: fullName,
          role: role || 'PM'
        })
      });
      var data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to invite user');
      return data;
    },

    updateUser: async function (userId, updates) {
      var resp = await fetch(BASE_URL + '/oc/auth/users/' + userId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      var data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to update user');
      return data;
    },

    resendInvite: async function (userId) {
      var resp = await fetch(BASE_URL + '/oc/auth/resend-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId })
      });
      var data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to resend invite');
      return data;
    }
  };

  return PageModule;
});
