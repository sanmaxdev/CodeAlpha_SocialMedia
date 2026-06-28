(function () {
  'use strict';
  const U = window.UI;
  const username = new URLSearchParams(location.search).get('u');

  const PIN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';
  const LINK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/></svg>';
  const CAL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/></svg>';

  function joined(s) {
    const d = new Date(String(s).replace(' ', 'T') + 'Z');
    return isNaN(d) ? '' : 'Joined ' + d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  function renderProfile(p) {
    const head = document.getElementById('profile-head');
    head.classList.add('has-cover');
    const action = p.isMe
      ? `<a class="btn btn-outline" href="/settings.html">Edit profile</a>`
      : `<div style="display:flex;gap:8px;flex-wrap:wrap">${U.followButton(p)}<a class="btn btn-outline" href="/messages.html?u=${U.esc(p.username)}">Message</a></div>`;
    const about = [
      p.location ? `<span class="ab">${PIN} ${U.esc(p.location)}</span>` : '',
      p.website ? `<span class="ab">${LINK} <a href="${U.esc(p.website)}" target="_blank" rel="noopener">${U.esc(p.website.replace(/^https?:\/\//, ''))}</a></span>` : '',
      `<span class="ab">${CAL} ${joined(p.createdAt)}</span>`,
    ].join('');
    head.innerHTML = `
      <div class="cover" ${p.cover ? `style="background-image:url(${U.esc(p.cover)})"` : ''}></div>
      <div class="profile-top">
        ${U.avatarHtml(p, 88)}
        <div class="info">
          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start">
            <div><h1>${U.esc(p.name)}</h1><div class="handle">@${U.esc(p.username)}</div></div>
            <div>${action}</div>
          </div>
          ${p.bio ? `<p class="profile-bio">${U.linkify(U.esc(p.bio))}</p>` : ''}
          <div class="about-list">${about}</div>
          <div class="profile-stats">
            <span class="stat"><b>${p.counts.posts}</b> <span>Posts</span></span>
            <a class="stat" href="/connections.html?u=${U.esc(p.username)}&rel=followers"><b id="followers-count">${p.counts.followers}</b> <span>Followers</span></a>
            <a class="stat" href="/connections.html?u=${U.esc(p.username)}&rel=following"><b>${p.counts.following}</b> <span>Following</span></a>
          </div>
        </div>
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
