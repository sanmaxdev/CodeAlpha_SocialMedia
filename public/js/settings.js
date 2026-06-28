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
    document.getElementById('s-location').value = me.location || '';
    document.getElementById('s-website').value = me.website || '';
    document.getElementById('s-avatar').value = me.avatar || '';
    document.getElementById('s-cover').value = me.cover || '';
    renderPreviews();

    document.getElementById('s-avatar').addEventListener('input', renderPreviews);
    document.getElementById('s-cover').addEventListener('input', renderPreviews);
    wireUpload('s-avatar-file', 's-avatar');
    wireUpload('s-cover-file', 's-cover');
    document.getElementById('settings-form').addEventListener('submit', save);
  }

  function wireUpload(fileId, targetId) {
    document.getElementById(fileId).addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/uploads', { method: 'POST', headers: { Authorization: 'Bearer ' + window.api.getToken() }, body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed.');
        document.getElementById(targetId).value = data.path;
        renderPreviews();
      } catch (err) { U.toast(err.message, 'error'); }
    });
  }

  function renderPreviews() {
    const avatar = document.getElementById('s-avatar').value.trim();
    const cover = document.getElementById('s-cover').value.trim();
    const name = document.getElementById('s-name').value;
    document.getElementById('avatar-preview').innerHTML = U.avatarHtml({ ...window.api.getUser(), avatar, name }, 72);
    const cv = document.getElementById('cover-preview');
    cv.style.backgroundImage = cover ? `url(${cover})` : '';
  }

  async function save(e) {
    e.preventDefault();
    const alertEl = document.getElementById('s-alert');
    alertEl.className = 'alert';
    const payload = {
      name: document.getElementById('s-name').value.trim(),
      bio: document.getElementById('s-bio').value.trim(),
      location: document.getElementById('s-location').value.trim(),
      website: document.getElementById('s-website').value.trim(),
      avatar: document.getElementById('s-avatar').value.trim(),
      cover: document.getElementById('s-cover').value.trim(),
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
