'use strict';

const db = require('./db');
const stream = require('./stream');
const { serializeNotification } = require('./serialize');

const DEDUP = new Set(['like', 'follow', 'repost']);

function unreadCount(userId) {
  return db.prepare('SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read_at IS NULL').get(userId).c;
}

function create({ userId, actorId, type, postId = null }) {
  if (!userId || userId === actorId) return;
  if (DEDUP.has(type)) {
    db.prepare(
      'DELETE FROM notifications WHERE user_id = ? AND actor_id = ? AND type = ? AND IFNULL(post_id,0) = IFNULL(?,0)'
    ).run(userId, actorId, type, postId);
  }
  const info = db
    .prepare('INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES (?, ?, ?, ?)')
    .run(userId, actorId, type, postId);
  const n = db.prepare('SELECT * FROM notifications WHERE id = ?').get(info.lastInsertRowid);
  stream.send(userId, 'notification', {
    notification: serializeNotification(n),
    unread: unreadCount(userId),
  });
}

function mentions(text, actorId, postId) {
  const handles = new Set(
    (String(text || '').match(/@([a-zA-Z0-9_]{3,20})/g) || []).map((h) => h.slice(1).toLowerCase())
  );
  for (const h of handles) {
    const u = db.prepare('SELECT id FROM users WHERE username = ?').get(h);
    if (u) create({ userId: u.id, actorId, type: 'mention', postId });
  }
}

module.exports = { create, mentions, unreadCount };
