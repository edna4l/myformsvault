# myformsvault

Fresh Next.js baseline for a form product with:

- branded homepage
- dashboard
- public shareable forms
- Prisma-backed PostgreSQL data for leads and submissions
- Supabase browser/server client helpers and session proxy wiring

## Local development

1. Install dependencies:

```bash
npm install
```

2. Add your Supabase connection strings and public key to `.env.local`.

This app expects:

- `DATABASE_URL` for the pooled runtime connection
- `DIRECT_URL` for Prisma CLI schema changes
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. Push the schema to your `myformsvault` schema in Supabase:

```bash
npm run db:setup
```

4. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Supabase client setup

The repo now includes:

- `.env.local` for the Supabase URL, public key, and Postgres connection strings
- browser and server helpers in `utils/supabase/`
- `proxy.ts` to refresh Supabase sessions on requests

Supabase handles the auth/client layer, while Prisma talks to the same Supabase Postgres database for app data.

## Data model

- `Lead`: homepage demo / contact requests
- `Form`: reusable public form configuration
- `FormSubmission`: responses captured from public form pages

## Current database choice

The app now uses Supabase Postgres. Prisma stores the app tables inside a dedicated `myformsvault` database schema so it can share a Supabase project without colliding with tables from your other app.

## Vercel settings

- Framework Preset: `Next.js`
- Root Directory: `.` or blank

## Useful routes

- `/` homepage
- `/dashboard` dashboard overview
- `/dashboard/forms/new` create a new public form
- `/dashboard/forms/[id]` inspect one form and recent submissions
- `/f/[slug]` public form page

## Next step

Keep your Vercel environment variables in sync with `.env.local`, then deploy from GitHub as usual.

## Public demo (no sign-in)

- `/demo` — interactive workspace with fictional sample data
- `/demo?view=templates` — template library
- `/demo?view=vault` — sample household profiles
- `/demo?view=import` — simulated field-label mapping
- `/demo?view=preview&template=school-enrollment-packet` — a sample form

The demo is intentionally separate from the private application. It imports only
local fixtures and React UI helpers; it does not use Supabase, Prisma, application
API endpoints, server actions, real form uploads, publishing, browser storage, or
real household data. Demo drafts live in component memory for the current visit.
The existing private workspace remains available at `/dashboard` through its
existing authentication flow. Sign-in is not a self-service account registration
feature.

A credential-free Preview deployment can build and run the demo without
`DATABASE_URL`; database operations still fail explicitly if attempted, and
private dashboard/developer routes fail closed when their DB/auth configuration
is missing. The login page shows an unavailable-workspace notice in that
environment. Use a separate authorized test database for full private-workspace
testing. Do not copy production database credentials into the guest preview.

Run `npm run test:demo` for fixture, selection, autofill, draft, and isolation checks.
Before deployment, verify the homepage and demo navigation in a signed-out
browser, including mobile; confirm the dashboard and developer routes still
require authentication and private account behavior remains unchanged.
