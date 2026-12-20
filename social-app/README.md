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
