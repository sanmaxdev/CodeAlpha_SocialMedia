'use strict';

const express = require('express');
const db = require('../db');
const { requireAuth } = require('../auth');
const { serializeNotification } = require('../serialize');
const notify = require('../notify');

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50')
    .all(req.user.id);
  res.json({ notifications: rows.map(serializeNotification), unread: notify.unreadCount(req.user.id) });
});

router.get('/unread', (req, res) => {
  res.json({ unread: notify.unreadCount(req.user.id) });
});

router.post('/read', (req, res) => {
  db.prepare("UPDATE notifications SET read_at = datetime('now') WHERE user_id = ? AND read_at IS NULL").run(req.user.id);
  res.json({ ok: true, unread: 0 });
});

module.exports = router;
