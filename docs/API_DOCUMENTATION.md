# Disney Yatra — REST API Documentation

**Base URL (Development):** `http://localhost:5000/api`  
**Content-Type:** `application/json`

## Authentication Header

Protected routes require a JSON Web Token (JWT) sent in the `Authorization` header:

```text
Authorization: Bearer <your_jwt_token>
```

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Optional status message",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

### Common HTTP Status Codes
- `200 OK` — Request succeeded
- `201 Created` — New resource created
- `400 Bad Request` — Validation failed / invalid input
- `401 Unauthorized` — Missing, invalid, or expired JWT
- `403 Forbidden` — Logged in, but missing required role/ownership
- `404 Not Found` — Resource does not exist
- `409 Conflict` — Duplicate record (e.g., email already registered or duplicate review)
- `500 Internal Server Error` — Unexpected server error

---

## 1. Health Check

### `GET /api/health`
- **Purpose:** Verify the Express server and MongoDB connection are running.
- **Auth:** Public
- **Response (`200`):**
```json
{
  "success": true,
  "message": "Disney Yatra API is running"
}
```

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Purpose:** Register a new customer account (always assigns `role: "customer"`).
- **Auth:** Public
- **Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "StrongPassword123",
  "phone": "+91 9876543210"
}
```
- **Response (`201`):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "<jwt_token>",
    "user": {
      "_id": "66d1a1000000000000000001",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "phone": "+91 9876543210",
      "role": "customer"
    }
  }
}
```

### `POST /api/auth/login`
- **Purpose:** Authenticate an existing user and return a JWT.
- **Auth:** Public
- **Request Body:**
```json
{
  "email": "aarav@example.com",
  "password": "StrongPassword123"
}
```
- **Response (`200`):** Same structure as `/register`.

### `GET /api/auth/me`
- **Purpose:** Get the currently logged-in user's profile.
- **Auth:** Required (`customer` or `admin`)
- **Response (`200`):**
```json
{
  "success": true,
  "data": {
    "_id": "66d1a1000000000000000001",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "phone": "+91 9876543210",
    "role": "customer",
    "createdAt": "2026-12-30T08:00:00.000Z"
  }
}
```

### `PATCH /api/auth/me`
- **Purpose:** Update the logged-in user's own profile (`name`, `phone`). Cannot change `role` or `email` here.
- **Auth:** Required (`customer` or `admin`)
- **Request Body:**
```json
{
  "name": "Aarav K. Sharma",
  "phone": "+91 9876500000"
}
```
- **Response (`200`):** Updated user object.

---

## 3. Tour Packages (`/api/packages`)

### `GET /api/packages`
- **Purpose:** Browse active packages with search, filters, sorting, and pagination.
- **Auth:** Public
- **Query Parameters (all optional):**
  - `search` — Keyword matching title, destination, or country
  - `category` — `Family`, `Adventure`, `Honeymoon`, `Heritage`, `Beach`, `Hill Station`
  - `minPrice` / `maxPrice` — Numeric price range
  - `maxDays` — Maximum duration in days
  - `featured` — `true` to get featured packages only
  - `sort` — `price_asc`, `price_desc`, `rating_desc`, `newest`
  - `page` (default `1`), `limit` (default `9`)
- **Response (`200`):**
```json
{
  "success": true,
  "data": {
    "packages": [
      {
        "_id": "66d1b2000000000000000010",
        "title": "Emerald Kerala Backwaters",
        "slug": "emerald-kerala-backwaters",
        "destination": "Munnar & Alleppey",
        "category": "Family",
        "durationDays": 5,
        "pricePerPerson": 18999,
        "averageRating": 4.8,
        "reviewCount": 12,
        "images": ["https://images.example.com/kerala-1.jpg"],
        "isFeatured": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 9,
      "total": 18,
      "totalPages": 2
    }
  }
}
```

### `GET /api/packages/:slug`
- **Purpose:** Fetch full details of a single active package by its URL slug **or** MongoDB ObjectId (including itinerary, inclusions, exclusions, and available dates).
- **Auth:** Public
- **Response (`200`):** Full package object.

### `POST /api/packages`
- **Purpose:** Create a new tour package.
- **Auth:** Admin only
- **Request Body:** Package fields (`title`, `destination`, `country`, `category`, `durationDays`, `pricePerPerson`, `maxGroupSize`, `description`, `highlights`, `inclusions`, `exclusions`, `itinerary`, `images`, `availableDates`, `isFeatured`, `isActive`). `slug` is auto-generated from `title` if omitted.
- **Response (`201`):** Created package object.

### `PUT /api/packages/:id`
- **Purpose:** Update an existing package by ID.
- **Auth:** Admin only
- **Response (`200`):** Updated package object.

### `DELETE /api/packages/:id`
- **Purpose:** Delete a package (or reject with `409` if bookings reference it, prompting admin to set `isActive: false`).
- **Auth:** Admin only
- **Response (`200`):**
```json
{
  "success": true,
  "message": "Package deleted successfully"
}
```

---

## 4. Bookings (`/api/bookings`)

### `POST /api/bookings`
- **Purpose:** Create a new booking for a package. Backend verifies package is active, validates `travelersCount <= maxGroupSize`, snapshots `pricePerPerson`, and computes `totalPrice`.
- **Auth:** Required (`customer` or `admin`)
- **Request Body:**
```json
{
  "packageId": "66d1b2000000000000000010",
  "travelDate": "2027-01-15",
  "travelersCount": 2,
  "contactName": "Aarav Sharma",
  "contactEmail": "aarav@example.com",
  "contactPhone": "+91 9876543210",
  "specialRequests": "Vegetarian meals preferred"
}
```
- **Response (`201`):**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "66d1c3000000000000000101",
    "bookingCode": "DY-2027-0042",
    "package": "66d1b2000000000000000010",
    "travelDate": "2027-01-15T00:00:00.000Z",
    "travelersCount": 2,
    "pricePerPersonSnapshot": 18999,
    "totalPrice": 37998,
    "bookingStatus": "pending",
    "paymentStatus": "pending"
  }
}
```

### `GET /api/bookings/my`
- **Purpose:** List all bookings belonging to the logged-in user (populated with basic package info).
- **Auth:** Required (`customer` or `admin`)
- **Response (`200`):** Array of booking objects sorted newest first.

### `GET /api/bookings/:id`
- **Purpose:** Get details of a single booking. Allowed only if the booking belongs to the logged-in user **or** the user is an `admin`.
- **Auth:** Required (Owner or Admin)
- **Response (`200`):** Booking object with populated `package` and `user` (without password).

### `PATCH /api/bookings/:id/cancel`
- **Purpose:** Cancel the logged-in user's own booking (only allowed when status is `pending` or `confirmed`).
- **Auth:** Required (Owner or Admin)
- **Response (`200`):** Updated booking with `bookingStatus: "cancelled"`.

---

## 5. Reviews (`/api/reviews`)

### `GET /api/reviews/package/:packageId`
- **Purpose:** Get all **approved** reviews for a specific package (populated with reviewer `name`). Pending and rejected reviews are hidden from public view.
- **Auth:** Public
- **Response (`200`):** Array of approved reviews sorted newest first.

### `POST /api/reviews`
- **Purpose:** Submit a new review for a package (requires a **completed** booking for that package; 1 review per user per package). New reviews start with `status: "pending"` and do not affect package rating until approved by an admin.
- **Auth:** Required (`customer` or `admin`)
- **Request Body:**
```json
{
  "packageId": "66d1b2000000000000000010",
  "rating": 5,
  "comment": "Wonderful houseboat experience and smooth hotel transfers!"
}
```
- **Response (`201`):** Created review object (`status: "pending"`).

### `PUT /api/reviews/:id`
- **Purpose:** Edit the logged-in user's own review. Resets `status` to `"pending"` for re-moderation and recalculates package rating.
- **Auth:** Required (Owner only)
- **Request Body:**
```json
{
  "rating": 4,
  "comment": "Updated comment after reflecting on the trip."
}
```
- **Response (`200`):** Updated review object (`status: "pending"`).

### `DELETE /api/reviews/:id`
- **Purpose:** Delete a review. Allowed for the review author or an admin. Triggers package rating recalculation.
- **Auth:** Required (Owner or Admin)
- **Response (`200`):** `{ "success": true, "message": "Review deleted successfully" }`

---

## 6. Inquiries (`/api/inquiries`)

### `POST /api/inquiries`
- **Purpose:** Submit a contact message or custom trip inquiry.
- **Auth:** Public (if a valid JWT is sent, `user` ID is linked automatically)
- **Request Body:**
```json
{
  "name": "Priya Patel",
  "email": "priya@example.com",
  "phone": "+91 9123456780",
  "subject": "Custom 7-day family trip to Rajasthan",
  "message": "We are a family of 6 planning a trip in March."
}
```
- **Response (`201`):** Created inquiry object (`status: "new"`).

---

## 7. Admin Management (`/api/admin`)

> **All `/api/admin/*` endpoints require a valid JWT AND `role: "admin"`.**

### `GET /api/admin/stats`
- **Purpose:** Fetch live summary metrics for the Admin Dashboard overview cards.
- **Response (`200`):**
```json
{
  "success": true,
  "data": {
    "totalPackages": 18,
    "totalBookings": 42,
    "pendingBookings": 7,
    "totalUsers": 65,
    "newInquiries": 4,
    "confirmedRevenue": 485000,
    "bookingStatusCounts": {
      "pending": 7,
      "confirmed": 20,
      "cancelled": 5,
      "completed": 10
    }
  }
}
```

### `GET /api/admin/packages`
- **Purpose:** List all packages (including inactive drafts) with pagination (`?page=1&limit=20`).

### `GET /api/admin/bookings`
- **Purpose:** List all bookings with optional `?status=pending` filter and pagination (`?page=1&limit=20`).

### `PATCH /api/admin/bookings/:id/status`
- **Purpose:** Update a booking's `bookingStatus` and/or `paymentStatus`. Enforces valid booking status transitions:
  - `pending` → `confirmed` or `cancelled`
  - `confirmed` → `completed` or `cancelled`
  - `completed` → *(terminal, no transitions allowed)*
  - `cancelled` → *(terminal, no transitions allowed)*
  - `paymentStatus` is validated separately against `["pending", "paid", "refunded"]`.
- **Request Body:**
```json
{
  "bookingStatus": "confirmed",
  "paymentStatus": "paid"
}
```
- **Response (`200`):** Updated booking object (`400` on invalid status or disallowed transition).

### `GET /api/admin/users`
- **Purpose:** List all registered users (excluding password hashes) with pagination.

### `GET /api/admin/inquiries`
- **Purpose:** List all customer inquiries with optional `?status=new` filter and pagination.

### `PATCH /api/admin/inquiries/:id/status`
- **Purpose:** Update an inquiry's status (`new`, `in_progress`, `resolved`).
- **Request Body:**
```json
{
  "status": "resolved"
}
```
- **Response (`200`):** Updated inquiry object.

### `GET /api/admin/reviews`
- **Purpose:** List all reviews (pending, approved, rejected) with optional `?status=pending` filter and pagination (`?page=1&limit=20`).

### `PATCH /api/admin/reviews/:id/status`
- **Purpose:** Moderate a review (`pending`, `approved`, `rejected`) and automatically recalculate the package's `averageRating` and `reviewCount` (counting **approved** reviews only).
- **Request Body:**
```json
{
  "status": "approved"
}
```
- **Response (`200`):** Updated review object.
