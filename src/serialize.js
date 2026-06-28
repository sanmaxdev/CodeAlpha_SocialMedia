'use strict';

const db = require('./db');

function profileFor(user, currentUserId) {
  const posts = db.prepare('SELECT COUNT(*) AS c FROM posts WHERE user_id = ?').get(user.id).c;
  const followers = db.prepare('SELECT COUNT(*) AS c FROM follows WHERE following_id = ?').get(user.id).c;
  const following = db.prepare('SELECT COUNT(*) AS c FROM follows WHERE follower_id = ?').get(user.id).c;

  let isFollowing = false;
  const isMe = !!currentUserId && currentUserId === user.id;
  if (currentUserId && !isMe) {
    isFollowing = !!db
      .prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?')
      .get(currentUserId, user.id);
  }
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    bio: user.bio,
    avatar: user.avatar,
    createdAt: user.created_at,
    counts: { posts, followers, following },
    isFollowing,
    isMe,
  };
}

function serializePost(p, currentUserId) {
  const author = db
    .prepare('SELECT name, username, avatar FROM users WHERE id = ?')
    .get(p.user_id);
  const likeCount = db.prepare('SELECT COUNT(*) AS c FROM likes WHERE post_id = ?').get(p.id).c;
  const commentCount = db
    .prepare('SELECT COUNT(*) AS c FROM comments WHERE post_id = ?')
    .get(p.id).c;
  let likedByMe = false;
  if (currentUserId) {
    likedByMe = !!db
      .prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?')
      .get(p.id, currentUserId);
  }
  return {
    id: p.id,
    body: p.body,
    image: p.image,
    createdAt: p.created_at,
    author,
    likeCount,
    commentCount,
    likedByMe,
    mine: !!currentUserId && currentUserId === p.user_id,
  };
}

function serializeComment(c) {
  const author = db
    .prepare('SELECT name, username, avatar FROM users WHERE id = ?')
    .get(c.user_id);
  return { id: c.id, body: c.body, createdAt: c.created_at, author, userId: c.user_id };
}

module.exports = { profileFor, serializePost, serializeComment };
