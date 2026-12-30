<div align="center">

# 🧭 Disney Yatra

**A full-stack MERN luxury tourism & travel booking platform with an AI Trip Concierge, city guides, persistent wishlists, moderated reviews, and a complete Admin Operations Desk.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express.js](https://img.shields.io/badge/Express.js-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

[Explore Features](#-key-features) • [Architecture](#-system-architecture) • [API Reference](#-api-overview) • [Local Setup](#-local-development-setup) • [Deployment](#-deployment)

> *Engineered as an independent portfolio project by **Miraeko Infotech**.*  
> *All branding, copy, UI design, and Unsplash destination imagery are original and royalty-free (no copyrighted Disney assets or characters).*

</div>

---

## ✨ Why This Project Stands Out

Most tutorial travel apps stop at static cards. **Disney Yatra** is built with real production architecture, strict backend security, and modern full-stack patterns:

- **🤖 AI Trip Concierge (`POST /api/ai/recommend`):** Parses natural-language requests (*"5 days romantic honeymoon under 30k"*) to extract INR budget, trip duration, travel style, and keywords — then ranks **live MongoDB Atlas packages** with `% Match` scores and transparent reasons. Automatically upgrades summaries with **Gemini RAG** when `GEMINI_API_KEY` is configured.
- **🛡️ Server-Side Pricing & Snapshots:** Frontend totals are labeled *estimates only*. Booking totals are strictly computed on the server from MongoDB and persisted with a `pricePerPersonSnapshot` so past bookings stay accurate forever.
- **🔁 Enforced Booking State Machine:** Valid transitions (`pending → confirmed → completed / cancelled`) prevent terminal states from being reopened; `paymentStatus` is validated independently for a clean Pay-Later workflow.
- **✅ Verified, Moderated Reviews:** Only travelers with a `completed` booking can review a package. New and edited reviews enter `pending` moderation; package ratings recalculate via MongoDB aggregation matching `approved` reviews only.
- **❤️ Persistent Wishlist:** One-tap Heart save/unsave synced globally via React Context and persisted on `User.wishlist` in MongoDB Atlas.
- **🌆 City & State Spotlights:** 6 dedicated editorial guides (**Mumbai, Delhi, Kolkata, Jaipur, Kochi, Panaji & Goa**) with **48 curated spots**, insider tips, 1-day trails, and local food picks.

---

## 🚀 Key Features

### Customer Experience
- Full-bleed cinematic **Hero Slider** with Ken Burns slow motion, coordinates card, and multi-field glassmorphic **Trip Finder** (`Destination`, `Travel Style`, `INR Budget`).
- **36 Curated INR Tour Packages** (6 per category across *Family*, *Heritage*, *Hill Station*, *Adventure*, *Beach*, *Honeymoon* + **6 Signature Picks**).
- Live search, category filters, sorting, and pagination on `/packages`.
- Full package details with day-by-day itineraries, inclusions/exclusions, upcoming dates, and interactive booking form.
- Protected **`/my-bookings`** (details modal + safe cancellation), **`/wishlist`**, and **`/profile`** (whitelisted `name`/`phone` updates).
- Floating **`AI Trip Planner`** slide-over drawer accessible from every customer page.
- Custom trip / contact inquiry form persisted in MongoDB.

### Admin Operations Desk (`/admin`)
- Live KPI Dashboard powered by parallel `Promise.all()` queries & MongoDB aggregation (`totalUsers`, `totalPackages`, `totalBookings`, `pendingBookings`, `newInquiries`, `confirmedRevenue`, status breakdown bars, recent bookings & inquiries).
- **Package CRUD** (`/admin/packages`) with search, pagination, active/inactive toggle, itinerary builder, and `409 Conflict` delete protection.
- **Booking Management** (`/admin/bookings`) with transition-safe status controls and separate payment tracking.
- **Review Moderation** (`/admin/reviews`) queue (`pending` / `approved` / `rejected`) with automatic rating recalculation.
- **Inquiry Management** (`/admin/inquiries`) and read-only paginated **User Directory** (`/admin/users`).

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    Client["React + Vite + Tailwind\n(Lazy-Loaded SPA)"] -->|HTTPS JSON + Bearer JWT| API["Node.js + Express REST API\n(CORS + Validation + RBAC)"]
    API -->|Mongoose ODM\nIndexes + Aggregations| DB[("MongoDB Atlas")]
    API -.->|Optional RAG Summary| Gemini["Gemini API\n(if GEMINI_API_KEY set)"]
```

### Folder Structure

```text
Disney_Yatra/
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── INTERVIEW_PREPARATION.md
│   └── PROJECT_LEARNING_NOTES.txt
├── server/
│   ├── config/db.js               # MongoDB Atlas connection
│   ├── models/                    # User, Package, Booking, Review, Inquiry
│   ├── controllers/               # auth, package, booking, review, inquiry, admin, ai
│   ├── routes/                    # Modular Express routers
│   ├── middleware/                # protect, optionalProtect, authorizeRoles, errorHandler
│   ├── utils/                     # generateToken, helpers, recalculateRating, seed
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── assets/                # destinations.js, cityGuides.js (48 spots)
│   │   ├── components/            # common, packages, bookings, reviews, ai, admin
│   │   ├── context/               # AuthContext (JWT, profile, wishlist)
│   │   ├── hooks/                 # useAuth
│   │   ├── layouts/               # MainLayout, AdminLayout
│   │   ├── pages/                 # Customer + CityGuide + Wishlist + Admin pages
│   │   ├── routes/                # ProtectedRoute, AdminRoute
│   │   ├── services/              # Centralized Axios instance + API modules
│   │   └── utils/                 # formatINR, formatDate
│   ├── vercel.json                # SPA rewrite fallback
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🗄️ Database Collections

| Collection | Responsibility | Key Safeguards & Indexes |
| :--- | :--- | :--- |
| `users` | Customers, admins & wishlists | Unique `email`, `bcrypt` pre-save hash, `password` `select: false`, `wishlist` ObjectId array |
| `packages` | Tour packages & itineraries | Unique `slug`, category/price/featured/text indexes, soft-delete `isActive` |
| `bookings` | Trip reservations | Unique `bookingCode`, `pricePerPersonSnapshot`, server-computed `totalPrice`, status indexes |
| `reviews` | Verified traveler reviews | Unique compound `{ user, package }`, moderation `status` (`pending`/`approved`/`rejected`) |
| `inquiries` | Contact & custom trip requests | Optional `user` ref, status (`new`/`in_progress`/`resolved`) |

---

## 🔌 API Overview

| Module | Endpoints | Access |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public |
| **Auth & Wishlist** | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PATCH /api/auth/me`, `GET /api/auth/wishlist`, `POST /api/auth/wishlist/:packageId` | Public / Private |
| **Packages** | `GET /api/packages`, `GET /api/packages/:slug`, `POST /api/packages`, `PUT /api/packages/:id`, `DELETE /api/packages/:id` | Public / Admin |
| **Bookings** | `POST /api/bookings`, `GET /api/bookings/my`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/cancel` | Private / Owner |
| **Reviews** | `GET /api/reviews/package/:packageId`, `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id` | Public / Eligible / Owner |
| **Inquiries** | `POST /api/inquiries` | Public (optional JWT) |
| **AI Concierge** | `POST /api/ai/recommend` | Public |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/packages`, `GET /api/admin/bookings`, `PATCH /api/admin/bookings/:id/status`, `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id/status`, `GET /api/admin/inquiries`, `PATCH /api/admin/inquiries/:id/status`, `GET /api/admin/users` | Admin Only |

Full specs: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) • Schemas: [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md)

---

## 💻 Local Development Setup

### Prerequisites
- Node.js `v18+` (developed on `v20`)
- MongoDB Atlas free M0 cluster

### 1. Clone the repository
```bash
git clone https://github.com/Hexecutionerr/Disney_Yatra.git
cd Disney_Yatra
```

### 2. Configure & Start Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
```

Fill in your own values in `server/.env` (**never commit `.env`**):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/disney_yatra?retryWrites=true&w=majority
JWT_SECRET=<your_long_random_jwt_secret>
JWT_EXPIRES_IN=7d

# Optional: create an initial admin user during `npm run seed`
# ADMIN_NAME=Disney Yatra Admin
# ADMIN_EMAIL=admin@example.com
# ADMIN_PASSWORD=<choose_a_strong_password>

# Optional: upgrade AI Trip Concierge summaries with Gemini
# GEMINI_API_KEY=<your_gemini_api_key>
```

Seed all **36 INR tour packages** (idempotent — safe to run multiple times, never deletes existing records):
```bash
npm run seed
```

Start the API server:
```bash
npm run dev
```

### 3. Configure & Start Frontend (`client/`)
Open a new terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Visit **`http://localhost:5173`** (or **`http://localhost:5173/explore/mumbai`** for the Mumbai guide!).

---

## ☁️ Deployment

| Layer | Platform | Notes |
| :--- | :--- | :--- |
| **Database** | MongoDB Atlas | Free M0 cluster with least-privilege DB user |
| **Backend API** | Render | Root `server/`, Start `npm start`, Health `/api/health`, set `CLIENT_URL` |
| **Frontend UI** | Vercel | Root `client/`, Build `npm run build`, Output `dist`, `vercel.json` handles SPA routing |

Complete step-by-step instructions: [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)

---

## 📸 Screenshots

> *Add captured screenshots in `docs/screenshots/` to display them here.*

- Home Hero & Multi-Field Trip Finder (`docs/screenshots/home.png`)
- Signature Packages & Category Tabs (`docs/screenshots/packages.png`)
- AI Trip Concierge Drawer (`docs/screenshots/ai-concierge.png`)
- Mumbai City Guide (`docs/screenshots/mumbai-guide.png`)
- Admin Dashboard Overview (`docs/screenshots/admin-dashboard.png`)

---

## 📚 Additional Documentation

- [Project Plan & Diagrams](docs/PROJECT_PLAN.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide (Vercel + Render)](docs/DEPLOYMENT_GUIDE.md)
- [Interview Preparation Guide](docs/INTERVIEW_PREPARATION.md)
- [Learning Notes (Phases 1–8)](docs/PROJECT_LEARNING_NOTES.txt)

---

## 🔮 Future Roadmap

- Razorpay test-mode payment integration
- Cloudinary image upload pipeline for Admin package forms
- Automated Jest + Supertest integration test suite
- Email notifications on booking confirmation & status updates

---

<div align="center">

Built with ❤️ by **Miraeko Infotech**

</div>
