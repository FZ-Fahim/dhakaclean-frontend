# DhakaClean — Smart Waste Collection & Recycling Platform (Frontend)

A full-stack civic waste collection, weighing, payment, and recycling management platform localized for Dhaka (`DNCC` & `DSCC`), built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Better Auth**.

---

## Live Links
- **Frontend:** `<add-your-live-frontend-url>`
- **Backend API:** `<add-your-live-backend-url>`

---

## Key Features

### Public Website
- **Editorial Civic Home Page:** Dynamic active waste categories, live Dhaka service areas, 5-step collection workflow, and recycling awareness guidelines.
- **Services & Waste Categories (`/services`, `/waste-categories`):** Live MongoDB-backed catalog with search, accepted waste examples, per-kg pricing (`BDT`), and detail modals.
- **DhakaClean AI Assistant:** Floating Gemini-powered (`gemini-3.5-flash-lite`) recycling & waste sorting chatbot.

### Role-Based Dashboards
1. **Customer (`/dashboard`):**
   - Summary KPIs, recent requests, and request status overview.
   - 5-step **Request Pickup** wizard (multi-category selection, estimated weights, optional waste photo via Cloudinary, active Dhaka service area & time slot, fee review).
   - **My Requests** (search, filter, sort, status timeline, pre-collection cancellation) and **Payment History** (`/dashboard/payments`) via **SSLCommerz**.
   - **Profile** (`/dashboard/profile`) with profile photo upload.
2. **Operator (`/operator/dashboard`):**
   - Overview KPIs & Recharts analytics.
   - **Assigned Requests** (`/operator/requests`): Confirm pickup schedule (`SCHEDULED`), record actual weights & collection proof (`COLLECTED`), and trigger backend final fee calculation (`AWAITING_PAYMENT`).
   - **Waste Sorting & Recycling** (`/operator/recycling`): Record recyclable vs. non-recyclable weights with validation (`recyclable + non-recyclable = actual`), select a Dhaka recycling center, and mark requests `COMPLETED`.
3. **Admin (`/admin/dashboard`):**
   - 9 KPI cards & MongoDB aggregation charts (monthly requests, monthly revenue, waste by category, recycled vs. non-recycled, status distribution).
   - Full CRUD for **Waste Categories** (`/admin/categories`), **Service Areas** (`/admin/areas`), and **Operators** (`/admin/operators`).
   - **Collection Requests** (`/admin/requests`): Search, filter, approve & assign/reassign operators, or reject with reason.

### Auth, Security & UX
- **Better Auth + MongoDB Adapter + JWT (`Bearer` token):** Email/Password and Google OAuth login, with strict role-based route guards (`/dashboard`, `/operator/dashboard`, `/admin/dashboard`).
- **In-App Notifications:** Persistent MongoDB notifications in the dashboard top bar.
- **Error & Loading States:** Skeleton loaders, custom `404`, `error.tsx`, `/unauthorized`, and `/access-denied` pages.

---

## Tech Stack
- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide Icons, Sonner Toasts
- **Auth:** Better Auth (`better-auth`, MongoDB adapter, JWT plugin)
- **Charts:** Recharts

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_APP_URL=http://localhost:3000

   # Better Auth
   BETTER_AUTH_SECRET=replace_with_a_strong_32_char_random_secret
   BETTER_AUTH_URL=http://localhost:3000
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/dhakaclean?retryWrites=true&w=majority

   # Google OAuth (Callback: http://localhost:3000/api/auth/callback/google)
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Seed demo users (once backend & frontend are running):**
   Send a `POST` request to `http://localhost:3000/api/setup/seed-users` to create the initial Admin, Operator, and Customer accounts.

---

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@dhakaclean.com` | `Admin@1234` |
| **Operator** | `operator@dhakaclean.com` | `Operator@1234` |
| **Customer** | `customer@dhakaclean.com` | `Customer@1234` |
