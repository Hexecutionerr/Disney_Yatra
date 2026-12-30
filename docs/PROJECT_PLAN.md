# Disney Yatra — Project Plan

> **Independent Portfolio Project** | Phase 1: Planning & Architecture  
> **Note on Branding:** Disney Yatra is an independent, original travel and tourism booking platform concept. All UI branding, copy, color palettes, logos, and photography/assets will be original and royalty-free (no copyrighted Disney characters, logos, or trademarked assets will be used).

---

## 1. Project Overview

**Disney Yatra** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) tourism and travel booking web application. It allows travelers to discover curated domestic and international tour packages, inspect detailed day-by-day itineraries, check pricing and availability, book trips online, manage their bookings, and leave reviews after traveling.

An integrated **Admin Dashboard** allows site administrators to manage tour packages (Create, Read, Update, Delete), track and update customer bookings, view user accounts, and respond to custom trip/contact inquiries — all backed by a real MongoDB database and secured REST APIs.

---

## 2. Problem Statement

Planning a family vacation, honeymoon, or group trip is often fragmented across multiple websites. Travelers struggle to:
- Compare curated tour packages clearly by destination, duration, budget, and category.
- Understand exact day-by-day itineraries and what is included/excluded before booking.
- Track their booking status in one place instead of relying only on emails or phone calls.
- Read verified feedback from travelers who actually explored the package.

On the operator side, small travel agencies need a lightweight, structured way to publish packages, update pricing or dates, process customer bookings, and follow up on inquiries without messy spreadsheets.

---

## 3. Project Objectives

1. **Deliver a realistic end-to-end booking workflow** from browsing packages to booking confirmation and post-trip reviews, backed by MongoDB.
2. **Implement secure authentication & role-based access control (RBAC)** using `bcrypt` password hashing and `JWT` (JSON Web Tokens) separating `customer` and `admin` permissions.
3. **Build clean, modular REST APIs** following Express best practices (routes, controllers, models, middleware) and thoroughly verify every endpoint using Postman.
4. **Create a responsive, modern, original UI** using React, Vite, and Tailwind CSS that works smoothly on mobile, tablet, and desktop screens.
5. **Keep the architecture beginner-friendly and maintainable** so every file, route, and database relationship is easy to understand and explain in a portfolio interview.
6. **Avoid fake functionality** — every form, filter, booking, review, and admin action persists to and reads from the real database. (For payment, until a gateway is chosen and wired up, bookings will clearly track payment status like `pending` / `paid` / `refunded` as an explicit manual/pay-later booking flow rather than pretending a fake card charge succeeded.)

---

## 4. Target Users

| User Type | Description | Primary Goals |
| :--- | :--- | :--- |
| **Guest (Unauthenticated Visitor)** | Anyone visiting the site without logging in | Browse destinations, search/filter packages, read itineraries & reviews, submit a contact inquiry, register an account |
| **Customer (Registered User)** | Logged-in traveler (`role: "customer"`) | Book packages, view/cancel own bookings, leave reviews on packages, manage profile details |
| **Admin (Travel Manager)** | Logged-in administrator (`role: "admin"`) | Create/edit/delete packages, manage all customer bookings, view customers, update inquiry statuses, view basic dashboard metrics |

---

## 5. Customer Features

- **Account & Authentication:** Register, login, logout, view/update profile, persistent session via JWT.
- **Home & Discovery:** Hero search bar, featured packages, popular destinations, browse by category (Family, Adventure, Honeymoon, Heritage, Beach, Hill Station), traveler testimonials.
- **Explore Packages:** Search by keyword/destination, filter by category, price range, and duration, sort by price or rating, pagination.
- **Package Details Page:** Image gallery, overview, inclusions & exclusions, day-by-day itinerary, available departure dates, max group size, average rating, customer reviews.
- **Trip Booking:** Select departure date, number of travelers, enter primary traveler contact info, see live server-verified price calculation, submit booking, receive booking reference ID.
- **My Bookings Dashboard:** View upcoming, completed, and cancelled bookings; inspect booking details; cancel eligible pending/confirmed bookings.
- **Reviews & Ratings:** Submit a rating (1–5 stars) and written review for a package; edit or delete own review; automatic recalculation of package average rating.
- **Contact / Custom Trip Inquiry:** Submit questions or custom itinerary requests stored in MongoDB.

---

## 6. Admin Features

- **Protected Admin Dashboard:** Overview cards fetched live from MongoDB (total packages, total bookings, pending bookings, registered users, open inquiries, confirmed revenue).
- **Package Management (CRUD):** Create new tour packages, edit details/itinerary/pricing/dates, toggle active/featured status, delete packages.
- **Booking Management:** View all bookings, filter by status (`pending`, `confirmed`, `cancelled`, `completed`), update booking status and payment status.
- **User Management:** View list of registered customers and their registration info (never exposing password hashes).
- **Inquiry Management:** View incoming customer inquiries, mark status (`new`, `in_progress`, `resolved`).
- **Review Moderation:** Delete inappropriate reviews if needed (with automatic package rating recalculation).

---

## 7. Functional Requirements

| ID | Requirement | Role |
| :--- | :--- | :--- |
| FR-01 | System shall allow new users to register with name, email, and password (stored hashed with bcrypt). | Guest |
| FR-02 | System shall authenticate users with email & password and issue a signed JWT. | Guest |
| FR-03 | System shall allow anyone to browse, search, filter, sort, and paginate active tour packages. | All |
| FR-04 | System shall display full package details including itinerary, pricing, inclusions, and reviews. | All |
| FR-05 | System shall allow authenticated customers to book a package for a chosen date and traveler count. | Customer |
| FR-06 | System shall calculate `totalPrice` strictly on the backend from the database package price to prevent tampering. | System |
| FR-07 | System shall allow customers to view and cancel their own bookings. | Customer |
| FR-08 | System shall allow authenticated customers to post, edit, and delete their own reviews (1 review per user per package). | Customer |
| FR-09 | System shall automatically recalculate `averageRating` and `reviewCount` on a package whenever reviews change. | System |
| FR-10 | System shall allow guests and customers to submit contact/custom trip inquiries. | All |
| FR-11 | System shall restrict all `/api/admin/*` and package/booking mutation routes to users with `role: "admin"`. | Admin |
| FR-12 | System shall allow admins to create, update, and delete tour packages. | Admin |
| FR-13 | System shall allow admins to update booking statuses and payment statuses. | Admin |
| FR-14 | System shall allow admins to view and update inquiry statuses. | Admin |
| FR-15 | System shall validate incoming request payloads and return clear, consistent JSON error messages. | System |

---

## 8. Non-Functional Requirements

- **Security:** Passwords hashed with `bcrypt` (salt rounds ≥ 10); JWT verified in middleware; secrets stored in `.env` (never committed to Git); CORS configured for frontend origin; Mongoose schema validation; role-based authorization on protected routes; never return `password` in API responses.
- **Usability & Responsiveness:** Mobile-first Tailwind CSS layout, clear navigation, loading spinners, empty states, form validation errors, and helpful confirmation messages.
- **Performance:** Pagination on package and admin list endpoints; MongoDB indexes on frequently queried fields (email, slug, category, destination, price).
- **Maintainability:** Clean separation of concerns (routes → controllers → models → middleware); consistent JSON response format; reusable React components and API helper service.
- **Reliability:** Graceful error handling via centralized Express error-handling middleware; clear HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- **Accessibility:** Semantic HTML, clear contrast ratios, labels for all form inputs, keyboard-friendly navigation.

---

## 9. Website Sitemap

```mermaid
flowchart TD
    Home["/ — Home"]
    Packages["/packages — Explore Packages"]
    PackageDetail["/packages/:slug — Package Details"]
    About["/about — About Disney Yatra"]
    Contact["/contact — Contact & Inquiry"]
    Login["/login — Login"]
    Register["/register — Register"]
    NotFound["* — 404 Not Found"]

    subgraph CustomerArea["Customer Area (Auth Required)"]
        Booking["/book/:slug — Booking Form"]
        MyBookings["/my-bookings — My Bookings"]
        Profile["/profile — My Profile"]
    end

    subgraph AdminArea["Admin Panel (Admin Role Required)"]
        AdminDash["/admin — Dashboard Overview"]
        AdminPackages["/admin/packages — Manage Packages"]
        AdminNewPkg["/admin/packages/new — Add Package"]
        AdminEditPkg["/admin/packages/:id/edit — Edit Package"]
        AdminBookings["/admin/bookings — Manage Bookings"]
        AdminUsers["/admin/users — View Users"]
        AdminInquiries["/admin/inquiries — Manage Inquiries"]
    end

    Home --> Packages
    Home --> About
    Home --> Contact
    Home --> Login
    Login --> Register
    Packages --> PackageDetail
    PackageDetail --> Booking
    Booking --> MyBookings
    Login --> Profile
    Login --> AdminDash
    AdminDash --> AdminPackages
    AdminPackages --> AdminNewPkg
    AdminPackages --> AdminEditPkg
    AdminDash --> AdminBookings
    AdminDash --> AdminUsers
    AdminDash --> AdminInquiries
    Home -.-> NotFound
```

---

## 10. Complete User Workflows

### A. Customer User Flow

```mermaid
flowchart LR
    Start([Visitor Arrives]) --> Home[Home Page]
    Home --> Search[Browse / Filter Packages]
    Search --> Detail[View Package Details & Reviews]
    Detail --> CheckAuth{Logged In?}
    CheckAuth -- No --> Auth[Login / Register]
    Auth --> BookForm[Fill Booking Form]
    CheckAuth -- Yes --> BookForm
    BookForm --> Submit[Submit Booking API]
    Submit --> Saved[Booking Saved in MongoDB as Pending]
    Saved --> MyBookings[View in My Bookings]
    MyBookings --> Action{User Action}
    Action -- Cancel --> Cancelled[Status Updated to Cancelled]
    Action -- Trip Completed --> Review[Leave Star Rating & Review]
    Review --> RatingUpdate[Package Average Rating Updated]
```

### B. Admin User Flow

```mermaid
flowchart LR
    Start([Admin Logs In]) --> CheckRole{Role == admin?}
    CheckRole -- No --> Denied[Access Denied / Redirect Home]
    CheckRole -- Yes --> Dash[Admin Dashboard Overview]
    Dash --> Pkg[Manage Packages]
    Dash --> Bkg[Manage Bookings]
    Dash --> Usr[View Registered Users]
    Dash --> Inq[Manage Inquiries]

    Pkg --> PkgCRUD[Create / Edit / Toggle / Delete Package]
    Bkg --> BkgStatus[Update Booking & Payment Status]
    Inq --> InqStatus[Mark New -> In Progress -> Resolved]
```

---

## 11. Development Roadmap

Each phase will be completed, verified, and approved before moving to the next.

| Phase | Name | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1** | **Project Planning** *(Current)* | `PROJECT_PLAN.md`, `DATABASE_DESIGN.md`, `API_DOCUMENTATION.md`, `PROJECT_LEARNING_NOTES.txt` |
| **Phase 2** | **Backend Setup & Database** | Initialize `server/`, install core dependencies, Express server, MongoDB connection, `.env` setup, health check endpoint |
| **Phase 3** | **Auth System (JWT + bcrypt)** | User model, Register/Login/Me endpoints, auth & admin middleware, Postman tests |
| **Phase 4** | **Core Backend APIs** | Package, Booking, Review, Inquiry & Admin models, controllers, routes, seed script, full Postman testing |
| **Phase 5** | **Frontend Setup & Branding** | Initialize `client/` with React + Vite + Tailwind CSS, original Disney Yatra design system, navbar/footer, routing, Axios & AuthContext |
| **Phase 6** | **Customer Frontend Pages** | Home, Packages (search/filter/pagination), Package Details + Reviews, Login/Register, Booking Form, My Bookings, Profile, Contact |
| **Phase 7** | **Admin Dashboard** | Protected Admin layout, Overview stats, Package CRUD forms, Booking status table, Users list, Inquiries manager |
| **Phase 8** | **Testing, Polish & Deployment** | End-to-end testing, edge cases, UI polish, responsive check, README documentation, optional deployment guide |

---

## 12. Suggested Folder Structure

```text
Disney_Yatra/
├── docs/                          # Project planning & documentation
│   ├── PROJECT_PLAN.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   └── PROJECT_LEARNING_NOTES.txt
│
├── server/                        # Backend (Node.js + Express + MongoDB)
│   ├── config/
│   │   └── db.js                  # Mongoose database connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Package.js
│   │   ├── Booking.js
│   │   ├── Review.js
│   │   └── Inquiry.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── packageController.js
│   │   ├── bookingController.js
│   │   ├── reviewController.js
│   │   ├── inquiryController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── packageRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── inquiryRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # Verify JWT & attach req.user
│   │   ├── roleMiddleware.js      # Check admin role
│   │   └── errorMiddleware.js     # Centralized error handler
│   ├── utils/
│   │   ├── generateToken.js       # Helper to sign JWT
│   │   └── seed.js                # Sample data script for development
│   ├── .env.example
│   ├── server.js                  # App entry point
│   └── package.json
│
├── client/                        # Frontend (React + Vite + Tailwind CSS)
│   ├── public/
│   │   └── images/                # Original / royalty-free assets
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js           # Preconfigured Axios instance with token
│   │   ├── components/
│   │   │   ├── common/            # Navbar, Footer, Loader, EmptyState
│   │   │   ├── packages/          # PackageCard, FilterBar, ItineraryList
│   │   │   ├── reviews/           # ReviewCard, ReviewForm, StarRating
│   │   │   └── auth/              # ProtectedRoute, AdminRoute
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # Logged-in user & auth helper functions
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Packages.jsx
│   │   │   ├── PackageDetail.jsx
│   │   │   ├── BookingPage.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── NotFound.jsx
│   │   │   └── admin/
│   │   │       ├── AdminLayout.jsx
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── ManagePackages.jsx
│   │   │       ├── PackageForm.jsx
│   │   │       ├── ManageBookings.jsx
│   │   │       ├── ManageUsers.jsx
│   │   │       └── ManageInquiries.jsx
│   │   ├── App.jsx                # Route definitions
│   │   ├── main.jsx
│   │   └── index.css              # Tailwind CSS entry
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 13. Open Decisions to Confirm Before Phase 2

Please confirm your preference on these items before we start coding:
1. **MongoDB Hosting:** Will you use **MongoDB Atlas** (free cloud cluster) or a **local MongoDB** installation?
2. **Payment Handling:** Should Phase 1–7 use a **Pay-Later / Pending Booking** flow (real DB status managed by Admin) or do you want to integrate a test-mode payment gateway (like **Razorpay** or **Stripe** test mode) later?
3. **Package Images:** Should we start with curated royalty-free image URLs (Unsplash/Pexels) or add file uploads later (e.g., Cloudinary / local `uploads/`)?
4. **Currency & Region:** Should pricing be in **INR (`₹`)** (fitting "Yatra") or **USD (`$`)**?
