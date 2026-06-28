(function () {
  'use strict';

  const U = window.UI;
  const MAX_IMAGES = 4;
  let pendingImages = [];
  let pendingVideo = '';
  let uploading = false;

  function composerHtml(me) {
    return `
      <div class="composer">
        ${U.avatarHtml(me, 44)}
        <div class="composer-main">
          <textarea id="post-body" maxlength="500" placeholder="What's happening?"></textarea>
          <div class="composer-preview" id="post-preview" hidden></div>
          <div class="composer-foot">
            <div class="composer-tools">
              <label class="icon-btn" title="Add photos or a video" style="cursor:pointer">
                ${U.icon('image', 20)}<input type="file" id="post-file" accept="image/*,video/*" multiple hidden />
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
    const submit = document.getElementById('post-submit');

    body.addEventListener('input', () => {
      const left = 500 - body.value.length;
      count.textContent = left;
      count.classList.toggle('over', left < 0);
      body.style.height = 'auto';
      body.style.height = Math.min(body.scrollHeight, 240) + 'px';
    });

    function clearMedia() {
      pendingImages = [];
      pendingVideo = '';
      preview.hidden = true;
      preview.innerHTML = '';
    }

    function renderPreview() {
      if (!pendingImages.length && !pendingVideo) { preview.hidden = true; preview.innerHTML = ''; return; }
      preview.hidden = false;
      if (pendingVideo) {
        preview.className = 'composer-preview as-video';
        preview.innerHTML = `<video src="${pendingVideo}" controls preload="metadata"></video>
          <button class="rm js-rm-video" aria-label="Remove video">${U.icon('x', 16)}</button>`;
      } else {
        preview.className = 'composer-preview as-grid';
        preview.innerHTML = pendingImages
          .map((src, i) => `<div class="cm-thumb"><img src="${src}" alt="" /><button class="rm js-rm" data-i="${i}" aria-label="Remove photo">${U.icon('x', 14)}</button></div>`)
          .join('');
      }
    }

    async function uploadOne(file) {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + window.api.getToken() },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      return data;
    }

    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files);
      fileInput.value = '';
      if (!files.length || uploading) return;

      const video = files.find((f) => f.type.startsWith('video/'));
      const images = files.filter((f) => f.type.startsWith('image/'));
      uploading = true;
      preview.hidden = false;
      const note = document.createElement('div');
      note.className = 'cm-uploading';
      note.textContent = 'Uploading...';
      preview.appendChild(note);
      try {
        if (video) {
          const data = await uploadOne(video);
          pendingImages = [];
          pendingVideo = data.path;
        } else if (images.length) {
          pendingVideo = '';
          const room = MAX_IMAGES - pendingImages.length;
          if (room <= 0) { U.toast('Up to 4 photos per post.'); }
          const take = images.slice(0, Math.max(room, 0));
          for (const f of take) {
            const data = await uploadOne(f);
            if (data.type === 'image') pendingImages.push(data.path);
          }
          if (images.length > take.length) U.toast('Up to 4 photos per post.');
        }
      } catch (err) {
        U.toast(err.message, 'error');
      } finally {
        uploading = false;
        renderPreview();
      }
    });

    preview.addEventListener('click', (e) => {
      if (e.target.closest('.js-rm-video')) { pendingVideo = ''; renderPreview(); return; }
      const rm = e.target.closest('.js-rm');
      if (rm) { pendingImages.splice(Number(rm.dataset.i), 1); renderPreview(); }
    });

    submit.addEventListener('click', async () => {
      const text = body.value.trim();
      if (!text && !pendingImages.length && !pendingVideo) { U.toast('Write something first.'); return; }
      submit.disabled = true;
      try {
        const payload = { body: text, images: pendingImages, video: pendingVideo };
        const { post } = await window.api.post('/posts', payload, true);
        body.value = '';
        body.style.height = 'auto';
        count.textContent = '500';
        clearMedia();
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
