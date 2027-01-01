# TARK SAFETY — Corporate Website & MERN Admin CRUD

Full-stack MERN application (`client/` + `server/`) for **TARK SAFETY** ("Safety Comes First").

## Structure
- `client/`: React + Vite + Tailwind CSS corporate website, catalogue, contact form, Staff Portal (`/staff-login`), and Admin CRUD Dashboard (`/admin-login`).
- `server/`: Node.js + Express + MongoDB (Mongoose) REST API with JWT authentication, role-based access (`admin` / `staff`), and automatic seeding.

## Running Locally

### 1. Backend (`server`)
```bash
cd server
npm install
npm run dev
```
Runs on `http://localhost:5055`. Configure `MONGODB_URI`, `JWT_SECRET`, and `WHATSAPP_NUMBER` in `server/.env`. If MongoDB is not running locally, the server automatically starts with an in-memory fallback store so all public and CRUD endpoints remain testable.

### 2. Frontend (`client`)
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173` with `/api` proxied to `http://localhost:5055`.

## Default Portal Credentials
- **Admin Login** (`/admin-login`): `admin@tarksafety.com` / `Admin@123`
- **Staff Login** (`/staff-login`): `staff@tarksafety.com` / `Staff@123`
