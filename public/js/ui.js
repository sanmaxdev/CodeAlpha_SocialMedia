(function () {
  'use strict';

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function timeAgo(s) {
    const d = new Date(String(s).replace(' ', 'T') + 'Z');
    const sec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (isNaN(sec)) return '';
    if (sec < 45) return 'now';
    if (sec < 3600) return Math.floor(sec / 60) + 'm';
    if (sec < 86400) return Math.floor(sec / 3600) + 'h';
    if (sec < 604800) return Math.floor(sec / 86400) + 'd';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function hueFor(str) {
    let h = 0;
    for (let i = 0; i < String(str).length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return h;
  }
  function avatarHtml(user, size = 44) {
    const u = user || {};
    const initial = (u.name || u.username || '?').trim().charAt(0).toUpperCase();
    const style = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px`;
    if (u.avatar) {
      return `<span class="avatar" style="${style}"><img src="${esc(u.avatar)}" alt="${esc(u.name || u.username)}" /></span>`;
    }
    return `<span class="avatar" style="${style};background:hsl(${hueFor(u.username || initial)} 58% 50%)">${esc(initial)}</span>`;
  }

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    heart: '<path d="M20.8 5.6a5.4 5.4 0 0 0-7.7 0l-1.1 1.1-1.1-1.1a5.4 5.4 0 1 0-7.7 7.7l1.1 1.1 7.7 7.6 7.7-7.6 1.1-1.1a5.4 5.4 0 0 0 0-7.7z"/>',
    comment: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.6A7.5 7.5 0 1 1 20 11.5z"/>',
    send: '<path d="M21.5 2.5 11 13"/><path d="M21.5 2.5 15 21l-4-8-8-4z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m21 16-4.5-4.5L7 21"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 4.6 15H4.4a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.1-2.7l-.1-.1A2 2 0 1 1 8.3 5.4l.1.1A1.6 1.6 0 0 0 11 4.6V4.4a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 21.4 11h.2a2 2 0 1 1 0 4h-.2z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    repost: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5 8.6 10.5"/>',
    video: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m22 8-6 4 6 4z"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
  };
  function icon(name, size = 20, fill = 'none') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  function toast(msg, type = 'default', ms = 2500) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type !== 'default' ? type : '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .25s, transform .25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(() => el.remove(), 250);
    }, ms);
  }

  function renderHeader(active) {
    const host = document.getElementById('app-nav');
    if (!host) return;
    const me = window.api.getUser();
    const loggedIn = window.api.isLoggedIn();
    const right = loggedIn
      ? `<a class="icon-link ${active === 'notifications' ? 'active' : ''}" href="/notifications.html" title="Notifications" aria-label="Notifications">${icon('bell', 22)}<span class="nbadge" id="notif-badge" hidden></span></a>
         <a class="icon-link ${active === 'messages' ? 'active' : ''}" href="/messages.html" title="Messages" aria-label="Messages">${icon('mail', 22)}<span class="nbadge" id="msg-badge" hidden></span></a>
         <div class="acct" id="acct">
           <button class="acct-btn" id="acct-btn" aria-label="Account">${avatarHtml(me, 38)}</button>
           <div class="acct-menu">
             <a href="/profile.html?u=${esc(me.username)}">${icon('user', 18)} Profile</a>
             <a href="/messages.html">${icon('mail', 18)} Messages</a>
             <a href="/notifications.html">${icon('bell', 18)} Notifications</a>
             <a href="/settings.html">${icon('settings', 18)} Settings</a>
             <div class="sep"></div>
             <button id="logout-btn">${icon('logout', 18)} Log out</button>
           </div>
         </div>`
      : `<a class="btn btn-outline btn-sm" href="/login.html">Log in</a>
         <a class="btn btn-primary btn-sm" href="/register.html">Sign up</a>`;

    host.innerHTML = `
      <nav class="app-nav">
        <div class="nav-inner">
          <a class="brand" href="${loggedIn ? '/feed.html' : '/index.html'}">${logoMark()} Orbit</a>
          <div class="nav-links">
            <a href="/feed.html" class="${active === 'home' ? 'active' : ''}">${icon('home', 18)} <span>Home</span></a>
            <a href="/explore.html" class="${active === 'explore' ? 'active' : ''}">${icon('compass', 18)} <span>Explore</span></a>
          </div>
          <form class="nav-search" id="nav-search" role="search" autocomplete="off">
            <span class="sicon">${icon('search', 16)}</span>
            <input type="search" placeholder="Search people" aria-label="Search people" />
            <div class="nav-search-results" id="search-results"></div>
          </form>
          <div class="nav-actions">${right}</div>
        </div>
      </nav>`;

    wireSearch();
    if (loggedIn) {
      wireAccount();
      refreshBadges(active);
      initStream();
    }
  }

  function setBadge(id, count) {
    const el = document.getElementById(id);
    if (!el) return;
    if (count > 0) {
      el.textContent = count > 99 ? '99+' : count;
      el.hidden = false;
    } else {
      el.textContent = '';
      el.hidden = true;
    }
  }
  function refreshBadges(active) {
    if (active !== 'notifications') {
      window.api.get('/notifications/unread', true).then((d) => setBadge('notif-badge', d.unread)).catch(() => {});
    }
    window.api.get('/messages/unread', true).then((d) => setBadge('msg-badge', d.unread)).catch(() => {});
  }
  function notifText(n) {
    const who = n.actor ? n.actor.name : 'Someone';
    const map = {
      like: ' liked your post',
      comment: ' commented on your post',
      follow: ' started following you',
      repost: ' reposted your post',
      mention: ' mentioned you',
    };
    return who + (map[n.type] || ' interacted with you');
  }

  let eventSource = null;
  function initStream() {
    if (eventSource || !('EventSource' in window) || !window.api.isLoggedIn()) return;
    eventSource = new EventSource('/api/stream?token=' + encodeURIComponent(window.api.getToken()));
    eventSource.addEventListener('notification', (e) => {
      try {
        const d = JSON.parse(e.data);
        setBadge('notif-badge', d.unread);
        toast(notifText(d.notification));
        document.dispatchEvent(new CustomEvent('orbit:notification', { detail: d }));
      } catch (err) {}
    });
    eventSource.addEventListener('message', (e) => {
      try {
        const d = JSON.parse(e.data);
        setBadge('msg-badge', d.unread);
        document.dispatchEvent(new CustomEvent('orbit:message', { detail: d }));
      } catch (err) {}
    });
  }

  function logoMark() {
    return `<svg class="logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="5" fill="var(--accent)"/>
      <ellipse cx="16" cy="16" rx="13.5" ry="6" stroke="var(--accent)" stroke-width="2.2" transform="rotate(28 16 16)"/>
    </svg>`;
  }

  function wireAccount() {
    const acct = document.getElementById('acct');
    const btn = document.getElementById('acct-btn');
    if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); acct.classList.toggle('open'); });
    document.addEventListener('click', () => acct && acct.classList.remove('open'));
    const lo = document.getElementById('logout-btn');
    if (lo) lo.addEventListener('click', () => { window.api.clearSession(); location.href = '/index.html'; });
  }

  function wireSearch() {
    const form = document.getElementById('nav-search');
    if (!form) return;
    const input = form.querySelector('input');
    const out = document.getElementById('search-results');
    let t;
    input.addEventListener('input', () => {
      clearTimeout(t);
      const q = input.value.trim();
      if (!q) { out.classList.remove('open'); return; }
      t = setTimeout(async () => {
        try {
          const { users } = await window.api.get('/users?search=' + encodeURIComponent(q), true);
          if (!users.length) { out.innerHTML = '<div class="search-row muted">No people found</div>'; }
          else out.innerHTML = users
            .map((u) => `<a class="search-row" href="/profile.html?u=${esc(u.username)}">${avatarHtml(u, 34)}<span><div class="name">${esc(u.name)}</div><div class="handle">@${esc(u.username)}</div></span></a>`)
            .join('');
          out.classList.add('open');
        } catch (e) {}
      }, 220);
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) out.classList.remove('open'); });
  }

  function postCard(p) {
    const repostTag = p.repost
      ? `<div class="repost-tag">${icon('repost', 14)} ${esc(p.repost.by.name)} reposted</div>`
      : '';
    let media = '';
    if (p.video) {
      media = `<div class="post-media"><video src="${esc(p.video)}" controls preload="metadata" playsinline></video></div>`;
    } else if (p.images && p.images.length) {
      media = galleryHtml(p.images, p.id);
    }
    return `
      <article class="post reveal" data-id="${p.id}">
        ${repostTag}
        <div class="post-head">
          <a href="/profile.html?u=${esc(p.author.username)}">${avatarHtml(p.author, 44)}</a>
          <div class="meta">
            <a class="name" href="/profile.html?u=${esc(p.author.username)}">${esc(p.author.name)}</a>
            <div class="sub">@${esc(p.author.username)}<span class="dot">·</span>${timeAgo(p.createdAt)}</div>
          </div>
          ${p.mine ? `<button class="icon-btn post-menu js-del" title="Delete post" aria-label="Delete post">${icon('trash', 18)}</button>` : ''}
        </div>
        ${p.body ? `<p class="post-body">${linkify(esc(p.body))}</p>` : ''}
        ${media}
        <div class="post-actions">
          <button class="act like js-like ${p.likedByMe ? 'on' : ''}" aria-label="Like" title="Like">
            ${icon('heart', 18, p.likedByMe ? 'currentColor' : 'none')}
            <span class="act-count like-count">${p.likeCount || ''}</span>
          </button>
          <a class="act comment" href="/post.html?id=${p.id}" aria-label="Comment" title="Comment">
            ${icon('comment', 18)}<span class="act-count">${p.commentCount || ''}</span>
          </a>
          <button class="act repost js-repost ${p.repostedByMe ? 'on' : ''}" aria-label="Repost" title="Repost">
            ${icon('repost', 18)}<span class="act-count repost-count">${p.repostCount || ''}</span>
          </button>
          <button class="act share js-share" aria-label="Share" title="Send to someone">${icon('send', 18)}</button>
        </div>
      </article>`;
  }

  function galleryHtml(imgs, id) {
    const items = imgs
      .slice(0, 4)
      .map((src) => `<a href="/post.html?id=${id}" class="g-item"><img src="${esc(src)}" alt="" loading="lazy" /></a>`)
      .join('');
    return `<div class="post-gallery" data-count="${Math.min(imgs.length, 4)}">${items}</div>`;
  }

  function linkify(text) {
    return text
      .replace(/(https?:\/\/[^\s<]+)/g, '<a class="ext-link" href="$1" target="_blank" rel="noopener">$1</a>')
      .replace(/(^|[^/\w])@([a-zA-Z0-9_]{3,20})/g, '$1<a class="mention" href="/profile.html?u=$2">@$2</a>');
  }

  function initPostInteractions(container) {
    container.addEventListener('click', async (e) => {
      const card = e.target.closest('.post[data-id], .post-detail[data-id]');
      if (!card) return;
      const id = card.dataset.id;

      const likeBtn = e.target.closest('.js-like');
      if (likeBtn) {
        const on = likeBtn.classList.contains('on');
        const countEl = likeBtn.querySelector('.like-count');
        try {
          const { post } = on
            ? await window.api.del('/posts/' + id + '/like', true)
            : await window.api.post('/posts/' + id + '/like', null, true);
          likeBtn.classList.toggle('on', post.likedByMe);
          likeBtn.querySelector('svg').setAttribute('fill', post.likedByMe ? 'currentColor' : 'none');
          if (countEl) countEl.textContent = post.likeCount;
        } catch (err) {
          if (!window.api.isLoggedIn()) location.href = '/login.html';
          else toast(err.message, 'error');
        }
        return;
      }

      const repostBtn = e.target.closest('.js-repost');
      if (repostBtn) {
        if (!window.api.isLoggedIn()) { location.href = '/login.html'; return; }
        const on = repostBtn.classList.contains('on');
        const countEl = repostBtn.querySelector('.repost-count');
        try {
          const { post } = on
            ? await window.api.del('/posts/' + id + '/repost', true)
            : await window.api.post('/posts/' + id + '/repost', null, true);
          repostBtn.classList.toggle('on', post.repostedByMe);
          if (countEl) countEl.textContent = post.repostCount;
          toast(post.repostedByMe ? 'Reposted to your profile' : 'Repost removed');
        } catch (err) {
          toast(err.message, 'error');
        }
        return;
      }

      const shareBtn = e.target.closest('.js-share');
      if (shareBtn) {
        if (!window.api.isLoggedIn()) { location.href = '/login.html'; return; }
        openShareModal(id);
        return;
      }

      const delBtn = e.target.closest('.js-del');
      if (delBtn) {
        if (!confirm('Delete this post?')) return;
        try {
          await window.api.del('/posts/' + id, true);
          toast('Post deleted');
          card.remove();
        } catch (err) {
          toast(err.message, 'error');
        }
      }
    });
  }

  let revealObserver = null;
  function observeReveals(root) {
    const els = (root || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries, o) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    }
    els.forEach((el) => revealObserver.observe(el));
  }

  function followButton(profile) {
    if (profile.isMe) return '';
    const cls = profile.isFollowing ? 'btn-outline' : 'btn-primary';
    const label = profile.isFollowing ? 'Following' : 'Follow';
    return `<button class="btn btn-sm ${cls} js-follow" data-username="${esc(profile.username)}" data-following="${profile.isFollowing}">${label}</button>`;
  }

  function userRowHtml(u) {
    return `<div class="user-row" data-username="${esc(u.username)}">
      <a href="/profile.html?u=${esc(u.username)}">${avatarHtml(u, 42)}</a>
      <div class="meta">
        <a class="name" href="/profile.html?u=${esc(u.username)}">${esc(u.name)}</a>
        <div class="handle">@${esc(u.username)}</div>
      </div>
      ${followButton(u)}
    </div>`;
  }

  function initFollow(container) {
    container.addEventListener('click', async (e) => {
      const btn = e.target.closest('.js-follow');
      if (!btn) return;
      if (!window.api.isLoggedIn()) { location.href = '/login.html'; return; }
      const username = btn.dataset.username;
      const following = btn.dataset.following === 'true';
      btn.disabled = true;
      try {
        const { profile } = following
          ? await window.api.del('/users/' + username + '/follow', true)
          : await window.api.post('/users/' + username + '/follow', null, true);
        btn.dataset.following = profile.isFollowing;
        btn.textContent = profile.isFollowing ? 'Following' : 'Follow';
        btn.classList.toggle('btn-outline', profile.isFollowing);
        btn.classList.toggle('btn-primary', !profile.isFollowing);
        document.dispatchEvent(new CustomEvent('orbit:follow', { detail: { username, profile } }));
        const sugRow = btn.closest('#suggestions .user-row');
        if (sugRow && profile.isFollowing) {
          sugRow.classList.add('leaving');
          setTimeout(() => sugRow.remove(), 280);
        }
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  async function loadSuggestions(el) {
    if (!el || !window.api.isLoggedIn()) { if (el) el.style.display = 'none'; return; }
    try {
      const { users } = await window.api.get('/users/suggestions', true);
      if (!users.length) { el.style.display = 'none'; return; }
      el.innerHTML = `<h3>Who to follow</h3>${users.map(userRowHtml).join('')}`;
      initFollow(el);
    } catch (e) {
      el.style.display = 'none';
    }
  }

  function requireLogin() {
    if (!window.api.isLoggedIn()) {
      location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search);
      return false;
    }
    return true;
  }

  function openShareModal(postId) {
    let modal = document.getElementById('share-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'share-modal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Send post">
          <div class="modal-head">
            <h3>Send post</h3>
            <button class="icon-btn js-close" aria-label="Close">${icon('x', 18)}</button>
          </div>
          <div class="modal-search">${icon('search', 16)}<input type="text" class="js-search" placeholder="Search people" autocomplete="off" /></div>
          <div class="modal-list js-list"></div>
        </div>`;
      document.body.appendChild(modal);

      const close = () => modal.classList.remove('open');
      const list = modal.querySelector('.js-list');
      const search = modal.querySelector('.js-search');

      modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.js-close')) close(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });

      const render = (users) => {
        const people = users.filter((u) => !u.isMe);
        if (!people.length) { list.innerHTML = '<p class="modal-empty">No people found</p>'; return; }
        list.innerHTML = people
          .map((u) => `<div class="share-row" data-username="${esc(u.username)}">
            <div class="who">${avatarHtml(u, 40)}<div class="meta"><span class="name">${esc(u.name)}</span><span class="handle">@${esc(u.username)}</span></div></div>
            <button class="btn btn-sm btn-primary js-send">Send</button>
          </div>`).join('');
      };
      const load = async (q) => {
        try {
          const { users } = await window.api.get('/users' + (q ? '?search=' + encodeURIComponent(q) : ''), true);
          render(users);
        } catch (e) { list.innerHTML = '<p class="modal-empty">Could not load people</p>'; }
      };
      let t;
      search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => load(search.value.trim()), 220); });
      list.addEventListener('click', async (e) => {
        const sendBtn = e.target.closest('.js-send');
        if (!sendBtn) return;
        const row = sendBtn.closest('.share-row');
        const username = row.dataset.username;
        sendBtn.disabled = true;
        try {
          await window.api.post('/messages/' + username, { body: location.origin + '/post.html?id=' + modal.dataset.postId }, true);
          sendBtn.textContent = 'Sent';
          sendBtn.classList.replace('btn-primary', 'btn-outline');
          toast('Post sent to @' + username);
        } catch (err) {
          sendBtn.disabled = false;
          toast(err.message, 'error');
        }
      });
      modal._load = load;
    }
    modal.dataset.postId = postId;
    modal.querySelector('.js-search').value = '';
    modal.classList.add('open');
    modal._load('');
    setTimeout(() => modal.querySelector('.js-search').focus(), 60);
  }

  window.UI = {
    esc, timeAgo, avatarHtml, icon, toast, renderHeader, postCard, linkify,
    initPostInteractions, observeReveals, requireLogin,
    followButton, userRowHtml, initFollow, loadSuggestions,
    setBadge, refreshBadges,
  };
})();
