# Table & Thyme — Restaurant Table Booking System v4

## Features
- Responsive restaurant discovery, search and city filters.
- 12 fictional portfolio listings for Hyderabad and Visakhapatnam.
- Customer registration, login, logout and session-backed dashboard.
- Bcrypt password hashing, friendly duplicate email handling, legacy plaintext password upgrade.
- Render proxy trust for secure session cookies; MongoDB-backed sessions.
- Table reservations with date, time, guest count, occasion and special requests.
- Reservation cancellation and capacity guard.
- Admin dashboard, booking status management, restaurant add/hide/activate and customer directory.
- Demo checkout UI for UPI, Google Pay, PhonePe, cards and pay-at-restaurant.
- Successful demo checkout confirms reservation and creates a demo reference.
- PDF invoice/receipt download with a clear no-real-payment disclaimer.

## Deploy to your existing Render service
1. Replace the contents of your existing GitHub repository with this ZIP's contents and push to the same branch.
2. Keep the same Render Web Service; it should auto-deploy.
3. Build command: `npm install`; start command: `npm start`; root directory blank.
4. Set `MONGODB_URI`, `SESSION_SECRET`, `NODE_ENV=production`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in Render Environment.
5. Visit `/auth/login` and sign in with the admin email/password you configured.

## Login fixes
- Email is trimmed and normalized to lowercase.
- Duplicate registrations show a friendly message rather than a raw E11000 error.
- Bcrypt passwords are compared correctly; successful login upgrades old plaintext passwords if an earlier version stored them that way.
- `app.set('trust proxy', 1)` enables secure session cookies behind Render's HTTPS proxy.
- Session data is stored in MongoDB collection `sessions`.

## Payment disclaimer
UPI, Google Pay, PhonePe and card are UI simulation choices only. They do not open a real app, connect to a payment gateway, process card details or transfer money. Clicking the simulate button confirms the booking and generates a `DEMO-...` reference. The PDF explicitly says no real money was collected. Do not present it as an actual financial receipt.

## Existing database
The app does not drop or clear MongoDB collections. Existing users and bookings remain. Sample restaurants are seeded only when the restaurants collection is empty. Use a dedicated admin email in Render Environment.

## Important
Restaurant names are fictional portfolio-demo entries, not verified partner venues. Replace them with real verified listings before commercial use. This version has not been security audited or load tested.
