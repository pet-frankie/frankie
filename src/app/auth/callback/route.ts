import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { logToPostHog } from "@/lib/posthog-logs";

/** Google sends the user back here; trade the one-time code for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      logToPostHog("Sign-in completed", { route: "/auth/callback" });
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
    logToPostHog("Sign-in code exchange failed", { route: "/auth/callback", status: error.status ?? 0 }, "warn");
  } else {
    logToPostHog("Sign-in callback missing code", { route: "/auth/callback" }, "warn");
  }
  return NextResponse.redirect(`${origin}/login?error=signin`);
}
