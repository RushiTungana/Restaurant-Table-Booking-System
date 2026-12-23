# FoodSpot — Restaurant Discovery, Ordering & Table Booking

FoodSpot is a Node.js, Express, EJS and MongoDB web application for restaurant discovery, menu browsing, cart-based food orders, table reservations, customer accounts and administrator operations.


Live Preview -Link Here:  https://restaurant-table-booking-system-9eak.onrender.com

## Included features

- Customer registration and login with bcrypt password hashing, duplicate-email handling and role-based redirects.
- Administrator login through environment-provisioned credentials (never displayed on public pages).
- 15 seeded restaurant listings across Hyderabad and Visakhapatnam with separate local restaurant images.
- 14 curated menu dishes with individually verified matching local food images; INR pricing.
- Restaurant discovery cards with a displayed average cost for two; simplified menu page without search/category controls.
- Cart: add dishes, change quantities, remove items and place an order containing multiple dishes.
- Customer dashboard: reservations, food orders, status tracking and downloadable PDF receipts/invoices.
- Table reservations with date, time, guest count, seating preference, occasion and special requests.
- Reservation status lifecycle and downloadable PDF reservation invoices.
- Payment-method display for UPI / Google Pay / PhonePe / cards / pay-at-restaurant where shown in the booking flow. Online payment is not processed; no real payment gateway or money transfer is connected. Food orders are payable at the restaurant.
- Admin dashboard and management pages for bookings, food orders, restaurants, menu/prices, customers, reviews and customer support tickets.
- Admin can edit order totals/payment/status and delete orders; edit/disable/delete customer accounts (with associated records); hide/show/delete reviews; and manage support ticket status.
- MongoDB-backed sessions, secure HTTP-only cookies, Helmet headers, basic authentication request throttling and proxy-aware origin validation for Render.

## Technology

- Node.js 22, Express 4, EJS
- MongoDB Atlas + Mongoose
- bcryptjs, express-session, connect-mongo
- PDFKit for downloadable invoices

## Run locally

1. Install Node.js 22.
2. Create a MongoDB database.
3. Copy `.env.example` to `.env` and set the values.
4. Run `npm install` then `npm start`.
5. Open `http://localhost:10000`.

## Required environment variables

```env
NODE_ENV=production
PORT=10000
MONGODB_URI=your_mongodb_atlas_connection_string
SESSION_SECRET=use_a_long_random_secret_at_least_32_characters
ADMIN_EMAIL=your_admin_login_email
ADMIN_PASSWORD=your_strong_admin_password
```

The admin account is created or synchronized from `ADMIN_EMAIL` and `ADMIN_PASSWORD` on startup. Set these values in Render → your existing service → Environment. The administrator credentials are not placed in templates or exposed on the website. Do not commit `.env` or real credentials to GitHub.

## Deploy to the existing Render service

1. Back up your MongoDB Atlas database first.
2. Keep the same GitHub repository and branch connected to Render.
3. Replace the repository's old application files with every file and folder in this ZIP. Keep `package.json` and `server.js` at the repository root.
4. Commit and push to the same branch.
5. With Render Auto-Deploy enabled, Render deploys the new commit to the existing service. The existing `*.onrender.com` URL remains unchanged. This is still a new deployment/release, not a no-deploy hot update.
6. Keep your existing valid `MONGODB_URI`, set `NODE_ENV`, `SESSION_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Render Environment, then verify `/health` and test registration, login, cart, booking and admin flows.

Render settings: Build Command `npm install`; Start Command `npm start`; Node runtime; Root Directory blank when files are at repository root.

## Data safety

Restaurant and menu seed routines update/add catalogue records; they do not drop collections. The menu seed makes only the 14 curated, image-matched dishes available; other previously seeded menu records are marked unavailable, not deleted. Customer accounts, bookings and orders remain in the same MongoDB database when the same `MONGODB_URI` is retained. Do not delete the Atlas database or change the connection string if you want to preserve existing records. Back up before deploying.

## Important production notes

This source is a portfolio application foundation and has not been independently penetration-tested or load-tested. Restaurant listings are sample catalogue entries, not verified partner businesses. The booking capacity check is a basic slot-capacity check and is not an atomic physical-table allocation engine. The app does not connect to a real payment processor, UPI app, SMS/email provider, or commercial POS. Do not represent simulated payment selection as money received. Before public commercial use, add synchronised CSRF tokens, distributed rate limiting, email verification/password reset, audit logs, monitoring, formal privacy/terms, backups and professional security review.

## Admin account setup (Render)

The admin account is provisioned and synchronized at server startup from the Render environment variables. In **Render → your FoodSpot service → Environment**, set:

- `ADMIN_EMAIL` to `Admin@gmail.com`
- `ADMIN_PASSWORD` to the password you chose for the administrator account

Save the environment changes and redeploy the service. The app will create the administrator account if it does not exist, or update the existing account's password and admin role on startup. Do not commit real passwords, `.env` files, MongoDB credentials, or session secrets to GitHub. The `.env.example` file intentionally contains no real password.
