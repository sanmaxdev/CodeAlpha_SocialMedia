(function () {
  'use strict';
  const U = window.UI;
  const username = new URLSearchParams(location.search).get('u');

  function renderProfile(p) {
    const head = document.getElementById('profile-head');
    const action = p.isMe
      ? `<a class="btn btn-outline" href="/settings.html">Edit profile</a>`
      : U.followButton(p);
    head.innerHTML = `
      <div class="profile-top">
        ${U.avatarHtml(p, 84)}
        <div class="info">
          <h1>${U.esc(p.name)}</h1>
          <div class="handle">@${U.esc(p.username)}</div>
          ${p.bio ? `<p class="profile-bio">${U.linkify(U.esc(p.bio))}</p>` : ''}
          <div class="profile-stats">
            <span class="stat"><b>${p.counts.posts}</b> <span>Posts</span></span>
            <a class="stat" href="/connections.html?u=${U.esc(p.username)}&rel=followers"><b id="followers-count">${p.counts.followers}</b> <span>Followers</span></a>
            <a class="stat" href="/connections.html?u=${U.esc(p.username)}&rel=following"><b>${p.counts.following}</b> <span>Following</span></a>
          </div>
        </div>
        <div>${action}</div>
      </div>`;
  }

  async function load() {
    try {
      const { profile } = await window.api.get('/users/' + encodeURIComponent(username), true);
      document.title = `${profile.name} (@${profile.username}) - Orbit`;
      renderProfile(profile);

      const { posts } = await window.api.get('/users/' + encodeURIComponent(username) + '/posts', true);
      const list = document.getElementById('feed-list');
      if (!posts.length) {
        list.innerHTML = `<div class="state"><h3>No posts yet</h3><p>${profile.isMe ? 'Share your first post from Home.' : '@' + U.esc(profile.username) + " hasn't posted yet."}</p></div>`;
      } else {
        list.innerHTML = posts.map(U.postCard).join('');
        U.observeReveals(list);
      }
    } catch (err) {
      document.getElementById('profile-head').innerHTML =
        `<div class="state"><h3>Profile unavailable</h3><p>${U.esc(err.message)}</p><a class="btn btn-outline" href="/explore.html" style="margin-top:12px">Back to Explore</a></div>`;
    }
  }

  function init() {
    U.renderHeader('');
    if (!username) { location.href = '/explore.html'; return; }
    const main = document.querySelector('.col-main');
    U.initPostInteractions(main);
    U.initFollow(main);
    document.addEventListener('orbit:follow', (e) => {
      if (e.detail.username === username.toLowerCase()) {
        const fc = document.getElementById('followers-count');
        if (fc) fc.textContent = e.detail.profile.counts.followers;
      }
    });
    load();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
