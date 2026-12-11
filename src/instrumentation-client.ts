import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";

// Leave a missing token unset and PostHog uninitialized rather than passing an empty or placeholder key.
const posthogToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();

if (posthogToken) {
  posthog.init(posthogToken, {
    // Same-origin proxy (see next.config.ts rewrites) so the CSP and ad blockers don't drop events.
    api_host: "/ingest",
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes("eu.") ? "https://eu.posthog.com" : "https://us.posthog.com",
    defaults: "2026-08-30",
    // Cookie consent: until someone accepts in the banner, capture without cookies or local storage.
    // Needs "Cookieless server hash mode" turned on in the PostHog project settings.
    opt_out_capturing_by_default: true,
    cookieless_mode: "on_reject",
    // Errors live in Sentry; the Sentry integration below links each one to the PostHog person and replay.
    capture_exceptions: false,
    // Screens show clients' names, addresses and earnings: keep all text out of replays, not just inputs.
    session_recording: { maskTextSelector: "*" },
    // Same for autocaptured clicks: keep which element was clicked, drop its text (e.g. a client's name).
    mask_all_text: true,
    // Server actions and route handlers are same-origin: send the distinct and session ids to them as request headers.
    tracing_headers: [window.location.hostname],
    debug: process.env.NODE_ENV === "development",
  });
} else if (process.env.NODE_ENV === "development") {
  console.error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
  );
}

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // Every trace locally, 10% in production.
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  // Send through our own origin: the CSP only allows 'self' and Supabase, and ad blockers drop sentry.io.
  tunnel: "/monitoring",
  // Session replay is PostHog's job; this only cross-links Sentry issues and PostHog people/replays.
  integrations: posthogToken
    ? [posthog.sentryIntegration({ organization: "itskevinliu", projectId: 4512580830887936, sendExceptionsToPostHog: false })]
    : [],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
