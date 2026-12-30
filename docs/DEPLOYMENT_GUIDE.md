# Disney Yatra — Deployment Guide

This guide explains how to deploy **Disney Yatra** cleanly using:
- **Database:** MongoDB Atlas
- **Backend API:** Render (Node.js Web Service)
- **Frontend UI:** Vercel (React + Vite Static Site)

> Never commit `server/.env` or `client/.env` to Git. Configure environment variables directly inside Render and Vercel dashboards.

---

## 1. MongoDB Atlas Setup

1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com) and create a free **M0** cluster.
2. Under **Database Access**, create a dedicated user with a strong password and read/write permissions for `disney_yatra`.
3. Under **Network Access**, allowlist your local IP for development (and Render's outbound IP / temporary `0.0.0.0/0` only if required for dynamic cloud hosts).
4. Copy the `mongodb+srv://...` Driver connection string and include `/disney_yatra` before `?retryWrites=true&w=majority`.

---

## 2. Backend Deployment (Render)

1. Push your repository to GitHub (verify `server/.env` is ignored by `.gitignore`).
2. Create a new **Web Service** on [render.com](https://render.com) connected to your repo.
3. Configure service settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render:

| Variable | Value / Description |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | Leave default (Render sets `PORT` automatically; `server.js` reads `process.env.PORT`) |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A long, unique random secret (32+ characters) |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Your deployed Vercel frontend URL (e.g., `https://disney-yatra.vercel.app`). Supports comma-separated origins for local + prod! |

5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns:
   ```json
   {
     "success": true,
     "message": "Disney Yatra API is running",
     "database": "connected"
   }
   ```

---

## 3. Frontend Deployment (Vercel)

1. Go to [vercel.com](https://vercel.com) and import the same GitHub repository.
2. Configure project settings:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable** in Vercel:

| Variable | Value |
| :--- | :--- |
| `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api` *(no trailing slash)* |

4. Deploy! `client/vercel.json` is already included so refreshing routes like `/packages/emerald-kerala-backwaters` or `/admin/bookings` serves `index.html` instead of a 404.
5. Finally, copy your live Vercel URL back into Render's `CLIENT_URL` environment variable and redeploy the backend so CORS permits requests from your frontend.

---

## 4. Seeding Production Data (Optional)

Run the idempotent seed script locally pointing to your Atlas database (never commit credentials):
```bash
cd server
npm run seed
```
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` temporarily in `server/.env` only when creating the initial admin user, then remove `ADMIN_PASSWORD` from `.env`.
