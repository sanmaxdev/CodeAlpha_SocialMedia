(function () {
  'use strict';

  const U = window.UI;
  let pendingImage = '';

  function composerHtml(me) {
    return `
      <div class="composer">
        ${U.avatarHtml(me, 44)}
        <div class="composer-main">
          <textarea id="post-body" maxlength="500" placeholder="What's happening?"></textarea>
          <div class="composer-preview" id="post-preview" hidden>
            <img id="post-preview-img" alt="" />
            <button class="rm" id="post-remove" aria-label="Remove image">${U.icon('x', 16)}</button>
          </div>
          <div class="composer-foot">
            <div class="composer-tools">
              <label class="icon-btn" title="Add image" style="cursor:pointer">
                ${U.icon('image', 20)}<input type="file" id="post-file" accept="image/*" hidden />
              </label>
              <span class="char-count" id="char-count">500</span>
            </div>
            <button class="btn btn-primary" id="post-submit">Post</button>
          </div>
        </div>
      </div>`;
  }

  function wireComposer() {
    const body = document.getElementById('post-body');
    const count = document.getElementById('char-count');
    const fileInput = document.getElementById('post-file');
    const preview = document.getElementById('post-preview');
    const previewImg = document.getElementById('post-preview-img');
    const submit = document.getElementById('post-submit');

    body.addEventListener('input', () => {
      const left = 500 - body.value.length;
      count.textContent = left;
      count.classList.toggle('over', left < 0);
      body.style.height = 'auto';
      body.style.height = Math.min(body.scrollHeight, 240) + 'px';
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('image', file);
      try {
        const res = await fetch('/api/uploads', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + window.api.getToken() },
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed.');
        pendingImage = data.path;
        previewImg.src = pendingImage;
        preview.hidden = false;
      } catch (err) {
        U.toast(err.message, 'error');
      }
    });

    document.getElementById('post-remove').addEventListener('click', () => {
      pendingImage = '';
      preview.hidden = true;
      fileInput.value = '';
    });

    submit.addEventListener('click', async () => {
      const text = body.value.trim();
      if (!text && !pendingImage) { U.toast('Write something first.'); return; }
      submit.disabled = true;
      try {
        const { post } = await window.api.post('/posts', { body: text, image: pendingImage }, true);
        body.value = '';
        body.style.height = 'auto';
        count.textContent = '500';
        pendingImage = '';
        preview.hidden = true;
        fileInput.value = '';
        const list = document.getElementById('feed-list');
        const empty = document.getElementById('feed-empty');
        if (empty) empty.remove();
        list.insertAdjacentHTML('afterbegin', U.postCard(post));
        U.observeReveals(list);
        U.toast('Posted', 'success');
      } catch (err) {
        U.toast(err.message, 'error');
      } finally {
        submit.disabled = false;
      }
    });
  }

  async function loadFeed() {
    const list = document.getElementById('feed-list');
    list.innerHTML = '<div class="skel skel-post"></div><div class="skel skel-post"></div>';
    try {
      const { posts } = await window.api.get('/posts/feed', true);
      if (!posts.length) {
        list.innerHTML = `<div class="state" id="feed-empty">
          <h3>Your feed is quiet</h3>
          <p>Follow some people from Explore, or write your first post above.</p>
          <a class="btn btn-primary" href="/explore.html" style="margin-top:12px">Go to Explore</a>
        </div>`;
        return;
      }
      list.innerHTML = posts.map(U.postCard).join('');
      U.observeReveals(list);
    } catch (err) {
      list.innerHTML = `<div class="state"><h3>Could not load your feed</h3><p>${U.esc(err.message)}</p></div>`;
    }
  }

  function init() {
    U.renderHeader('home');
    if (!U.requireLogin()) return;
    const me = window.api.getUser();
    document.getElementById('composer-slot').innerHTML = composerHtml(me);
    wireComposer();
    const list = document.getElementById('feed-list');
    U.initPostInteractions(list);
    loadFeed();
    U.loadSuggestions(document.getElementById('suggestions'));
  }
  document.addEventListener('DOMContentLoaded', init);
})();
