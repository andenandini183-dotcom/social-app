# TaskPlanet Social Feed — Full-Stack Application

A full-stack social feed application inspired by the **TaskPlanet Social Page**, built with **React.js**, **Node.js**, **Express.js**, and **MongoDB (Mongoose ODM)** using **only two collections**: `users` and `posts`.

## Features

- **Authentication**: Email/password signup and login with `bcryptjs` password hashing, JWT session persistence, duplicate email prevention, and protected routes.
- **Create Post**: Publish text-only, image-only, or combined text + image posts with live image preview, upload progress bar, emoji picker, and validation.
- **Public Social Feed**: View latest posts first, search by keyword or username, sort by All Post / Most Liked / Most Commented / My Posts, and delete your own posts.
- **Likes**: Optimistic like/unlike updates with automatic rollback on failure and duplicate-like prevention in MongoDB.
- **Comments**: Inline chronological comments embedded inside each `Post` document, with instant UI updates and empty-comment validation.
- **Responsive UI**: TaskPlanet-inspired clean card layout with plain CSS (no Tailwind), light/dark theme toggle, and mobile responsiveness.

## Project Structure

```
social-app/
├── backend/
│   ├── src/
│   │   ├── config/        # Environment and MongoDB connection (with in-memory fallback)
│   │   ├── controllers/   # Auth, Post, Like, Comment controllers
│   │   ├── middleware/    # JWT auth guard, Multer image upload, error handler
│   │   ├── models/        # User & Post Mongoose models (2 collections only)
│   │   ├── routes/        # /api/auth and /api/posts routes
│   │   ├── services/      # Business logic
│   │   ├── utils/         # JWT helpers
│   │   ├── app.js
│   │   └── server.js
│   └── uploads/           # Uploaded post images served at /uploads
└── frontend/
    └── src/
        ├── components/    # Navbar, RewardsBanner, CreatePost, PostCard, CommentSection
        ├── context/       # AuthContext
        ├── hooks/         # usePosts
        ├── pages/         # FeedPage, LoginPage, SignupPage, ProfilePage
        ├── services/      # Axios API client
        └── utils/         # Date & avatar helpers
```

## Running Locally

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
By default, the backend connects to `MONGODB_URI` in `backend/.env` (`mongodb://127.0.0.1:27017/taskplanet_social`) and automatically falls back to `mongodb-memory-server` if no local MongoDB instance is running.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Deploying to Cloudflare

### Frontend (Cloudflare Workers or Pages)

The Express + MongoDB + Multer (`uploads/`) backend should be hosted on a Node.js host (such as Render, Railway, or Fly.io) with MongoDB Atlas, and connected to the Cloudflare-hosted frontend via `VITE_API_URL`.

#### Option A: Cloudflare Workers (Static Assets — repo root `/`)
1. Import this GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create**.
2. Leave **Root directory** as `/` (uses root `wrangler.jsonc`).
3. Set **Deploy command** to `npx wrangler deploy` (leave Build command empty, as `wrangler.jsonc` runs `npm --prefix social-app/frontend ci && npm --prefix social-app/frontend run build`).
4. Add build environment variable:
   - `VITE_API_URL` = `https://<your-backend-url>` (no trailing slash)

#### Option B: Cloudflare Pages
1. Import this GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set:
   - **Root directory**: `social-app/frontend`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Add build environment variable:
   - `VITE_API_URL` = `https://<your-backend-url>`

Cloudflare Pages handles SPA routing natively (no `_redirects` file is needed), and `public/_headers` configures security headers and immutable caching for `/assets/*`.

### Backend CORS (`social-app/backend`)
Set `CLIENT_URL` on your backend host to your Cloudflare URL (comma-separated if allowing multiple origins, e.g. `https://taskplanet-social-frontend.pages.dev,https://taskplanet-social-frontend.<subdomain>.workers.dev`).
