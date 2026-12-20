# Restaurant Table Booking System

A full-stack JavaScript application built with Node.js, Express, MongoDB Atlas, EJS and MVC-style separation.

## Features
- Register and login with session-based authentication
- Browse restaurant information and available booking slots
- Reserve a table by date and one-hour time slot
- Prevent duplicate bookings for the same table/time slot
- View and cancel your own upcoming bookings
- REST endpoints for availability and bookings
- Server-side validation and password hashing

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB

## Local setup
```bash
npm install
cp .env.example .env
# Add your MongoDB connection string and a long session secret to .env
npm run dev
```
Open http://localhost:3000.

## Render deployment
1. Push this repository to GitHub.
2. In Render, create **New > Web Service** and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from `.env.example` in Render's Environment tab.
6. In MongoDB Atlas, allow Render's outbound access as appropriate; for a demo you may temporarily use `0.0.0.0/0` and a strong database password.

## Demo account
Register through the application. There is no hard-coded demo password.

## MVC structure
- `models`: Mongoose schemas
- `controllers`: request handling
- `routes`: page and REST route definitions
- `middleware`: authentication and validation
- `views`: EJS templates
- `public`: CSS and browser JavaScript

## API examples
- `GET /api/availability?date=2026-12-20&time=19:00`
- `POST /api/bookings` (authenticated; JSON body: `date`, `time`, `guests`)
- `GET /api/bookings` (authenticated)

This is a portfolio/learning application. For production use, add email verification, CSRF protection,
rate limiting, monitoring, backups, and a payment provider if deposits are required.

## Render deployment (Node.js 22)

This repository pins the runtime to Node.js 22 using `.node-version` and the `engines` field in `package.json`.

In Render, create a **Web Service** connected to this repository and use:

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Root directory: leave blank

Add these environment variables in Render (never commit real values to GitHub):

- `MONGODB_URI`: your MongoDB Atlas connection string, including the database name `restaurant_booking`. URL-encode special characters in the username or password.
- `SESSION_SECRET`: a long, randomly generated secret.
- `NODE_ENV`: `production`

In MongoDB Atlas, ensure the project's Network Access list permits the Render service to connect. For a temporary demo setup, `0.0.0.0/0` permits connections from any IP; use a strong database password and narrow the rule when practical.

If the service fails to start, inspect the **runtime logs** in Render. A successful build does not necessarily mean the server started or MongoDB connected.
