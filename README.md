# Table & Thyme — Restaurant Booking, Menu & Admin Platform v6

A Node.js + Express + EJS + MongoDB application for restaurant discovery, food ordering, table reservations, customer accounts and restaurant administration. This version is designed as a full source replacement for the existing Render service and GitHub repository.

## What's new in v6

### Customer experience
- Customer registration, login and logout.
- One login page for customers and administrators; role-based redirect opens the correct dashboard.
- Restaurant discovery and search by restaurant name, city, cuisine or area.
- 15 sample restaurant listings across Hyderabad and Visakhapatnam.
- 51 menu items with Indian favourites as the majority, plus American and international dishes.
- Indian rupee (₹) prices on every menu item.
- Menu search by dish name, category or description; category filters.
- Locally stored food-photo assets for menu cards and restaurant photography; no external image hotlinks.
- Customer dashboard with menu discovery, reservations and food-order history.
- Place food orders with quantity selection; track order status.
- Reserve a table with date, time, guest count, occasion, seating preference, mobile number and special requests.
- Booking reference and booking confirmation.
- Customer can download reservation invoice PDFs and food-order receipt PDFs.
- Customer can cancel eligible pending/confirmed reservations.
- Reviews and ratings per restaurant.

### Administrator experience
- Protected admin dashboard at `/admin`.
- Admin can use the same `/auth/login` page; a user with the `admin` role is redirected to `/admin`.
- Overview KPIs: bookings, today's bookings, pending, confirmed, completed, cancelled, expired, customers, restaurants, menu items and food orders.
- Booking management: search by booking ID/customer/email, filter by status, and update statuses (Pending, Confirmed, Awaiting Approval, Checked In, Seated, Completed, Cancelled, No Show, Expired).
- Food-order management: view customer orders and update Placed, Accepted, Preparing, Ready, Completed, Cancelled or Expired.
- Menu management: add dishes, edit dish details and ₹ prices, show/hide dishes, delete dishes.
- Restaurant management: add/edit restaurant details and capacity, activate/hide listings.
- Customer management: edit name, email and phone; enable/disable customer accounts.
- Reviews moderation: show/hide reviews.

### Payment handling
- Reservation checkout presents UPI, Google Pay, PhonePe, card and pay-at-restaurant choices.
- Online payment selection is simulated only. It does not open a real UPI app, process a card or charge money.
- Food orders are pay-at-restaurant by default.
- PDFs clearly identify simulated payments / payment due. No real payment gateway is connected.

## Technology
- Node.js 22
- Express 4
- EJS templates
- MongoDB + Mongoose
- MongoDB-backed express sessions
- bcryptjs password hashing
- PDFKit PDF invoices and receipts
- Responsive CSS and local image assets

## Run locally

1. Install Node.js 22.
2. Create a MongoDB database (MongoDB Atlas is supported).
3. Copy `.env.example` to `.env`.
4. Fill in `MONGODB_URI`, `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
5. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:10000`.

## Admin login

The admin account is provisioned from environment variables on application startup:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use-a-strong-password
```

Open `/auth/login` and sign in using those credentials. If that email already exists as a customer, the startup routine promotes that account to the admin role but deliberately does not replace its existing password. If the account already exists, use its current password. Never put production credentials in GitHub.

## Deploy as an update to the same Render service

1. Download and extract this ZIP.
2. Open the same GitHub repository currently connected to your Render service.
3. Replace the old project files with **all** files and folders from this ZIP. Keep the GitHub repository itself and keep the app files at the repository root.
4. Commit and push to the same branch (usually `main`).
5. If Render auto-deploy is enabled, it should deploy the new commit to the existing service. If not, choose **Manual Deploy → Deploy latest commit** in Render.
6. Keep the existing Render URL and the same valid MongoDB Atlas database connection.

Render settings:
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Root directory: blank (unless your repository deliberately keeps the app inside a subfolder).

Required Render environment values:
- `MONGODB_URI` — keep the existing working MongoDB Atlas connection string.
- `NODE_ENV=production`
- `SESSION_SECRET` — a long random secret.
- `ADMIN_EMAIL` — the administrator email.
- `ADMIN_PASSWORD` — a strong password when creating the initial admin account.

After deployment, open `/health`. It should return `ok: true` and `database: connected`.

## Existing data and safe replacement

- Do not delete the GitHub repository; replace its tracked source files.
- Do not delete your MongoDB Atlas database or collections.
- Existing user accounts and reservation records are retained in the same database.
- The seed routine adds any missing sample restaurants and updates their local image paths.
- The seed routine adds or refreshes the 51 supplied menu items and hides old sample menu records that are not part of the new menu list. It does not drop the menu collection.
- Existing admin accounts are not given a new password automatically.
- Back up MongoDB Atlas before deployment.

## Important limitations

This is a portfolio-ready application foundation, not a certified commercial restaurant SaaS. Restaurant listings are sample/fictional listings, not verified business partners. The current availability check uses capacity per restaurant/time slot; it is not yet an atomic seat-by-seat floor-plan allocation system. It does not yet include a real payment gateway, real-time email/SMS provider, staff-role hierarchy, advanced coupon engine, or a live commercial POS integration. Test all workflows on your own Render service and MongoDB database before using it with real customers.
