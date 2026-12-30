# Disney Yatra — Interview Preparation Guide

A beginner-friendly guide to explain every architectural and security decision in **Disney Yatra** clearly during interviews.

---

## 1. Project Architecture (Elevator Pitch)

"Disney Yatra is a full-stack MERN travel booking platform. The **React + Vite + Tailwind** frontend communicates over REST JSON APIs with a **Node.js + Express** backend, which validates requests, enforces JWT + role-based authentication, calculates booking prices safely on the server, and persists data in **MongoDB Atlas** using **Mongoose**."

---

## 2. Why MERN?

- **Single language (JavaScript)** across frontend and backend speeds up development and reduces context switching.
- **JSON everywhere:** MongoDB documents, Express APIs, and React state all speak JSON naturally.
- **Modular ecosystem:** Express for clean REST middleware, Mongoose for schemas/validation/aggregation, React + Vite for fast component-based UIs.

---

## 3. Authentication vs. Authorization

- **Authentication (`401 Unauthorized`) — "Who are you?"**  
  Verified by `protect` middleware (`server/middleware/authMiddleware.js`). It reads `Authorization: Bearer <token>`, verifies the JWT signature with `JWT_SECRET`, loads the user from MongoDB, and attaches `req.user`.
- **Authorization (`403 Forbidden`) — "Are you allowed to do this?"**  
  Two layers:
  1. **Role check:** `authorizeRoles("admin")` protects all `/api/admin/*` and package mutation endpoints.
  2. **Ownership check:** Inside booking/review controllers, we verify `resource.user.toString() === req.user._id.toString()` unless the user is an admin.

---

## 4. JWT & bcrypt

- **bcrypt:** One-way password hashing with a random salt (`saltRounds = 10`). Even identical passwords produce different hashes. Handled automatically inside Mongoose's `pre("save")` hook, and `password` has `select: false` so it's never accidentally leaked.
- **JWT (`HEADER.PAYLOAD.SIGNATURE`):** Stateless signed badge issued on login/register containing `{ userId, role }`. The payload is Base64-encoded (not encrypted), so we never put passwords in it. If someone tampers with the role, `jwt.verify()` rejects the signature.

---

## 5. MongoDB Relationships & Indexes

- **Embedded subdocuments:** `itinerary`, `highlights`, `inclusions`, `exclusions` live directly inside `Package` because they belong to one package and load together.
- **Referenced `ObjectId`s:** `Booking` and `Review` reference `User` and `Package` because they grow independently.
- **Key Indexes:**
  - Unique `users.email` (fast login, prevents duplicates)
  - Unique `packages.slug` (fast URL lookups)
  - Unique compound `reviews.{ user: 1, package: 1 }` (1 review per user per package)
  - Compound indexes on `bookings.{ user, createdAt }`, `reviews.{ package, status, createdAt }`, `packages.{ isActive, category, pricePerPerson }`

---

## 6. Server-Side Price Calculation & Snapshots

- The frontend shows an *estimate* for UX only and sends **no price fields** to `POST /api/bookings`.
- The backend queries `Package.pricePerPerson`, computes `totalPrice = pricePerPerson * travelersCount`, and stores both `pricePerPersonSnapshot` and `totalPrice`.
- **Why?** Prevents client tampering (`₹1` attacks) and preserves historical booking totals if the admin updates package prices later.

---

## 7. Booking Status State Machine

Allowed transitions enforced in `adminController.js`:
- `pending` → `confirmed`, `cancelled`
- `confirmed` → `completed`, `cancelled`
- `completed` / `cancelled` → terminal (no transitions allowed)

`paymentStatus` (`pending`, `paid`, `refunded`) is validated separately to keep the Pay-Later workflow clean without needing a payment gateway yet.

---

## 8. Review Moderation & Aggregation

- Only customers with a `completed` booking for that package can submit a review (`403` otherwise).
- New and edited reviews start/reset with `status: "pending"`.
- Public `GET /api/reviews/package/:packageId` returns `status: "approved"` only.
- `recalculatePackageRating()` runs a MongoDB aggregation pipeline (`$match` `{ package, status: "approved" }` → `$group` `$avg` & `$sum`) to update `Package.averageRating` and `Package.reviewCount`.

---

## 9. React Performance, Context & Axios Interceptors

- **Route-based Code Splitting:** `React.lazy()` + `Suspense` split customer and admin pages into separate chunks so initial load stays small.
- **Context API (`AuthContext`):** Shares `user`, `token`, `login`, `register`, `logout`, and `updateProfile` cleanly without prop drilling.
- **Axios Interceptors (`api.js`):** Automatically attaches the JWT `Bearer` header and handles `401` globally by emitting `dy:unauthorized` to clear stale tokens.
- **SPA Fallback (`client/vercel.json`):** Rewrites all routes to `index.html` so refreshing deep React Router URLs works in production.

---

## 10. Top Project-Specific Interview Questions & Short Answers

1. **Q: How do you stop a user from registering as an admin?**  
   *A:* In `authController.registerUser`, we explicitly hardcode `role: "customer"` and ignore any `role` field sent in `req.body`.
2. **Q: Why isn't `AdminRoute` in React enough to protect admin pages?**  
   *A:* Frontend code runs in the user's browser and can be bypassed. `AdminRoute` improves UX, while Express middleware (`protect` + `authorizeRoles("admin")`) enforces real security.
3. **Q: What happens if an admin deletes a package that customers already booked?**  
   *A:* `DELETE /api/packages/:id` checks `Booking.exists({ package: id })` and returns `409 Conflict`, instructing the admin to soft-delete it via `isActive: false` instead.
4. **Q: How does `GET /api/admin/stats` stay fast?**  
   *A:* It runs independent `countDocuments()` and aggregation pipelines concurrently using `Promise.all()`.
5. **Q: Why is your seed script idempotent?**  
   *A:* It checks for existing `slug` (packages) and `email` (admin) before inserting, never deletes existing records, and reads optional admin credentials strictly from environment variables.
