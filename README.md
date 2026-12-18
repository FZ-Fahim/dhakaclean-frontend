# DhakaClean — Frontend (Next.js + TypeScript + Better Auth)

Smart Waste Collection & Recycling Platform frontend localized for Dhaka.

## Setup
1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_API_URL=http://localhost:5000`
   - `NEXT_PUBLIC_APP_URL=http://localhost:3000`
   - `BETTER_AUTH_SECRET` (32+ char random secret)
   - `BETTER_AUTH_URL=http://localhost:3000`
   - `MONGODB_URI` (same MongoDB database as backend)
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (optional for Google OAuth)
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`
4. Seed demo users (after starting dev server):
   `POST http://localhost:3000/api/setup/seed-users`

## Demo Credentials
- **Admin:** `admin@dhakaclean.com` / `Admin@1234`
- **Operator:** `operator@dhakaclean.com` / `Operator@1234`
- **Customer:** `customer@dhakaclean.com` / `Customer@1234`
