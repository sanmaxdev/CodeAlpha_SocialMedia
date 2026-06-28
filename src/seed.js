'use strict';

const bcrypt = require('bcryptjs');
const db = require('./db');

const img = (seed) => `https://picsum.photos/seed/${seed}/1000/750`;
const cover = (seed) => `https://picsum.photos/seed/${seed}/1200/400`;
const face = (n) => `https://i.pravatar.cc/300?img=${n}`;

const USERS = [
  { name: 'Maya Chen', username: 'maya', email: 'maya@orbit.app', bio: 'Product designer. Plant hoarder. Coffee first.', location: 'San Francisco', website: 'https://mayachen.design', avatar: face(5), cover: cover('orbit-cv-maya') },
  { name: 'Leo Martins', username: 'leo', email: 'leo@orbit.app', bio: 'Photographer chasing good light.', location: 'Lisbon', website: 'https://leomartins.photo', avatar: face(12), cover: cover('orbit-cv-leo') },
  { name: 'Aria Okafor', username: 'aria', email: 'aria@orbit.app', bio: 'Writing, running, ramen.', location: 'Lagos', website: '', avatar: face(9), cover: cover('orbit-cv-aria') },
  { name: 'Sam Patel', username: 'sam', email: 'sam@orbit.app', bio: 'Building small, useful things.', location: 'Austin', website: '', avatar: face(13), cover: '' },
  { name: 'Noor Haddad', username: 'noor', email: 'noor@orbit.app', bio: 'Ceramics and slow mornings.', location: 'Amman', website: '', avatar: face(16), cover: cover('orbit-cv-noor') },
  { name: 'Omar Reyes', username: 'omar', email: 'omar@orbit.app', bio: 'Street photography after dark.', location: 'Mexico City', website: '', avatar: face(33), cover: cover('orbit-cv-omar') },
  { name: 'Ines Costa', username: 'ines', email: 'ines@orbit.app', bio: 'Illustrator. Big fan of small details.', location: 'Porto', website: 'https://inescosta.art', avatar: face(45), cover: '' },
  { name: 'Kai Tanaka', username: 'kai', email: 'kai@orbit.app', bio: 'Frontend engineer. Design systems nerd.', location: 'Tokyo', website: '', avatar: face(11), cover: cover('orbit-cv-kai') },
  { name: 'Zoe Bennett', username: 'zoe', email: 'zoe@orbit.app', bio: 'Coffee, latte art, and long walks.', location: 'Melbourne', website: '', avatar: face(24), cover: '' },
  { name: 'Raj Mehta', username: 'raj', email: 'raj@orbit.app', bio: 'Engineer by day, cyclist by dawn.', location: 'Bangalore', website: '', avatar: face(52), cover: '' },
  { name: 'Lena Fischer', username: 'lena', email: 'lena@orbit.app', bio: 'Architect. Concrete, light, and lines.', location: 'Berlin', website: '', avatar: face(44), cover: cover('orbit-cv-lena') },
  { name: 'Demo User', username: 'demo', email: 'demo@orbit.app', bio: 'Just looking around.', location: '', website: '', avatar: face(68), cover: '' },
];

const POSTS = [
  { u: 'leo', body: 'Golden hour never misses. Shot this on a walk near the harbour.', image: img('orbit-harbour') },
  { u: 'maya', body: 'Reworked our onboarding today. Fewer steps, more clarity. Small wins.' },
  { u: 'noor', body: 'Fresh out of the kiln. This glaze came out better than I hoped.', image: img('orbit-ceramics') },
  { u: 'aria', body: 'Six miles before sunrise. The city is so quiet at that hour.', image: img('orbit-running') },
  { u: 'sam', body: 'Shipped a tiny tool that turns my notes into a weekly digest. Loving it so far.' },
  { u: 'maya', body: 'Moodboard for the rebrand. Leaning warm and editorial. Which direction speaks to you?', images: [img('orbit-mood1'), img('orbit-mood2'), img('orbit-mood3')] },
  { u: 'omar', body: 'Two frames from last night. The city looks different at 1am.', images: [img('orbit-street1'), img('orbit-street2')] },
  { u: 'leo', body: 'Black and white kind of morning.', image: img('orbit-bw') },
  { u: 'aria', body: 'New short story draft done. Letting it rest before edits.' },
  { u: 'kai', body: 'Spent the day untangling our design tokens. One source of truth at last.' },
  { u: 'noor', body: 'Market haul. Going to try a new pasta recipe tonight.', image: img('orbit-market') },
  { u: 'leo', body: 'A short clip from this morning. Sound on.', video: '/videos/sample.mp4' },
  { u: 'zoe', body: 'Practising rosettas before the morning rush.', image: img('orbit-latte') },
  { u: 'raj', body: 'Forty kilometres before the first meeting. Best part of the day.', image: img('orbit-cycling') },
  { u: 'ines', body: 'Finished a commission today. Four panels, one long week.', images: [img('orbit-illus1'), img('orbit-illus2'), img('orbit-illus3'), img('orbit-illus4')] },
  { u: 'lena', body: 'Site visit this morning. Concrete and light doing their thing.', images: [img('orbit-arch1'), img('orbit-arch2')] },
  { u: 'sam', body: 'Reading more, scrolling less this month. Recommendations welcome.' },
  { u: 'maya', body: 'Desk setup finally feels right.', image: img('orbit-desk') },
  { u: 'kai', body: 'Shipped dark mode across the whole app. @maya the palette you picked works perfectly.' },
  { u: 'omar', body: 'Found this alley at dusk and could not walk past it.', image: img('orbit-alley') },
  { u: 'aria', body: 'Ramen run. Worth the queue, every time.', image: img('orbit-ramen') },
  { u: 'demo', body: 'Hello Orbit! Just set up my account. Say hi @maya @leo' },
];

function seed() {
  if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c > 0) return;

  const hash = bcrypt.hashSync('orbit1234', 10);
  const insertUser = db.prepare(
    'INSERT INTO users (name, username, email, password_hash, bio, location, website, avatar, cover) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const ids = {};
  for (const u of USERS) {
    const info = insertUser.run(u.name, u.username, u.email, hash, u.bio, u.location, u.website, u.avatar || '', u.cover || '');
    ids[u.username] = info.lastInsertRowid;
  }

  const insertPost = db.prepare('INSERT INTO posts (user_id, body, images, video) VALUES (?, ?, ?, ?)');
  const postIds = POSTS.map((p) => {
    const images = p.images ? p.images : p.image ? [p.image] : [];
    return insertPost.run(ids[p.u], p.body || '', JSON.stringify(images), p.video || '').lastInsertRowid;
  });
  const demoPost = postIds[POSTS.findIndex((p) => p.u === 'demo')];
  const moodPost = postIds[5];

  const follow = db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)');
  const pairs = [
    ['demo', 'maya'], ['demo', 'leo'], ['demo', 'noor'], ['demo', 'aria'], ['demo', 'kai'], ['demo', 'omar'], ['demo', 'zoe'],
    ['maya', 'demo'], ['leo', 'demo'], ['noor', 'demo'], ['aria', 'demo'],
    ['maya', 'leo'], ['maya', 'aria'], ['maya', 'ines'], ['leo', 'maya'], ['leo', 'noor'], ['leo', 'omar'],
    ['aria', 'sam'], ['aria', 'maya'], ['aria', 'zoe'], ['sam', 'leo'], ['sam', 'kai'],
    ['noor', 'aria'], ['noor', 'maya'], ['noor', 'lena'], ['kai', 'maya'], ['kai', 'sam'], ['kai', 'raj'],
    ['omar', 'leo'], ['omar', 'lena'], ['ines', 'maya'], ['ines', 'noor'], ['zoe', 'aria'], ['zoe', 'maya'],
    ['raj', 'kai'], ['raj', 'sam'], ['lena', 'noor'], ['lena', 'omar'],
  ];
  for (const [a, b] of pairs) follow.run(ids[a], ids[b]);

  const like = db.prepare('INSERT OR IGNORE INTO likes (post_id, user_id) VALUES (?, ?)');
  Object.values(ids).forEach((uid, j) => postIds.forEach((pid, i) => { if ((i * 2 + j) % 3 === 0) like.run(pid, uid); }));
  like.run(demoPost, ids.maya);
  like.run(demoPost, ids.leo);
  like.run(moodPost, ids.kai);
  like.run(moodPost, ids.noor);

  const comment = db.prepare('INSERT INTO comments (post_id, user_id, body) VALUES (?, ?, ?)');
  comment.run(postIds[0], ids.maya, 'This is gorgeous. What lens?');
  comment.run(postIds[0], ids.noor, 'The light is unreal.');
  comment.run(postIds[2], ids.aria, 'That glaze! Need a mug.');
  comment.run(moodPost, ids.leo, 'The middle one. No contest.');
  comment.run(moodPost, ids.ines, 'Warm direction every time.');
  comment.run(postIds[6], ids.leo, 'That second frame is stunning.');
  comment.run(demoPost, ids.leo, 'Welcome to Orbit!');

  const repost = db.prepare('INSERT INTO posts (user_id, repost_of) VALUES (?, ?)');
  repost.run(ids.maya, postIds[0]);
  repost.run(ids.demo, postIds[2]);
  repost.run(ids.kai, moodPost);

  const notif = db.prepare('INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES (?, ?, ?, ?)');
  notif.run(ids.demo, ids.maya, 'like', demoPost);
  notif.run(ids.demo, ids.leo, 'like', demoPost);
  notif.run(ids.demo, ids.leo, 'comment', demoPost);
  notif.run(ids.demo, ids.noor, 'follow', null);
  notif.run(ids.demo, ids.aria, 'follow', null);
  notif.run(ids.demo, ids.kai, 'repost', demoPost);

  const msg = db.prepare('INSERT INTO messages (sender_id, recipient_id, body, read_at) VALUES (?, ?, ?, ?)');
  msg.run(ids.demo, ids.maya, 'Hey Maya, really like your design posts.', null);
  msg.run(ids.maya, ids.demo, 'Thanks so much, welcome to Orbit!', null);
  msg.run(ids.maya, ids.demo, 'Let me know if you ever want feedback on anything.', null);
  msg.run(ids.leo, ids.demo, 'Welcome aboard. Loved your first post.', null);
  msg.run(ids.kai, ids.demo, 'Saw you followed me, thanks! Working on anything fun?', null);

  console.log(`Seeded ${USERS.length} users and ${POSTS.length} posts. Demo login: demo@orbit.app / orbit1234`);
}

if (require.main === module) {
  seed();
}

module.exports = seed;
