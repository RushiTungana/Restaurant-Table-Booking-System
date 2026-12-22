# Table & Thyme — Complete Restaurant Booking Platform (v5)

This ZIP is a **full replacement of the application source** for the existing Render Node.js service. It keeps the existing Express + EJS + MongoDB architecture so the existing Render service and URL can continue to be used. It does not require a new Render service.

## Included features
### Customer
- Premium responsive restaurant discovery with locally stored, AI-generated hero photography.
- Search/filter restaurant listings by city, cuisine, name and area.
- 15 fictional restaurant listings across Hyderabad and Visakhapatnam.
- Menu page with categories, vegetarian labels and chef-special tags.
- Customer registration, login, logout and session persistence in MongoDB.
- Password hashing with bcrypt, normalized email, duplicate-email handling, legacy plaintext password upgrade, and Render proxy cookie support.
- Table reservation request with date, time, guest count, occasion, seating preference, mobile and special requests.
- Booking reference, reservation status, cancellation, customer dashboard.
- Demo checkout options: UPI, Google Pay, PhonePe, card and pay-at-restaurant.
- Downloadable PDF booking invoice/receipt.

### Admin
- Separate admin access at `/admin`, protected by role middleware.
- Admin dashboard with reservation/customer/restaurant KPIs and recent bookings.
- Reservation search/filter and status management: Pending, Confirmed, Awaiting Approval, Checked In, Seated, Completed, Cancelled, No Show.
- Add/hide restaurant listings.
- Add, hide and delete menu items.
- Review moderation (show/hide).
- Customer directory.

## Payment safety
Payment options are **simulations only**. No real UPI intent, bank, card processor or payment gateway is connected. No card credentials are collected. A selected demo payment confirms the booking and generates a `DEMO-...` reference. The PDF explicitly says no real payment was taken. A real payment gateway requires a provider account, server-side order creation, signature verification and webhook handling; it is not included.

## Update the existing GitHub repository
1. Download and extract this ZIP on your computer.
2. Open your existing `Restaurant-Table-Booking-System` GitHub repository.
3. Remove the old tracked project files from the repository (or replace them with every file/folder from this ZIP). Keep the `.git` repository itself; do not delete the GitHub repository.
4. Upload/commit **all** extracted files and folders, including `src`, `public`, `package.json`, `server.js`, `.env.example`, and `README.md`, to the same `main` branch.
5. Push the commit. Since your Render Web Service is connected to this repository/branch with auto-deploy enabled, Render should start a new deployment automatically. If auto-deploy is disabled, use Render → Manual Deploy → Deploy latest commit.
6. Keep the existing Render URL. A successful deploy updates the app behind that same URL; it does not create a new URL.

## Render settings
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Root directory: blank (unless your repo intentionally contains this app in a subfolder).

In Render → Environment, keep the existing valid `MONGODB_URI` and set:
- `NODE_ENV=production`
- `SESSION_SECRET` to a long random secret
- `ADMIN_EMAIL` to the admin email you want
- `ADMIN_PASSWORD` to a strong admin password

The app creates the admin account if the configured email does not exist. If it already exists, the app promotes it to admin but **does not replace its current password**. Use that existing account's password. Never put secrets in GitHub.

## Database safety and existing records
The app does not drop collections or delete existing users/bookings. It adds missing sample restaurant listings and creates sample menu items only if the menu collection is empty. Existing accounts and bookings are intended to remain in the same MongoDB database. Back up Atlas before major schema changes.

## Check after deployment
- Open `/health`; expected JSON includes `ok: true` and `database: connected`.
- Register a new customer and log in/out.
- Log in as admin using the configured admin email and its current password.
- Create a booking, complete the simulated checkout, download the PDF.
- Check that the booking appears in `/admin/bookings` and the customer dashboard.
- Try the menu and review screens.

## Scope / honest limitations
This is a working portfolio application foundation, not a certified commercial restaurant SaaS. It does not yet implement a true interactive floor-plan with atomic table assignment/overlap locking, staff roles, coupon engine, event calendar, email/SMS notifications, live analytics charts, real payment gateway or Spring Boot/MySQL backend. Restaurant names are fictional sample listings and should be replaced with verified partners before commercial use. Test the deployed application before presenting it as production-ready.
