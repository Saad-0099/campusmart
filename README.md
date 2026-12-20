# CampusMart

A campus marketplace built with Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL and Drizzle ORM.

Live site: https://campusmartt-dun.vercel.app

## Setup

1. Install Node.js 20.12 or newer.
2. Run `npm install`.
3. Create a PostgreSQL database, for example a free one on https://neon.com.
4. Copy `.env.example` to `.env.local` and fill in the values.
5. Run `npm run db:migrate` to create the tables.
6. Run `npm run db:seed` to add test data. **This deletes all existing rows first.**
7. Run `npm run dev` and open http://localhost:3000.

The seed creates `admin@campus.test`, `vendor1@campus.test` to `vendor60@campus.test` and
`buyer1@campus.test` to `buyer500@campus.test`. The password is always `password123`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Build and run the production version (the build reads the database) |
| `npm run lint` | Check the code style |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply the migrations |
| `npm run db:seed` | Delete all rows and add test data |
| `npm test` | Unit tests of the filters, validation, prices and order status |
| `npm run test:e2e` | Chrome registers a buyer, searches, reserves and opens the order |
| `npm run db:performance` | Query speed with and without indexes, N+1, and pagination |
| `npm run test:reserve` | 20 buyers reserve the last unit at the same moment: exactly one succeeds |

## Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public address of the site, used in metadata and the sitemap |
| `DATABASE_URL` | PostgreSQL connection string (secret) |
| `REVALIDATE_SECRET` | Protects `POST /api/revalidate` (secret) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob store for product images (secret, only needed on Vercel) |

Without a Blob token, uploaded images are saved in the `uploads` folder, which is not committed to Git.

The API routes write one JSON line per request, and queries slower than 200 ms are logged.
