# Deployment Guide

## Option A: Frontend (Vercel) + Backend (Railway)

### Backend on Railway

1. Push the `server/` folder to a new GitHub repo (or use this repo)
2. On [Railway.app](https://railway.app), create a new project → Deploy from GitHub repo
3. Set environment variables:
   - `MONGODB_URI` — from MongoDB Atlas
   - `JWT_SECRET` — any random string
   - `INTASEND_PUBLISHABLE_KEY` — from IntaSend dashboard
   - `INTASEND_SECRET_KEY` — from IntaSend dashboard
4. Railway auto-detects `npm start` and the `Procfile`

### Frontend on Vercel

1. Go to [Vercel](https://vercel.com) → Add New Project
2. Import your GitHub repo
3. Set **Root Directory** to `client`
4. Add environment variable:
   - `VITE_API_URL` — your Railway backend URL (e.g., `https://your-app.railway.app`)
5. Deploy

---

## Option B: Full Backend on Render

1. Push the `server/` folder to GitHub
2. On [Render.com](https://render.com), create a Web Service
3. Connect repo, set:
   - **Build Command:** `npm install`
   - **Start Command:** `node src/index.js`
4. Add the same env variables as above

---

## Environment Variables Summary

| Variable | Where | Purpose |
|---|---|---|
| `MONGODB_URI` | Backend (Railway/Render) | MongoDB connection string |
| `JWT_SECRET` | Backend | Token signing |
| `INTASEND_PUBLISHABLE_KEY` | Backend | IntaSend payment API |
| `INTASEND_SECRET_KEY` | Backend | IntaSend payment API |
| `VITE_API_URL` | Frontend (Vercel) | Points to your live backend URL |
