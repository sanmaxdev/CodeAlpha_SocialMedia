'use strict';

const db = require('./db');

const userRow = (id) =>
  db.prepare('SELECT name, username, avatar FROM users WHERE id = ?').get(id);

function profileFor(user, currentUserId) {
  const posts = db.prepare('SELECT COUNT(*) AS c FROM posts WHERE user_id = ? AND repost_of IS NULL').get(user.id).c;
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
    cover: user.cover,
    location: user.location,
    website: user.website,
    createdAt: user.created_at,
    counts: { posts, followers, following },
    isFollowing,
    isMe,
  };
}

function postCore(base, me) {
  const likeCount = db.prepare('SELECT COUNT(*) AS c FROM likes WHERE post_id = ?').get(base.id).c;
  const commentCount = db.prepare('SELECT COUNT(*) AS c FROM comments WHERE post_id = ?').get(base.id).c;
  const repostCount = db.prepare('SELECT COUNT(*) AS c FROM posts WHERE repost_of = ?').get(base.id).c;
  let likedByMe = false;
  let repostedByMe = false;
  if (me) {
    likedByMe = !!db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?').get(base.id, me);
    repostedByMe = !!db.prepare('SELECT 1 FROM posts WHERE repost_of = ? AND user_id = ?').get(base.id, me);
  }
  let images = [];
  try {
    images = JSON.parse(base.images || '[]');
  } catch (e) {}
  if (!images.length && base.image) images = [base.image];

  return {
    id: base.id,
    body: base.body,
    images,
    video: base.video,
    author: userRow(base.user_id),
    likeCount,
    commentCount,
    repostCount,
    likedByMe,
    repostedByMe,
    mine: !!me && me === base.user_id,
  };
}

function serializePost(p, me) {
  if (p.repost_of) {
    const base = db.prepare('SELECT * FROM posts WHERE id = ?').get(p.repost_of);
    if (!base) return null;
    const core = postCore(base, me);
    return {
      ...core,
      createdAt: p.created_at,
      repost: { by: userRow(p.user_id), mine: !!me && me === p.user_id, id: p.id },
    };
  }
  return { ...postCore(p, me), createdAt: p.created_at, repost: null };
}

function serializeComment(c) {
  return { id: c.id, body: c.body, createdAt: c.created_at, author: userRow(c.user_id), userId: c.user_id };
}

function postSnippet(postId) {
  const p = db.prepare('SELECT body, image, images, video FROM posts WHERE id = ?').get(postId);
  if (!p) return '';
  if (p.body) return p.body.length > 60 ? p.body.slice(0, 60) + '...' : p.body;
  if (p.video) return 'a video';
  let imgs = [];
  try { imgs = JSON.parse(p.images || '[]'); } catch (e) {}
  if (imgs.length || p.image) return 'a photo';
  return 'a post';
}

function serializeNotification(n) {
  return {
    id: n.id,
    type: n.type,
    actor: userRow(n.actor_id),
    postId: n.post_id || null,
    postSnippet: n.post_id ? postSnippet(n.post_id) : '',
    createdAt: n.created_at,
    read: !!n.read_at,
  };
}

function serializeMessage(m, me) {
  return {
    id: m.id,
    body: m.body,
    createdAt: m.created_at,
    mine: m.sender_id === me,
    read: !!m.read_at,
  };
}

module.exports = {
  userRow,
  profileFor,
  serializePost,
  serializeComment,
  serializeNotification,
  serializeMessage,
};
