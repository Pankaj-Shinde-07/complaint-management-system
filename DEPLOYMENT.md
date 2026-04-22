# CCMS Deployment Guide

## Architecture
- **Frontend** → Vercel (free tier)
- **Backend** → Render (free tier, in-memory store)
- **Database** → In-memory (no external DB required)

---

## Step 1: Pre-requisites

```bash
# Install CLIs
npm install -g vercel
```

---

## Step 2: Deploy Backend to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Set these fields:
   | Field | Value |
   |-------|-------|
   | Root Directory | `backend` |
   | Build Command | `npm install` |
   | Start Command | `node server.js` |
   | Environment | `Node` |
5. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=10000
   FRONTEND_URL=https://your-app.vercel.app
   ```
6. Click **Deploy** — note the URL e.g. `https://ccms-api.onrender.com`

---

## Step 3: Deploy Frontend to Vercel

```bash
cd frontend

# Set your Render backend URL
echo "VITE_API_BASE_URL=https://ccms-api.onrender.com" > .env.production

# Deploy
vercel --prod
```

When prompted:
- **Project name**: `ccms-frontend`
- **Framework**: `Vite`
- **Build command**: `npm run build`
- **Output dir**: `dist`

---

## Step 4: Link Frontend ↔ Backend

Update Render environment variable:
```
FRONTEND_URL=https://ccms-frontend.vercel.app
```

---

## Step 5: Verify Deployment

```bash
# Check API health
curl https://ccms-api.onrender.com/api/health

# Open frontend
open https://ccms-frontend.vercel.app
```

---

## Local Production Test

```bash
# 1. Build frontend
cd frontend && npm run build

# 2. Start backend in production mode (serves frontend too)
cd ../backend && NODE_ENV=production node server.js

# 3. Open http://localhost:5000
```

---

## MySQL (Future Upgrade)

When you have a hosted MySQL URL:
1. Update `backend/.env`:
   ```
   DB_HOST=your-host
   DB_USER=your-user
   DB_PASSWORD=your-password
   DB_NAME=college_cms
   ```
2. Swap `ComplaintRepository.js` with the MySQL version
3. Run `npm run migrate`
