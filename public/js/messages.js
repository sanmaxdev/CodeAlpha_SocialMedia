(function () {
  'use strict';
  const U = window.UI;
  let openUser = null;

  function fmt(s) { return U.timeAgo(s); }

  async function loadConversations() {
    const list = document.getElementById('convo-list');
    try {
      const { conversations } = await window.api.get('/messages', true);
      if (!conversations.length) {
        list.innerHTML = '<div style="padding:16px;color:var(--muted);font-size:.9rem">No conversations yet.</div>';
        return;
      }
      list.innerHTML = conversations
        .map(
          (c) => `<div class="convo ${c.user.username === openUser ? 'active' : ''}" data-username="${U.esc(c.user.username)}">
            ${U.avatarHtml(c.user, 46)}
            <div class="meta">
              <div class="nm">${U.esc(c.user.name)} <span class="t">${fmt(c.last.createdAt)}</span></div>
              <div class="last">${c.last.mine ? 'You: ' : ''}${U.esc(c.last.body)}</div>
            </div>
            ${c.unread ? '<span class="unread-dot"></span>' : ''}
          </div>`
        )
        .join('');
    } catch (e) {
      list.innerHTML = `<div style="padding:16px">${U.esc(e.message)}</div>`;
    }
  }

  function bubble(m) {
    return `<div class="bubble ${m.mine ? 'me' : 'them'}">${U.linkify(U.esc(m.body))}</div>`;
  }

  async function openThread(username) {
    openUser = username.toLowerCase();
    document.getElementById('messages-layout').classList.add('show-thread');
    const thread = document.getElementById('thread');
    thread.innerHTML = '<div class="thread-empty">Loading...</div>';
    try {
      const { user, messages } = await window.api.get('/messages/' + encodeURIComponent(openUser), true);
      thread.innerHTML = `
        <div class="thread-head">
          <button class="icon-btn back" id="thread-back" aria-label="Back">${U.icon('compass', 20)}</button>
          <a href="/profile.html?u=${U.esc(user.username)}">${U.avatarHtml(user, 36)}</a>
          <div><div class="nm">${U.esc(user.name)}</div><div class="last" style="color:var(--faint);font-size:.8rem">@${U.esc(user.username)}</div></div>
        </div>
        <div class="thread-body" id="thread-body">${messages.map(bubble).join('')}</div>
        <form class="thread-form" id="thread-form">
          <input type="text" maxlength="1000" placeholder="Message @${U.esc(user.username)}" aria-label="Message" autocomplete="off" />
          <button class="btn btn-primary" type="submit">Send</button>
        </form>`;
      scrollBottom();
      document.querySelector('#thread-form input').focus();
      U.setBadge('msg-badge', (await window.api.get('/messages/unread', true)).unread);
      loadConversations();

      document.getElementById('thread-back').addEventListener('click', () => {
        document.getElementById('messages-layout').classList.remove('show-thread');
        openUser = null;
        loadConversations();
      });
      document.getElementById('thread-form').addEventListener('submit', send);
      history.replaceState({}, '', '/messages.html?u=' + encodeURIComponent(openUser));
    } catch (err) {
      thread.innerHTML = `<div class="thread-empty">${U.esc(err.message)}</div>`;
    }
  }

  function scrollBottom() {
    const b = document.getElementById('thread-body');
    if (b) b.scrollTop = b.scrollHeight;
  }

  async function send(e) {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const body = input.value.trim();
    if (!body) return;
    input.value = '';
    try {
      const { message } = await window.api.post('/messages/' + encodeURIComponent(openUser), { body }, true);
      document.getElementById('thread-body').insertAdjacentHTML('beforeend', bubble(message));
      scrollBottom();
      loadConversations();
    } catch (err) {
      U.toast(err.message, 'error');
    }
  }

  function init() {
    U.renderHeader('messages');
    if (!U.requireLogin()) return;
    document.getElementById('convo-list').addEventListener('click', (e) => {
      const row = e.target.closest('.convo');
      if (row) openThread(row.dataset.username);
    });
    document.addEventListener('orbit:message', (e) => {
      loadConversations();
      if (e.detail.from && e.detail.from.username === openUser) {
        document.getElementById('thread-body').insertAdjacentHTML('beforeend', bubble(e.detail.message));
        scrollBottom();
        window.api.get('/messages/' + encodeURIComponent(openUser), true).then((d) => U.setBadge('msg-badge', d.unread)).catch(() => {});
      }
    });
    loadConversations();
    const u = new URLSearchParams(location.search).get('u');
    if (u) openThread(u);
  }
  document.addEventListener('DOMContentLoaded', init);
})();
