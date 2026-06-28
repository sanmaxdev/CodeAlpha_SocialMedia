# CodeAlpha_SocialMedia

**Orbit** is a mini social platform built for the **CodeAlpha Full Stack Development Internship – Task 2**.

Create a profile, post moments with photos, follow people, and like and comment on what they share.

**Stack:** Vanilla HTML/CSS/JS frontend · Node.js + Express REST API · SQLite database · JWT authentication.

---

## Features

- **User profiles** with avatar, bio, post count, and follower / following counts
- **Posts** — text and optional image upload, shown in a feed
- **Following feed** (people you follow + yourself) and a public **Explore** feed
- **Like / unlike** posts and **comment** on them
- **Follow / unfollow** people, with "Who to follow" suggestions and people search
- **Edit profile** (name, bio, avatar)
- **Premium landing page** for logged-out visitors (GSAP motion, reduced-motion safe)
- Responsive UI with automatic **light / dark mode**

---

## Tech stack

| Layer    | Technology                                    |
| -------- | --------------------------------------------- |
| Frontend | HTML, CSS, vanilla JavaScript (no framework)  |
| Backend  | Node.js, Express.js                           |
| Database | SQLite (via `better-sqlite3`)                 |
| Auth     | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` |
| Uploads  | `multer` (post and avatar images)             |

The database is created **and seeded automatically** on first run, so the feed is lively from the start.

---

## Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) 18 or newer

### Install & run
```bash
npm install
npm start
```
Then open **http://localhost:4100**.

### Try it
A demo account and several seeded users are created automatically (all passwords `orbit1234`):
```
Email/username: demo@orbit.app  (or "demo")
Password:       orbit1234
```
Other seeded people: `maya`, `leo`, `aria`, `sam`, `noor`. Or register your own account.

---

## Project structure

```
CodeAlpha_SocialMedia/
├── server.js                 # Express entry point
├── src/
│   ├── db.js                 # SQLite connection + schema
│   ├── seed.js               # Demo users, posts, follows, likes, comments
│   ├── auth.js               # JWT signing + auth middleware
│   ├── serialize.js          # Profile / post / comment serializers
│   └── routes/
│       ├── auth.js           # register / login / me / update profile
│       ├── users.js          # profiles, follow, followers/following, search
│       ├── posts.js          # feed, explore, create, like, comments
│       └── uploads.js        # image upload
├── public/
│   ├── index.html            # Landing page (logged out)
│   ├── feed.html             # Home feed + composer
│   ├── explore.html          # Explore all posts
│   ├── profile.html          # User profile
│   ├── post.html             # Single post + comments
│   ├── connections.html      # Followers / following lists
│   ├── login.html / register.html / settings.html
│   ├── css/                  # styles.css (app) + landing.css
│   └── js/                   # api, ui + per-page scripts
├── .env.example
└── package.json
```

---

## API reference

Base URL: `http://localhost:4100/api`

### Auth
| Method | Endpoint         | Description                       |
| ------ | ---------------- | --------------------------------- |
| POST   | `/auth/register` | Create account, returns JWT       |
| POST   | `/auth/login`    | Log in by email or username       |
| GET    | `/auth/me`       | Current user                      |
| PUT    | `/auth/me`       | Update name / bio / avatar        |

### Users
| Method | Endpoint                      | Description                          |
| ------ | ----------------------------- | ------------------------------------ |
| GET    | `/users?search=`              | Search / list users                  |
| GET    | `/users/suggestions`          | Who to follow                        |
| GET    | `/users/:username`            | A profile (+ counts, follow state)   |
| GET    | `/users/:username/posts`      | A user's posts                       |
| GET    | `/users/:username/followers`  | Followers list                       |
| GET    | `/users/:username/following`  | Following list                       |
| POST   | `/users/:username/follow`     | Follow *(auth)*                      |
| DELETE | `/users/:username/follow`     | Unfollow *(auth)*                    |

### Posts & comments
| Method | Endpoint                       | Description                       |
| ------ | ------------------------------ | --------------------------------- |
| GET    | `/posts/feed`                  | Following feed *(auth)*           |
| GET    | `/posts/explore`               | All recent posts                  |
| POST   | `/posts`                       | Create a post *(auth)*           |
| GET    | `/posts/:id`                   | Single post                       |
| DELETE | `/posts/:id`                   | Delete own post *(auth)*         |
| POST   | `/posts/:id/like`              | Like *(auth)*                    |
| DELETE | `/posts/:id/like`              | Unlike *(auth)*                  |
| GET    | `/posts/:id/comments`          | List comments                     |
| POST   | `/posts/:id/comments`          | Add a comment *(auth)*           |
| DELETE | `/posts/:id/comments/:cid`     | Delete a comment *(auth)*        |
| POST   | `/uploads`                     | Upload an image *(auth)*         |

---

## Security notes
- Passwords are hashed with **bcrypt**; the plain password is never stored.
- Protected routes require a valid **JWT**.
- Users can only delete their own posts and comments (post owners can also remove comments on their posts).

## License
MIT
