(function () {
  'use strict';
  const U = window.UI;
  const mode = window.AUTH_MODE || 'login';
  const redirect = new URLSearchParams(location.search).get('redirect') || '/feed.html';

  function init() {
    U.renderHeader('');
    if (window.api.isLoggedIn()) { location.href = redirect; return; }
    document.getElementById('auth-form').addEventListener('submit', submit);
  }

  async function submit(e) {
    e.preventDefault();
    const alertEl = document.getElementById('auth-alert');
    alertEl.className = 'alert';
    const f = e.target;
    const btn = document.getElementById('auth-submit');

    let path, payload;
    if (mode === 'register') {
      path = '/auth/register';
      payload = {
        name: f.name.value.trim(),
        username: f.username.value.trim(),
        email: f.email.value.trim(),
        password: f.password.value,
      };
    } else {
      path = '/auth/login';
      payload = { identifier: f.identifier.value.trim(), password: f.password.value };
    }

    btn.disabled = true;
    const orig = btn.textContent;
    btn.textContent = 'Please wait...';
    try {
      const { token, user } = await window.api.post(path, payload);
      window.api.setSession(token, user);
      location.href = redirect;
    } catch (err) {
      alertEl.textContent = err.message;
      alertEl.className = 'alert error show';
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
