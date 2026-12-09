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

Data lives in Supabase (connected through the Vercel integration). The app reads it on the server and saves changes through server actions in `src/app/actions.ts`; without the Supabase keys it falls back to the sample data in `src/lib/seed.ts`.

- Schema: `supabase/migrations/`
- Sample data: `supabase/seed.sql` (regenerate with `node scripts/build-seed-sql.mts`)
- With the database URL in `.env.local`: `node --env-file=.env.local scripts/db-setup.mts` applies both
