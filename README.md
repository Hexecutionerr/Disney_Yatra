<div align="center">

<img src="./docs/banner.svg" alt="Disney Yatra — Full-Stack MERN & AI Travel Booking Platform" width="100%" />

<br />

[![Last Commit](https://img.shields.io/github/last-commit/Hexecutionerr/Disney_Yatra?style=flat-square&color=F59E0B&label=LAST%20COMMIT)](https://github.com/Hexecutionerr/Disney_Yatra/commits/main)
[![Repo Size](https://img.shields.io/github/repo-size/Hexecutionerr/Disney_Yatra?style=flat-square&color=0B2B3C&label=REPO%20SIZE)](https://github.com/Hexecutionerr/Disney_Yatra)
[![Stars](https://img.shields.io/github/stars/Hexecutionerr/Disney_Yatra?style=flat-square&color=1E293B&label=STARS)](https://github.com/Hexecutionerr/Disney_Yatra/stargazers)
[![Stack](https://img.shields.io/badge/STACK-MERN_%2B_AI-0B2B3C?style=flat-square)](#tech-stack)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

**[Architecture](#-architecture) &nbsp;·&nbsp; [AI Concierge](#-ai-trip-concierge) &nbsp;·&nbsp; [Features](#-product-modules) &nbsp;·&nbsp; [Quick Start](#-quick-start) &nbsp;·&nbsp; [API Docs](#-api-surface) &nbsp;·&nbsp; [Deployment](#-deployment)**

</div>

---

## Overview

**Disney Yatra** is a full-stack luxury travel booking platform designed around real production engineering constraints — not tutorial shortcuts. It combines a high-contrast editorial **React + Vite** storefront, an **AI-powered Trip Concierge**, a **Pay-Later booking state machine**, **moderated verified reviews**, **6 deep city guides (48 spots)**, and a role-protected **Admin Operations Desk** powered by **Node.js, Express, and MongoDB Atlas**.

> **Branding Notice:** Independent portfolio project engineered by **Miraeko Infotech**. All branding, copy, UI components, and Unsplash photography are original and royalty-free (no copyrighted Disney characters, logos, or trademarks).

---

## Typical Tutorial Clone vs. Disney Yatra

| Concern | Typical MERN Clone | Disney Yatra |
| :--- | :--- | :--- |
| **Pricing Integrity** | Trusts `totalPrice` sent from browser | Recomputed strictly on server + persisted `pricePerPersonSnapshot` |
| **Booking Lifecycle** | Free-form status overwrite | Enforced state machine (`pending → confirmed → completed / cancelled`) |
| **Reviews** | Anyone can spam reviews | Completed-booking eligibility + `pending/approved/rejected` moderation + `$avg` aggregation |
| **Search & Discovery** | Basic text box | Multi-field Trip Finder + **AI Intent Concierge** (optional **Gemini RAG**) |
| **Auth & Security** | Client role checks only | `bcrypt` pre-save hash, `select: false`, `JWT`, RBAC + ownership checks |
| **Frontend Perf** | One giant bundle | Route-based `React.lazy` code splitting (`14+` lazy chunks, `-26%` initial JS) |
| **Database Seeding** | Wipes DB & hardcodes admin password | Idempotent `npm run seed` (`36` INR packages, env-only admin creation) |

---

## 🤖 AI Trip Concierge

A real backend recommendation endpoint (`POST /api/ai/recommend`) accessible from the floating **`AI Trip Planner`** drawer across every customer screen:

1. **Intent Extraction:** Parses natural-language queries like `"5 days romantic honeymoon under 30k"` into structured `maxBudget`, `targetDays`, `matchedCategories`, and destination `keywords`.
2. **Live MongoDB Scoring:** Ranks active packages from your real Atlas database, computing transparent `% Match` scores and reason tags (*"Matches Honeymoon"*, *"Under ₹30,000"*, *"Exact 5-day trip"*).
3. **Optional Gemini RAG Upgrade:** Automatically switches from `smart-intent-mongodb` mode to `gemini-rag` mode when `GEMINI_API_KEY` is supplied in `server/.env` — never hallucinating fake packages.

---

## Product Modules

<table>
<tr>
<td width="50%" valign="top">

### 🌍 Customer Experience
- Full-bleed **Hero Slider** with Ken Burns zoom & coordinates card
- **Multi-field Trip Finder** (Destination, Travel Style, INR Budget)
- **36 Curated INR Packages** (6 per category + 6 Signature Picks)
- **6 City & State Spotlights** — Mumbai, Delhi, Kolkata, Jaipur, Kochi, Panaji & Goa (**48 total spots** with 1-Day Trails & local food)
- Interactive Booking Form with server-verified confirmation
- **My Bookings** (details modal + safe cancellation)
- **Persistent Wishlist** synced via `AuthContext` & MongoDB
- **Profile** (whitelisted `name` / `phone` edits only)
- **Verified Reviews** (edit resets to `pending` moderation)

</td>
<td width="50%" valign="top">

### 🛠️ Admin Operations Desk (`/admin`)
- Parallel **`Promise.all()` KPI Dashboard** with booking status bars, confirmed revenue, recent bookings & inquiries
- **Package CRUD** (search, pagination, active/inactive soft-delete, `409` protection, itinerary builder)
- **Booking Management** with transition-safe state controls & separate payment tracking
- **Review Moderation Queue** (`pending` / `approved` / `rejected`) triggering live rating aggregation
- **Inquiry Desk** (`new` → `in_progress` → `resolved`)
- **Read-Only User Directory** (password hashes never exposed)

</td>
</tr>
</table>

---

## Architecture

```mermaid
flowchart LR
    U["Browser\nReact 18 + Vite + Tailwind"] -->|HTTPS JSON · Bearer JWT| API["Express.js REST API\nCORS · RBAC · State Machine"]
    API -->|Mongoose 8 · Indexes · Aggregations| DB[("MongoDB Atlas")]
    API -.->|Optional Summary Enhancement| G["Gemini 2.0 Flash"]
```

### Booking State Machine

```mermaid
stateDiagram-v2
    [*] --> pending : POST /api/bookings
    pending --> confirmed : Admin Approves
    pending --> cancelled : Owner / Admin
    confirmed --> completed : Admin Completes (Unlocks Review)
    confirmed --> cancelled : Owner / Admin
    completed --> [*]
    cancelled --> [*]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 · Vite 6 · Tailwind CSS 3 · React Router v6 · Axios · Lucide React · Context API |
| **Backend** | Node.js 20 · Express.js 4 · Mongoose 8 · `jsonwebtoken` · `bcrypt` · `dotenv` · `cors` |
| **Database** | MongoDB Atlas (Compound & Text Indexes, Aggregation Pipelines) |
| **AI Layer** | Custom NLP Intent Scoring Engine · Optional Google Gemini RAG |
| **Hosting** | Vercel (Frontend SPA) · Render (Backend API) · MongoDB Atlas (DB) |

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/Hexecutionerr/Disney_Yatra.git
cd Disney_Yatra

# 2. Backend
cd server && npm install
cp .env.example .env      # add your MONGO_URI & JWT_SECRET
npm run seed              # idempotent: seeds 36 INR packages
npm run dev               # http://localhost:5000

# 3. Frontend (new terminal)
cd ../client && npm install
cp .env.example .env      # optional override for VITE_API_BASE_URL
npm run dev               # http://localhost:5173
```

<details>
<summary><strong>🔧 Environment Variables Reference</strong></summary>

**Backend (`server/.env`)**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/disney_yatra?retryWrites=true&w=majority
JWT_SECRET=<your_long_random_jwt_secret>
JWT_EXPIRES_IN=7d

# Optional — initial admin during `npm run seed`
# ADMIN_NAME=Disney Yatra Admin
# ADMIN_EMAIL=admin@example.com
# ADMIN_PASSWORD=<choose_a_strong_password>

# Optional — Gemini summary enhancement for POST /api/ai/recommend
# GEMINI_API_KEY=<your_gemini_api_key>
```

**Frontend (`client/.env`)**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

</details>

<details>
<summary><strong>🔌 API Surface (Expand)</strong></summary>

| Module | Endpoint | Access |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Public |
| Auth & Wishlist | `POST /api/auth/register` · `POST /api/auth/login` · `GET/PATCH /api/auth/me` · `GET /api/auth/wishlist` · `POST /api/auth/wishlist/:packageId` | Public / Auth |
| Packages | `GET /api/packages` · `GET /api/packages/:slug` · `POST /api/packages` · `PUT /api/packages/:id` · `DELETE /api/packages/:id` | Public / Admin |
| Bookings | `POST /api/bookings` · `GET /api/bookings/my` · `GET /api/bookings/:id` · `PATCH /api/bookings/:id/cancel` | Auth / Owner |
| Reviews | `GET /api/reviews/package/:packageId` · `POST /api/reviews` · `PUT /api/reviews/:id` · `DELETE /api/reviews/:id` | Public / Eligible |
| Inquiries | `POST /api/inquiries` | Public (opt. JWT) |
| AI Concierge | `POST /api/ai/recommend` | Public |
| Admin | `GET /api/admin/stats` · `GET /api/admin/packages` · `GET /api/admin/bookings` · `PATCH /api/admin/bookings/:id/status` · `GET /api/admin/reviews` · `PATCH /api/admin/reviews/:id/status` · `GET /api/admin/inquiries` · `PATCH /api/admin/inquiries/:id/status` · `GET /api/admin/users` | Admin Only |

Full specs: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

</details>

<details>
<summary><strong>📂 Repository Layout (Expand)</strong></summary>

```text
Disney_Yatra/
├── docs/
│   ├── banner.svg                 # Custom GitHub hero banner
│   ├── PROJECT_PLAN.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── INTERVIEW_PREPARATION.md
│   └── PROJECT_LEARNING_NOTES.txt
├── server/
│   ├── config/db.js
│   ├── controllers/               # auth, package, booking, review, inquiry, admin, ai
│   ├── middleware/                # protect, optionalProtect, authorizeRoles, errorHandler
│   ├── models/                    # User, Package, Booking, Review, Inquiry
│   ├── routes/
│   ├── utils/                     # generateToken, helpers, recalculateRating, seed
│   └── server.js
└── client/
    ├── src/
    │   ├── assets/                # destinations.js, cityGuides.js (48 spots)
    │   ├── components/            # common, packages, bookings, reviews, ai, admin
    │   ├── context/AuthContext.jsx
    │   ├── layouts/               # MainLayout, AdminLayout
    │   ├── pages/                 # Customer + CityGuide + Wishlist + Admin
    │   ├── routes/ProtectedRoute.jsx
    │   ├── services/              # Axios instance + modular API services
    │   └── utils/formatters.js
    └── vercel.json                # SPA fallback rewrite
```

</details>

---

## Deployment

| Layer | Platform | Configuration |
| :--- | :--- | :--- |
| **Database** | MongoDB Atlas | Free M0 cluster, least-privilege DB user, IP allowlist |
| **API** | Render | Root `server/`, Start `npm start`, Health `/api/health`, `CLIENT_URL` |
| **Web App** | Vercel | Root `client/`, Build `npm run build`, Output `dist`, `VITE_API_BASE_URL` |

Step-by-step guide → [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)

---

## Documentation Hub

- [Interview Preparation Guide](docs/INTERVIEW_PREPARATION.md) — Q&A, architecture, RBAC, state machines, aggregation
- [Database Design](docs/DATABASE_DESIGN.md) — Schemas, ER diagram, indexes, integrity rules
- [API Documentation](docs/API_DOCUMENTATION.md) — Endpoints, status codes, sample payloads
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) — Atlas + Render + Vercel checklist

---

<div align="center">

<sub>Designed &amp; engineered by <strong style="color:#F59E0B">Miraeko Infotech</strong> · Built for portfolio excellence &amp; real-world engineering discussions.</sub>

</div>
