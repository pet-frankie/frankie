import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/config";
import { LANDING_PAGE_ON } from "@/lib/site";

// Only the signed-in app needs a session. Everything else (landing, legal, 404s) is public.
const APP_ROUTES = ["/dashboard", "/earnings", "/clients", "/import", "/account", "/api"];

/** Keeps the Supabase session fresh and sends signed-out visitors to /login. */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // Landing page offline: "/" goes to sign-in, or to the dashboard once signed in.
  const landingOff = path === "/" && !LANDING_PAGE_ON;
  if (!supabaseConfigured) return landingOff ? NextResponse.redirect(new URL("/dashboard", request.url)) : NextResponse.next();

  const isPublic = !APP_ROUTES.some((r) => path === r || path.startsWith(`${r}/`));
  // Public pages don't need the session (keeps the landing page fast); /login does, to skip it when signed in.
  if (isPublic && !path.startsWith("/login") && !landingOff) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (landingOff) return NextResponse.redirect(new URL(user ? "/dashboard" : "/login", request.url));
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (user && path === "/login") return NextResponse.redirect(new URL("/dashboard", request.url));
  return response;
}

export const config = {
  // monitoring = Sentry tunnel; signed-out visitors' errors must still get through.
  // ingest = PostHog reverse proxy; analytics requests must not be redirected to /login.
  matcher: ["/((?!monitoring|ingest|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
