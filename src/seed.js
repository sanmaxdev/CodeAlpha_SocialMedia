'use strict';

const bcrypt = require('bcryptjs');
const db = require('./db');

const img = (seed) => `https://picsum.photos/seed/${seed}/1000/750`;
const cover = (seed) => `https://picsum.photos/seed/${seed}/1200/400`;

const USERS = [
  { name: 'Maya Chen', username: 'maya', email: 'maya@orbit.app', bio: 'Product designer. Plant hoarder. Coffee first.', location: 'San Francisco', website: 'https://mayachen.design', cover: cover('orbit-cv-maya') },
  { name: 'Leo Martins', username: 'leo', email: 'leo@orbit.app', bio: 'Photographer chasing good light.', location: 'Lisbon', website: '', cover: cover('orbit-cv-leo') },
  { name: 'Aria Okafor', username: 'aria', email: 'aria@orbit.app', bio: 'Writing, running, ramen.', location: 'Lagos', website: '', cover: '' },
  { name: 'Sam Patel', username: 'sam', email: 'sam@orbit.app', bio: 'Building small, useful things.', location: 'Austin', website: '', cover: '' },
  { name: 'Noor Haddad', username: 'noor', email: 'noor@orbit.app', bio: 'Ceramics and slow mornings.', location: 'Amman', website: '', cover: cover('orbit-cv-noor') },
  { name: 'Demo User', username: 'demo', email: 'demo@orbit.app', bio: 'Just looking around.', location: '', website: '', cover: '' },
];

const POSTS = [
  { u: 'leo', body: 'Golden hour never misses. Shot this on a walk near the harbour.', image: img('orbit-harbour') },
  { u: 'maya', body: 'Reworked our onboarding today. Fewer steps, more clarity. Small wins.', image: '' },
  { u: 'noor', body: 'Fresh out of the kiln. This glaze came out better than I hoped.', image: img('orbit-ceramics') },
  { u: 'aria', body: 'Six miles before sunrise. The city is so quiet at that hour.', image: img('orbit-running') },
  { u: 'sam', body: 'Shipped a tiny tool that turns my notes into a weekly digest. Loving it so far.', image: '' },
  { u: 'maya', body: 'Desk setup finally feels right.', image: img('orbit-desk') },
  { u: 'leo', body: 'Black and white kind of morning.', image: img('orbit-bw') },
  { u: 'aria', body: 'New short story draft done. Letting it rest before edits.', image: '' },
  { u: 'noor', body: 'Market haul. Going to try a new pasta recipe tonight.', image: img('orbit-market') },
  { u: 'sam', body: 'Reading more, scrolling less this month. Recommendations welcome.', image: '' },
  { u: 'leo', body: 'A short clip from this morning. Sound on.', video: '/videos/sample.mp4' },
  { u: 'demo', body: 'Hello Orbit! Just set up my account. Say hi @maya @leo', image: '' },
];

function seed() {
  if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c > 0) return;

  const hash = bcrypt.hashSync('orbit1234', 10);
  const insertUser = db.prepare(
    'INSERT INTO users (name, username, email, password_hash, bio, location, website, cover) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const ids = {};
  for (const u of USERS) {
    const info = insertUser.run(u.name, u.username, u.email, hash, u.bio, u.location, u.website, u.cover);
    ids[u.username] = info.lastInsertRowid;
  }

  const insertPost = db.prepare('INSERT INTO posts (user_id, body, image, video) VALUES (?, ?, ?, ?)');
  const postIds = POSTS.map((p) => insertPost.run(ids[p.u], p.body || '', p.image || '', p.video || '').lastInsertRowid);
  const demoPost = postIds[11];

  const follow = db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)');
  const pairs = [
    ['demo', 'leo'], ['demo', 'maya'], ['demo', 'noor'],
    ['maya', 'leo'], ['maya', 'aria'], ['leo', 'maya'], ['leo', 'noor'],
    ['aria', 'sam'], ['aria', 'maya'], ['sam', 'leo'], ['noor', 'aria'], ['noor', 'maya'],
    ['noor', 'demo'], ['aria', 'demo'],
  ];
  for (const [a, b] of pairs) follow.run(ids[a], ids[b]);

  const like = db.prepare('INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)');
  Object.values(ids).forEach((uid, j) => postIds.forEach((pid, i) => { if ((i + j) % 3 === 0) like.run(pid, uid); }));
  like.run(demoPost, ids.maya);

  const comment = db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)');
  comment.run(postIds[0], ids.maya, 'This is gorgeous. What lens?');
  comment.run(postIds[0], ids.noor, 'The light is unreal.');
  comment.run(postIds[2], ids.aria, 'That glaze! Need a mug.');
  comment.run(demoPost, ids.leo, 'Welcome to Orbit!');

  // Reposts (posts that reference an original)
  const repost = db.prepare('INSERT INTO posts (user_id, repost_of) VALUES (?, ?)');
  repost.run(ids.maya, postIds[0]);
  repost.run(ids.demo, postIds[2]);

  // Notifications waiting for the demo user on first login
  const notif = db.prepare('INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES (?, ?, ?, ?)');
  notif.run(ids.demo, ids.maya, 'like', demoPost);
  notif.run(ids.demo, ids.leo, 'comment', demoPost);
  notif.run(ids.demo, ids.noor, 'follow', null);
  notif.run(ids.demo, ids.aria, 'follow', null);
  notif.run(ids.demo, ids.maya, 'mention', postIds[5]);

  // A couple of message threads for the demo user
  const msg = db.prepare('INSERT INTO messages (sender_id, recipient_id, body, read_at) VALUES (?, ?, ?, ?)');
  msg.run(ids.demo, ids.maya, 'Hey Maya, really like your design posts.', null);
  msg.run(ids.maya, ids.demo, 'Thanks so much, welcome to Orbit!', null);
  msg.run(ids.maya, ids.demo, 'Let me know if you ever want feedback on anything.', null);
  msg.run(ids.leo, ids.demo, 'Welcome aboard. Loved your first post.', null);

  console.log(`Seeded ${USERS.length} users and ${POSTS.length} posts. Demo login: demo@orbit.app / orbit1234`);
}

if (require.main === module) {
  seed();
}

module.exports = seed;
