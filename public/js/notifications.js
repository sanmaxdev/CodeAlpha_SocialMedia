(function () {
  'use strict';
  const U = window.UI;

  const VERB = {
    like: 'liked your post',
    comment: 'commented on your post',
    follow: 'started following you',
    repost: 'reposted your post',
    mention: 'mentioned you in a post',
  };

  function nicon(type) {
    if (type === 'like') return { html: U.icon('heart', 18, 'currentColor'), bg: 'var(--like)' };
    if (type === 'comment') return { html: U.icon('comment', 18), bg: 'var(--accent)' };
    if (type === 'follow') return { html: U.icon('user', 18), bg: 'var(--accent)' };
    if (type === 'repost') return { html: U.icon('repost', 18), bg: '#2fae72' };
    return { html: '<span style="font-weight:800">@</span>', bg: 'var(--accent)' };
  }

  function linkFor(n) {
    return n.postId ? '/post.html?id=' + n.postId : '/profile.html?u=' + encodeURIComponent(n.actor.username);
  }

  function row(n) {
    const ni = nicon(n.type);
    const snip = n.postSnippet ? `<div class="nsnip">"${U.esc(n.postSnippet)}"</div>` : '';
    return `<a class="notif ${n.read ? '' : 'unread'}" href="${linkFor(n)}">
      <span class="nicon" style="background:${ni.bg}">${ni.html}</span>
      <div class="ntext">
        <div><b>${U.esc(n.actor.name)}</b> ${VERB[n.type] || 'interacted with you'}</div>
        ${snip}
        <div class="ntime">${U.timeAgo(n.createdAt)}</div>
      </div>
    </a>`;
  }

  async function markRead() {
    try {
      await window.api.post('/notifications/read', null, true);
      U.setBadge('notif-badge', 0);
    } catch (e) {}
  }

  async function load() {
    const list = document.getElementById('notif-list');
    try {
      const { notifications } = await window.api.get('/notifications', true);
      list.innerHTML = notifications.length
        ? notifications.map(row).join('')
        : `<div class="state"><h3>No notifications yet</h3><p>When people interact with you, it'll show up here.</p></div>`;
      markRead();
    } catch (err) {
      list.innerHTML = `<div class="state"><h3>Could not load notifications</h3><p>${U.esc(err.message)}</p></div>`;
    }
  }

  function init() {
    U.renderHeader('notifications');
    if (!U.requireLogin()) return;
    document.addEventListener('orbit:notification', (e) => {
      const list = document.getElementById('notif-list');
      const empty = list.querySelector('.state');
      if (empty) list.innerHTML = '';
      list.insertAdjacentHTML('afterbegin', row(e.detail.notification));
      markRead();
    });
    load();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
