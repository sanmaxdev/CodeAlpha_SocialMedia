(function () {
  'use strict';
  const U = window.UI;
  const id = new URLSearchParams(location.search).get('id');
  let post = null;

  function commentHtml(c) {
    const me = window.api.getUser();
    const canDelete = me && (c.userId === me.id || (post && post.mine));
    return `<div class="comment" data-id="${c.id}">
      <a href="/profile.html?u=${U.esc(c.author.username)}">${U.avatarHtml(c.author, 38)}</a>
      <div class="meta">
        <a class="name" href="/profile.html?u=${U.esc(c.author.username)}">${U.esc(c.author.name)}</a>
        <span class="time">@${U.esc(c.author.username)} · ${U.timeAgo(c.createdAt)}</span>
        <div class="ctext">${U.linkify(U.esc(c.body))}</div>
        ${canDelete ? `<button class="cdel js-cdel">Delete</button>` : ''}
      </div>
    </div>`;
  }

  async function loadComments() {
    const box = document.getElementById('comments');
    try {
      const { comments } = await window.api.get('/posts/' + id + '/comments', true);
      box.innerHTML = comments.length
        ? comments.map(commentHtml).join('')
        : '<p class="muted" style="padding:16px 0">No comments yet. Start the conversation.</p>';
    } catch (e) {
      box.innerHTML = '';
    }
  }

  async function load() {
    const root = document.getElementById('post-root');
    try {
      const data = await window.api.get('/posts/' + id, true);
      post = data.post;
      document.title = `${post.author.name} on Orbit`;
      root.innerHTML = U.postCard(post);
      U.observeReveals(root);
      await loadComments();
    } catch (err) {
      root.innerHTML = `<div class="state"><h3>Post unavailable</h3><p>${U.esc(err.message)}</p><a class="btn btn-outline" href="/feed.html" style="margin-top:12px">Back home</a></div>`;
    }
  }

  function wire() {
    const main = document.querySelector('.col-main');
    main.addEventListener('click', async (e) => {
      const likeBtn = e.target.closest('.js-like');
      if (likeBtn) return; // handled by initPostInteractions
      const del = e.target.closest('.js-cdel');
      if (del) {
        const c = del.closest('.comment');
        try {
          await window.api.del('/posts/' + id + '/comments/' + c.dataset.id, true);
          c.remove();
          U.toast('Comment deleted');
        } catch (err) { U.toast(err.message, 'error'); }
      }
    });

    // Deleting the post itself should leave the page
    const root = document.getElementById('post-root');
    const obs = new MutationObserver(() => {
      if (!root.querySelector('.post')) location.href = '/feed.html';
    });
    obs.observe(root, { childList: true });

    const form = document.getElementById('comment-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.api.isLoggedIn()) { location.href = '/login.html?redirect=' + encodeURIComponent(location.pathname + location.search); return; }
        const input = form.querySelector('input');
        const body = input.value.trim();
        if (!body) return;
        input.disabled = true;
        try {
          const { comment } = await window.api.post('/posts/' + id + '/comments', { body }, true);
          const box = document.getElementById('comments');
          if (box.querySelector('.muted')) box.innerHTML = '';
          box.insertAdjacentHTML('beforeend', commentHtml(comment));
          input.value = '';
        } catch (err) { U.toast(err.message, 'error'); }
        finally { input.disabled = false; }
      });
    }
  }

  function init() {
    U.renderHeader('');
    if (!id) { location.href = '/feed.html'; return; }
    U.initPostInteractions(document.getElementById('post-root'));
    wire();
    load();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
