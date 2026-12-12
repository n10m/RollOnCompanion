<<<<<<< HEAD
# RollOn Companion

**RollOn Companion** is a full-stack personalised underarm-care assistance and customer-experience platform inspired by customer research on **Mosaic Wellness's Be Bodywise Underarm Roll-On**.

It helps customers understand underarm care needs, distinguish verified product capabilities from unverified expectations, learn proper application practices, track daily experience metrics, and submit structured feedback—while giving administrators real-time analytics and database-driven product catalog control.

---

## Core Architecture & Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts, React Router v6
- **Backend:** Node.js, Express.js, TypeScript, Zod validation, JWT (`HttpOnly` cookie + Bearer support), bcryptjs, Helmet, CORS, express-rate-limit
- **Database:** PostgreSQL + Prisma ORM
- **Testing:** Vitest + Supertest

---

## Project Structure

```text
RollonCompanion/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── app.test.ts
│       ├── config/env.ts
│       ├── lib/prisma.ts
│       ├── middleware/
│       │   ├── auth.ts
│       │   ├── errorHandler.ts
│       │   └── rateLimit.ts
│       ├── services/
│       │   ├── recommendationEngine.ts
│       │   └── recommendationEngine.test.ts
│       ├── routes/
│       │   ├── auth.routes.ts
│       │   ├── profile.routes.ts
│       │   ├── assessment.routes.ts
│       │   ├── recommendation.routes.ts
│       │   ├── product.routes.ts
│       │   ├── experience.routes.ts
│       │   ├── feedback.routes.ts
│       │   └── admin.routes.ts
│       └── utils/
│           ├── domainConstants.ts
│           └── sanitize.ts
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── types/index.ts
        ├── lib/
        │   ├── api.ts
        │   └── constants.ts
        ├── context/
        │   ├── AuthContext.tsx
        │   └── ToastContext.tsx
        ├── components/
        │   ├── layout/
        │   │   ├── AdminLayout.tsx
        │   │   ├── CustomerLayout.tsx
        │   │   ├── ProtectedRoute.tsx
        │   │   └── PublicNavbar.tsx
        │   └── ui/
        │       ├── Badge.tsx
        │       ├── Button.tsx
        │       ├── Card.tsx
        │       ├── ConfirmDialog.tsx
        │       ├── EmptyState.tsx
        │       ├── Modal.tsx
        │       ├── PageTransition.tsx
        │       └── Skeleton.tsx
        └── pages/
            ├── LandingPage.tsx
            ├── LoginPage.tsx
            ├── RegisterPage.tsx
            ├── ProductGuidePage.tsx
            ├── customer/
            │   ├── AssessmentPage.tsx
            │   ├── CustomerDashboardPage.tsx
            │   ├── ExperienceTrackerPage.tsx
            │   └── FeedbackCentrePage.tsx
            └── admin/
                ├── AdminAnalyticsPage.tsx
                ├── AdminFeedbackPage.tsx
                └── AdminProductsPage.tsx
```

---

## Setup & Installation Instructions

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 15+ running locally or remotely

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the repository root AND `backend/.env` (Prisma CLI reads `backend/.env` when running inside `backend/`):

```bash
cp .env.example .env
cp .env.example backend/.env
```

Update `DATABASE_URL` with your PostgreSQL credentials, plus `JWT_SECRET` and seed account credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, etc.).

### 3. Install Dependencies

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 4. Database Setup, Migrations & Seeding

Ensure your target PostgreSQL database exists (e.g., `rollon_companion`), then run:

```bash
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 5. Run Development Servers

Start both the Express API (`http://localhost:5000`) and Vite React app (`http://localhost:5173`):

```bash
npm run dev
```

### 6. Build & Test

```bash
npm run build
npm test
```

---

## API Documentation Summary

### Solution Tools (Customer-Facing)
- `GET /api/assistant/guides` / `GET /api/assistant/guides/:issueKey` — Step-by-step application guides for slow drying, clothing stains, watery consistency, stickiness, and body odour
- `POST /api/suitability/evaluate` / `GET /api/suitability/history` — Evaluate customer requirements strictly against verified DB product capabilities
- `GET /api/care-guide/me` / `POST /api/care-guide/generate` — Generate and persist 6-part actionable Personalised Care Guides
- `GET /api/solver/problems` / `POST /api/solver/solve` / `GET /api/solver/history` — Interactive diagnostic Problem Solver
- `GET /api/compare` — Product & category comparison matrix (Deodorant vs Antiperspirant, Pigmentation vs Odour, Format characteristics, Verified DB catalog)
- `GET|POST /api/improvements` / `PUT|DELETE /api/improvements/:id` — Record and track troubleshooting outcomes (`IMPROVED`, `PARTIALLY_IMPROVED`, `NO_CHANGE`, `WORSENED`)

### Health & Public
- `GET /api/health` — API health check
- `GET /api/products` — List active products with verified/unverified capabilities and FAQs
- `GET /api/products/:slug` — Get single active product guide

### Authentication
- `POST /api/auth/register` — Register customer account (`fullName`, `email`, `password`)
- `POST /api/auth/login` — Authenticate customer or admin (sets HttpOnly JWT cookie + returns token)
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Fetch authenticated user, profile, and assessment status

### Customer Workspace (`CUSTOMER` Role Required)
- `GET /api/profile` / `PUT /api/profile` — View & update customer profile
- `GET /api/assessments/me` — Retrieve saved onboarding assessment & recommendation
- `PUT /api/assessments/me` (or `POST`) — Save/update assessment & generate rule-based recommendation
- `GET /api/recommendations/me` / `POST /api/recommendations/me/regenerate` — Retrieve or recompute guidance
- `GET /api/experiences` (`?startDate=&endDate=`) — List customer's experience logs + averages
- `POST /api/experiences` — Create daily experience log
- `PUT /api/experiences/:id` — Update customer-owned experience log
- `DELETE /api/experiences/:id` — Delete customer-owned experience log
- `GET /api/feedback` — List customer's submitted feedback
- `POST /api/feedback` — Submit feedback with ratings, issue tags, and suggestions

### Admin Portal (`ADMIN` Role Required)
- `GET /api/admin/analytics` (`?scope=all|actual|sample`) — KPI overview, 5 chart datasets, recurring complaint insights
- `GET /api/admin/feedback` (`?search=&issue=&rating=&status=&scope=&startDate=&endDate=`) — Filterable feedback list
- `PATCH /api/admin/feedback/:id` — Update feedback status, sentiment, category, and admin response notes
- `GET /api/admin/categories` / `POST /api/admin/categories` — Manage feedback categories
- `GET /api/admin/products` / `POST /api/admin/products` / `PUT /api/admin/products/:id` — Manage catalog products
- `POST /api/admin/products/:id/capabilities` / `PUT /api/admin/capabilities/:capId` / `DELETE /api/admin/capabilities/:capId` — Manage capability verification flags
- `POST /api/admin/products/:id/faqs` / `PUT /api/admin/faqs/:faqId` / `DELETE /api/admin/faqs/:faqId` — Manage product FAQs
- `GET /api/admin/activity` — Recent administrator audit log
=======
# RollOnCompanion
>>>>>>> ae19aeabf827f055e25583a66fa03a78f3b7a667
