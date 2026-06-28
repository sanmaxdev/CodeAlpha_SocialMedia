'use strict';

const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth } = require('../auth');
const { profileFor, serializePost } = require('../serialize');
const notify = require('../notify');

const router = express.Router();

router.get('/', optionalAuth, (req, res) => {
  const q = (req.query.search || '').trim();
  let rows;
  if (q) {
    rows = db
      .prepare(
        `SELECT * FROM users WHERE username LIKE @q OR name LIKE @q ORDER BY username LIMIT 20`
      )
      .all({ q: `%${q}%` });
  } else {
    rows = db.prepare('SELECT * FROM users ORDER BY id DESC LIMIT 20').all();
  }
  const me = req.user ? req.user.id : null;
  res.json({ users: rows.map((u) => profileFor(u, me)) });
});

router.get('/suggestions', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM users
       WHERE id != @me
         AND id NOT IN (SELECT following_id FROM follows WHERE follower_id = @me)
       ORDER BY (SELECT COUNT(*) FROM follows f WHERE f.following_id = users.id) DESC, id DESC
       LIMIT 5`
    )
    .all({ me: req.user.id });
  res.json({ users: rows.map((u) => profileFor(u, req.user.id)) });
});

router.get('/:username', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ profile: profileFor(user, req.user ? req.user.id : null) });
});

router.get('/:username/posts', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const posts = db.prepare('SELECT * FROM posts WHERE user_id = ? ORDER BY id DESC').all(user.id);
  const me = req.user ? req.user.id : null;
  res.json({ posts: posts.map((p) => serializePost(p, me)) });
});

router.get('/:username/:rel(followers|following)', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const me = req.user ? req.user.id : null;
  let rows;
  if (req.params.rel === 'followers') {
    rows = db
      .prepare('SELECT u.* FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.following_id = ? ORDER BY f.id DESC')
      .all(user.id);
  } else {
    rows = db
      .prepare('SELECT u.* FROM follows f JOIN users u ON u.id = f.following_id WHERE f.follower_id = ? ORDER BY f.id DESC')
      .all(user.id);
  }
  res.json({ users: rows.map((u) => profileFor(u, me)) });
});

router.post('/:username/follow', requireAuth, (req, res) => {
  const target = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.id === req.user.id) return res.status(400).json({ error: "You can't follow yourself." });
  const info = db
    .prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)')
    .run(req.user.id, target.id);
  if (info.changes > 0) notify.create({ userId: target.id, actorId: req.user.id, type: 'follow' });
  res.json({ profile: profileFor(target, req.user.id) });
});

router.delete('/:username/follow', requireAuth, (req, res) => {
  const target = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'User not found.' });
  db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(
    req.user.id,
    target.id
  );
  res.json({ profile: profileFor(target, req.user.id) });
});

module.exports = router;
