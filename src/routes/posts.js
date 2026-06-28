'use strict';

const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth } = require('../auth');
const { serializePost, serializeComment } = require('../serialize');
const notify = require('../notify');

const router = express.Router();

const getPost = (id) => db.prepare('SELECT * FROM posts WHERE id = ?').get(Number(id));
const targetId = (post) => post.repost_of || post.id; // reposts always reference the original

router.get('/feed', requireAuth, (req, res) => {
  const posts = db
    .prepare(
      `SELECT * FROM posts
       WHERE user_id = @me OR user_id IN (SELECT following_id FROM follows WHERE follower_id = @me)
       ORDER BY id DESC LIMIT 100`
    )
    .all({ me: req.user.id });
  res.json({ posts: posts.map((p) => serializePost(p, req.user.id)).filter(Boolean) });
});

router.get('/explore', optionalAuth, (req, res) => {
  const me = req.user ? req.user.id : null;
  const posts = db.prepare('SELECT * FROM posts ORDER BY id DESC LIMIT 100').all();
  res.json({ posts: posts.map((p) => serializePost(p, me)).filter(Boolean) });
});

router.post('/', requireAuth, (req, res) => {
  const body = (req.body.body || '').trim();
  const video = (req.body.video || '').trim();
  let images = Array.isArray(req.body.images)
    ? req.body.images.filter((s) => typeof s === 'string' && s.trim()).slice(0, 4)
    : [];
  const legacyImage = (req.body.image || '').trim();
  if (!images.length && legacyImage) images = [legacyImage];
  if (video) images = [];

  if (!body && !images.length && !video) {
    return res.status(400).json({ error: 'Write something or add a photo or video.' });
  }
  if (body.length > 500) return res.status(400).json({ error: 'Posts are limited to 500 characters.' });

  const info = db
    .prepare('INSERT INTO posts (user_id, body, images, video) VALUES (?, ?, ?, ?)')
    .run(req.user.id, body, JSON.stringify(images), video);
  const post = getPost(info.lastInsertRowid);
  notify.mentions(body, req.user.id, post.id);
  res.status(201).json({ post: serializePost(post, req.user.id) });
});

router.get('/:id', optionalAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  res.json({ post: serializePost(post, req.user ? req.user.id : null) });
});

router.delete('/:id', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  if (post.user_id !== req.user.id) return res.status(403).json({ error: 'You can only delete your own posts.' });
  db.prepare('DELETE FROM posts WHERE id = ?').run(post.id);
  res.json({ ok: true });
});

router.post('/:id/like', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const info = db.prepare('INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)').run(post.id, req.user.id);
  if (info.changes > 0) notify.create({ userId: post.user_id, actorId: req.user.id, type: 'like', postId: post.id });
  res.json({ post: serializePost(post, req.user.id) });
});

router.delete('/:id/like', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  db.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(post.id, req.user.id);
  res.json({ post: serializePost(post, req.user.id) });
});

router.post('/:id/repost', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const tid = targetId(post);
  const original = getPost(tid);
  const exists = db.prepare('SELECT 1 FROM posts WHERE repost_of = ? AND user_id = ?').get(tid, req.user.id);
  if (!exists) {
    db.prepare('INSERT INTO posts (user_id, repost_of) VALUES (?, ?)').run(req.user.id, tid);
    notify.create({ userId: original.user_id, actorId: req.user.id, type: 'repost', postId: tid });
  }
  res.json({ post: serializePost(original, req.user.id) });
});

router.delete('/:id/repost', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const tid = targetId(post);
  db.prepare('DELETE FROM posts WHERE repost_of = ? AND user_id = ?').run(tid, req.user.id);
  res.json({ post: serializePost(getPost(tid), req.user.id) });
});

router.get('/:id/comments', optionalAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const rows = db.prepare('SELECT * FROM comments WHERE post_id = ? ORDER BY id ASC').all(post.id);
  res.json({ comments: rows.map(serializeComment) });
});

router.post('/:id/comments', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const body = (req.body.body || '').trim();
  if (!body) return res.status(400).json({ error: 'Comment cannot be empty.' });
  if (body.length > 300) return res.status(400).json({ error: 'Comments are limited to 300 characters.' });
  const info = db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)').run(post.id, req.user.id, body);
  notify.create({ userId: post.user_id, actorId: req.user.id, type: 'comment', postId: post.id });
  notify.mentions(body, req.user.id, post.id);
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ comment: serializeComment(comment) });
});

router.delete('/:id/comments/:cid', requireAuth, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  const comment = db.prepare('SELECT * FROM comments WHERE id = ? AND post_id = ?').get(Number(req.params.cid), post.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found.' });
  if (comment.user_id !== req.user.id && post.user_id !== req.user.id) {
    return res.status(403).json({ error: 'You cannot delete this comment.' });
  }
  db.prepare('DELETE FROM comments WHERE id = ?').run(comment.id);
  res.json({ ok: true });
});

module.exports = router;
