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
