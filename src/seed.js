'use strict';

const bcrypt = require('bcryptjs');
const db = require('./db');

const img = (seed) => `https://picsum.photos/seed/${seed}/1000/750`;

const USERS = [
  { name: 'Maya Chen', username: 'maya', email: 'maya@orbit.app', bio: 'Product designer. Plant hoarder. Coffee first.' },
  { name: 'Leo Martins', username: 'leo', email: 'leo@orbit.app', bio: 'Photographer chasing good light.' },
  { name: 'Aria Okafor', username: 'aria', email: 'aria@orbit.app', bio: 'Writing, running, ramen.' },
  { name: 'Sam Patel', username: 'sam', email: 'sam@orbit.app', bio: 'Building small, useful things.' },
  { name: 'Noor Haddad', username: 'noor', email: 'noor@orbit.app', bio: 'Ceramics and slow mornings.' },
  { name: 'Demo User', username: 'demo', email: 'demo@orbit.app', bio: 'Just looking around.' },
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
  { u: 'leo', body: 'Found this little doorway on a side street. Loved the colours.', image: img('orbit-door') },
  { u: 'maya', body: 'Prototyping in the open is scary but the feedback is gold.', image: '' },
];

function seed() {
  if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c > 0) return;

  const hash = bcrypt.hashSync('orbit1234', 10);
  const insertUser = db.prepare(
    'INSERT INTO users (name, username, email, password_hash, bio) VALUES (?, ?, ?, ?, ?)'
  );
  const ids = {};
  for (const u of USERS) {
    const info = insertUser.run(u.name, u.username, u.email, hash, u.bio);
    ids[u.username] = info.lastInsertRowid;
  }

  const insertPost = db.prepare('INSERT INTO posts (user_id, body, image) VALUES (?, ?, ?)');
  const postIds = [];
  for (const p of POSTS) {
    const info = insertPost.run(ids[p.u], p.body, p.image);
    postIds.push(info.lastInsertRowid);
  }

  const follow = db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)');
  const pairs = [
    ['demo', 'leo'], ['demo', 'maya'], ['demo', 'noor'],
    ['maya', 'leo'], ['maya', 'aria'], ['leo', 'maya'], ['leo', 'noor'],
    ['aria', 'sam'], ['aria', 'maya'], ['sam', 'leo'], ['noor', 'aria'], ['noor', 'maya'],
  ];
  for (const [a, b] of pairs) follow.run(ids[a], ids[b]);

  const like = db.prepare('INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)');
  const likers = Object.values(ids);
  postIds.forEach((pid, i) => {
    likers.forEach((uid, j) => {
      if ((i + j) % 3 === 0) like.run(pid, uid);
    });
  });

  const comment = db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)');
  comment.run(postIds[0], ids.maya, 'This is gorgeous. What lens?');
  comment.run(postIds[0], ids.noor, 'The light is unreal.');
  comment.run(postIds[2], ids.aria, 'That glaze! Need a mug.');
  comment.run(postIds[3], ids.leo, 'Respect. I can barely manage a jog.');

  console.log(`Seeded ${USERS.length} users and ${POSTS.length} posts. Demo login: demo@orbit.app / orbit1234`);
}

if (require.main === module) {
  seed();
}

module.exports = seed;
