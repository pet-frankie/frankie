import * as Sentry from "@sentry/nextjs";
import { SupabaseClient } from "@supabase/supabase-js";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  integrations: [
    // Forwards browser events posted to /monitoring on to Sentry.
    Sentry.serveTunnelIntegration({ path: "/monitoring" }),
    // Times every Supabase query (patches the class, so the per-request @supabase/ssr clients are covered).
    // Values stay out: query filters and row bodies hold clients' names, addresses and earnings.
    Sentry.supabaseIntegration({ supabaseClient: SupabaseClient, sendOperationData: false }),
  ],
});
