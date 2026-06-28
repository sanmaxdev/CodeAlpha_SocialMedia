(function () {
  'use strict';
  const U = window.UI;

  function init() {
    U.renderHeader('');
    if (!U.requireLogin()) return;
    const me = window.api.getUser();

    document.getElementById('s-name').value = me.name || '';
    document.getElementById('s-username').value = '@' + (me.username || '');
    document.getElementById('s-bio').value = me.bio || '';
    document.getElementById('s-avatar').value = me.avatar || '';
    renderPreview(me);

    document.getElementById('s-avatar').addEventListener('input', () => {
      renderPreview({ ...window.api.getUser(), avatar: document.getElementById('s-avatar').value.trim(), name: document.getElementById('s-name').value });
    });

    document.getElementById('s-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('image', file);
      try {
        const res = await fetch('/api/uploads', { method: 'POST', headers: { Authorization: 'Bearer ' + window.api.getToken() }, body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed.');
        document.getElementById('s-avatar').value = data.path;
        renderPreview({ ...window.api.getUser(), avatar: data.path });
      } catch (err) { U.toast(err.message, 'error'); }
    });

    document.getElementById('settings-form').addEventListener('submit', save);
  }

  function renderPreview(user) {
    document.getElementById('avatar-preview').innerHTML = U.avatarHtml(user, 72);
  }

  async function save(e) {
    e.preventDefault();
    const alertEl = document.getElementById('s-alert');
    alertEl.className = 'alert';
    const payload = {
      name: document.getElementById('s-name').value.trim(),
      bio: document.getElementById('s-bio').value.trim(),
      avatar: document.getElementById('s-avatar').value.trim(),
    };
    const btn = document.getElementById('s-submit');
    btn.disabled = true;
    try {
      const { user } = await window.api.put('/auth/me', payload, true);
      window.api.setUser(user);
      alertEl.textContent = 'Profile saved.';
      alertEl.className = 'alert success show';
      U.toast('Profile updated', 'success');
      U.renderHeader('');
    } catch (err) {
      alertEl.textContent = err.message;
      alertEl.className = 'alert error show';
    } finally {
      btn.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
