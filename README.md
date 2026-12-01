<p align="center">
  <h1 align="center">FutureTech Blog Platform</h1>
  <p align="center">A full-stack blogging platform with JWT auth, nested comments, and real-time interactions</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-RTK_Query-764ABC?logo=redux&logoColor=white" alt="Redux" />
</p>

---

## 🖥️ Live Demo

**Frontend:** [blog-frontend-4j7d.onrender.com](https://blog-4wsh.onrender.com)  
**Backend API:** [blog-backend-m5ss.onrender.com](https://blog-backend-m5ss.onrender.com)

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **JWT Authentication** | Register/login with bcrypt password hashing and token-based sessions |
| **CRUD Posts** | Create, read, update, delete posts with a Markdown editor (EasyMDE); only the author can edit or delete |
| **Nested Comments** | Threaded replies with recursive data structure; authors can delete their own comments |
| **Likes & Shares** | Social interactions for posts and comments |
| **Image Uploads** | Avatars and post covers stored in MongoDB (survive redeploys), validated by file signature |
| **Videos** | YouTube videos fetched through the backend, so the API key never reaches the browser |
| **Resources** | AI papers from OpenAlex with PDF previews through a safe, cached proxy |
| **SEO** | Per-page meta tags, canonical links, Open Graph, JSON-LD, sitemap.xml, server-side meta for post links |
| **Accessibility** | Keyboard-friendly controls, skip link, visible focus, labelled icon buttons |
| **Code Splitting** | Lazy-loaded routes |

---

## 🛠️ Tech Stack

### Frontend
- **React 18** with Suspense/Lazy, built with **Vite**
- **Redux Toolkit** + **RTK Query** for state & API caching
- **React Router 7** for client-side routing
- **SCSS** with mixins & CSS variables
- **react-hook-form**, **react-markdown**, **MUI**
- **Vitest** + **Testing Library** for tests, **ESLint** for linting
- A small **Express** server (`server.js`) serves the build, `sitemap.xml` and post meta tags

### Backend
- **Node.js** + **Express** (ES Modules)
- **MongoDB** with **Mongoose**
- **JWT** auth, **bcryptjs** password hashing
- **helmet** security headers, **express-rate-limit** for login/registration/contact form
- **Multer** (memory storage) + MongoDB image storage
- **express-validator** for input validation
- **node:test** + **supertest** + **mongodb-memory-server** for tests

---

## 📁 Project Structure

```
blog/
├── blog_backend/
│   ├── config/          # env loading, Multer configuration
│   ├── controllers/     # Business logic (user, post, message)
│   ├── models/          # Mongoose schemas (User, Post, Comment, Message, Image)
│   ├── routes/          # auth, posts, messages, uploads, PDF proxy, videos
│   ├── utils/           # auth middleware, rate limiters, image checks, SSRF-safe fetch
│   ├── validations/     # express-validator rules
│   ├── tests/           # API tests
│   ├── app.js           # Express app (used by index.js and tests)
│   └── index.js         # Entry point: connects to MongoDB and starts the server
│
├── blog_frontend/
│   ├── src/
│   │   ├── api/         # External data (OpenAlex resources, videos via backend)
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route-level pages
│   │   ├── redux/       # Store, slices (auth, theme)
│   │   ├── services/    # RTK Query API definitions
│   │   ├── styles/      # SCSS
│   │   └── utils/       # Helpers (reading time, TOC, constants)
│   ├── public/          # icon, manifest, robots.txt
│   ├── index.html       # Vite entry HTML
│   ├── vite.config.js
│   └── server.js        # Production server (static files, sitemap, post meta)
│
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/registration` | ❌ | Register with name, email, password (8+ chars), optional avatar |
| `POST` | `/auth/login` | ❌ | Login, returns JWT token |
| `GET` | `/auth/profile` | ✅ | Current user profile |
| `GET` | `/auth/users/:userId` | ❌ | Public profile (name, avatar, registration date) |

### Posts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/posts` | ❌ | All posts (optional `?limit=&page=`) |
| `GET` | `/post/:id` | ❌ | Single post with comments |
| `POST` | `/post/:id/view` | ❌ | Count a view |
| `POST` | `/post/create` | ✅ | Create a post |
| `PATCH` | `/post/:id` | ✅ author | Update a post |
| `DELETE` | `/post/:id` | ✅ author | Delete a post and its replies |
| `PATCH` | `/post/:postId/likeToggle` | ✅ | Like/unlike a post |
| `PATCH` | `/post/:postId/shareToggle` | optional | Count a share |
| `PATCH` | `/post/:postId/toggleComment` | ✅ | Add a comment / delete your own |
| `PATCH` | `/post/:postId/comment/:commentId/likeToggleComment` | ✅ | Like/unlike a comment |
| `PATCH` | `/post/:postId/comment/:commentId/replyToggle` | ✅ | Add a reply / delete your own |

### Other
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/upload` | ✅ | Upload an image (JPG, PNG, GIF, WebP, ≤ 5 MB) |
| `GET` | `/uploads/:id` | ❌ | Serve an uploaded image |
| `GET` | `/proxy/pdf?url=` | ❌ | Fetch and cache a public PDF (private networks are blocked) |
| `GET` | `/videos` | ❌ | Curated YouTube videos (cached for 6 hours) |
| `POST` | `/messages` | ❌ | Contact form |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 22.12 (required by Vite)
- MongoDB (local or [Atlas](https://cloud.mongodb.com))

### Backend
```bash
cd blog_backend
npm install
cp .env.example .env    # fill in DB_URL, JWT_SECRET, YOUTUBE_API_KEY
npm run dev             # http://localhost:4444, restarts on changes
```

### Frontend
```bash
cd blog_frontend
npm install
cp .env.example .env    # optional: API and site URLs
npm run dev             # http://localhost:3000 (talks to http://localhost:4444)
```

### Scripts

| Folder | Command | What it does |
|--------|---------|--------------|
| backend | `npm start` | Start the API |
| backend | `npm test` | API tests on an in-memory MongoDB |
| frontend | `npm run dev` | Dev server |
| frontend | `npm run build` | Production build into `build/` |
| frontend | `npm start` | Serve `build/` with `server.js` |
| frontend | `npm test` | Unit and component tests |
| frontend | `npm run lint` | ESLint |

### Environment variables

All keys and passwords live only in `.env` files, which are not committed. See `.env.example` in each folder.

| Where | Variable | Purpose |
|-------|----------|---------|
| backend | `DB_URL` | MongoDB connection string |
| backend | `JWT_SECRET` | Secret for signing tokens |
| backend | `CORS_ORIGINS` | Allowed frontend origins, comma-separated |
| backend | `YOUTUBE_API_KEY` | YouTube Data API v3 key |
| frontend | `VITE_BLOG_API_URL` | API URL for production builds |
| frontend | `VITE_SITE_URL` | Public site URL (canonical links, sharing) |

### Deploying on Render
- **Backend** (Web Service): build `npm install`, start `npm start`, set the backend variables above.
- **Frontend** (Web Service): build `npm install && npm run build`, start `npm start`, Node 22.12+; set `VITE_BLOG_API_URL` and `VITE_SITE_URL` (they are read at build time).

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 rounds); hashes are never returned by the API
- Only authors can edit or delete their posts and comments; the user is always taken from the JWT
- **helmet** security headers, CORS allow-list, rate limiting on login, registration, contact form and uploads
- Uploaded files are checked by their real signature, not only by MIME type
- PDF proxy blocks private and internal addresses (SSRF protection) and limits file and cache size
- Input validation via **express-validator**

---

## ⚡ Performance

- **Code splitting** — lazy-loaded routes; main bundle ≈ 108 kB gzip
- **RTK Query caching** with tag-based invalidation
- **WebP images**, explicit image sizes, `loading="lazy"`
- **gzip** and long-term caching of hashed assets in `server.js`
- Only the font families and weights that are used

---

## 📝 What I Learned

- Designing and implementing a **recursive comment system** with unlimited nesting depth
- Building **optimistic UI updates** for like/unlike interactions
- Architecting a **clean backend** with separated routes, controllers, models, and middleware
- Implementing **JWT authentication flow** end-to-end (register → login → protected routes → token refresh)
- Working with **RTK Query** for efficient server-state management with cache invalidation
- Setting up **file upload pipeline** with Multer (validation, storage, error handling)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
