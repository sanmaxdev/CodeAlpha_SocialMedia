(function () {
  'use strict';
  const U = window.UI;

  async function loadExplore() {
    const list = document.getElementById('feed-list');
    list.innerHTML = '<div class="skel skel-post"></div><div class="skel skel-post"></div>';
    try {
      const { posts } = await window.api.get('/posts/explore', true);
      if (!posts.length) {
        list.innerHTML = `<div class="state"><h3>Nothing here yet</h3><p>Be the first to post something.</p></div>`;
        return;
      }
      list.innerHTML = posts.map(U.postCard).join('');
      U.observeReveals(list);
    } catch (err) {
      list.innerHTML = `<div class="state"><h3>Could not load posts</h3><p>${U.esc(err.message)}</p></div>`;
    }
  }

  function init() {
    U.renderHeader('explore');
    const list = document.getElementById('feed-list');
    U.initPostInteractions(list);
    loadExplore();
    U.loadSuggestions(document.getElementById('suggestions'));
  }
  document.addEventListener('DOMContentLoaded', init);
})();
