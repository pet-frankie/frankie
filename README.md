# Frankie

Booking and earnings tracker for pet sitters who work across Rover, Wag and private clients.

## Structure

- `design/` — pen.dev design files (`.pen`)
- `src/` — Next.js app (App Router, TypeScript, Tailwind)

## Develop

```bash
npm install
npm run dev   # http://localhost:3000
```

Deployed on Vercel.

## Database

Data lives in Supabase (connected through the Vercel integration). Sitters sign in with Google (Supabase Auth); every row has a `user_id` and row-level security limits each account to its own data. The app reads on the server and saves through server actions in `src/app/actions.ts`, all as the signed-in user. Without the Supabase keys (preview deploys) it skips sign-in and runs on the sample data in `src/lib/seed.ts`.

- Schema: `supabase/migrations/`
- Sample data: `supabase/seed.sql` (regenerate with `node scripts/build-seed-sql.mts`)
- Give the sample data to the first account: `supabase/claim-sample-data.sql`
- With the database URL in `.env.local`: `node --env-file=.env.local scripts/db-setup.mts` applies both
