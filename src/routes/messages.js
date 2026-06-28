'use strict';

const express = require('express');
const db = require('../db');
const { requireAuth } = require('../auth');
const { serializeMessage, userRow, profileFor } = require('../serialize');
const stream = require('../stream');

const router = express.Router();
router.use(requireAuth);

const unreadTotal = (me) =>
  db.prepare('SELECT COUNT(*) AS c FROM messages WHERE recipient_id = ? AND read_at IS NULL').get(me).c;

router.get('/', (req, res) => {
  const me = req.user.id;
  const rows = db
    .prepare(
      `SELECT CASE WHEN sender_id = @me THEN recipient_id ELSE sender_id END AS other, MAX(id) AS lastId
       FROM messages WHERE sender_id = @me OR recipient_id = @me
       GROUP BY other ORDER BY lastId DESC`
    )
    .all({ me });

  const conversations = rows.map((r) => {
    const last = db.prepare('SELECT * FROM messages WHERE id = ?').get(r.lastId);
    const unread = db
      .prepare('SELECT COUNT(*) AS c FROM messages WHERE sender_id = ? AND recipient_id = ? AND read_at IS NULL')
      .get(r.other, me).c;
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(r.other);
    return {
      user: { name: u.name, username: u.username, avatar: u.avatar },
      last: { body: last.body, createdAt: last.created_at, mine: last.sender_id === me },
      unread,
    };
  });
  res.json({ conversations, unread: unreadTotal(me) });
});

router.get('/unread', (req, res) => {
  res.json({ unread: unreadTotal(req.user.id) });
});

router.get('/:username', (req, res) => {
  const me = req.user.id;
  const other = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!other) return res.status(404).json({ error: 'User not found.' });

  const rows = db
    .prepare(
      `SELECT * FROM messages
       WHERE (sender_id = @me AND recipient_id = @other) OR (sender_id = @other AND recipient_id = @me)
       ORDER BY id ASC LIMIT 200`
    )
    .all({ me, other: other.id });

  db.prepare('UPDATE messages SET read_at = datetime(\'now\') WHERE sender_id = ? AND recipient_id = ? AND read_at IS NULL')
    .run(other.id, me);

  res.json({
    user: profileFor(other, me),
    messages: rows.map((m) => serializeMessage(m, me)),
    unread: unreadTotal(me),
  });
});

router.post('/:username', (req, res) => {
  const me = req.user.id;
  const other = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!other) return res.status(404).json({ error: 'User not found.' });
  if (other.id === me) return res.status(400).json({ error: "You can't message yourself." });
  const body = (req.body.body || '').trim();
  if (!body) return res.status(400).json({ error: 'Message cannot be empty.' });
  if (body.length > 1000) return res.status(400).json({ error: 'Message is too long.' });

  const info = db
    .prepare('INSERT INTO messages (sender_id, recipient_id, body) VALUES (?, ?, ?)')
    .run(me, other.id, body);
  const m = db.prepare('SELECT * FROM messages WHERE id = ?').get(info.lastInsertRowid);

  stream.send(other.id, 'message', {
    message: serializeMessage(m, other.id),
    from: userRow(me),
    unread: unreadTotal(other.id),
  });

  res.status(201).json({ message: serializeMessage(m, me) });
});

module.exports = router;
