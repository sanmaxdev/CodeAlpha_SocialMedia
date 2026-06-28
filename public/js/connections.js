(function () {
  'use strict';
  const U = window.UI;
  const params = new URLSearchParams(location.search);
  const username = params.get('u');
  const rel = params.get('rel') === 'following' ? 'following' : 'followers';

  async function load() {
    const titleEl = document.getElementById('conn-title');
    titleEl.textContent = `@${username} · ${rel === 'following' ? 'Following' : 'Followers'}`;
    const list = document.getElementById('conn-list');
    try {
      const { users } = await window.api.get(`/users/${encodeURIComponent(username)}/${rel}`, true);
      list.innerHTML = users.length
        ? users.map(U.userRowHtml).join('')
        : `<div class="state"><h3>Nobody yet</h3><p>This list is empty for now.</p></div>`;
      U.initFollow(list);
    } catch (err) {
      list.innerHTML = `<div class="state"><h3>Could not load</h3><p>${U.esc(err.message)}</p></div>`;
    }
  }

  function init() {
    U.renderHeader('');
    if (!username) { location.href = '/explore.html'; return; }
    load();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
