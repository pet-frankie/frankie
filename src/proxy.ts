import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/config";

// Marketing and legal pages are open to everyone; everything else is the app.
const PUBLIC_EXACT = ["/", "/sitemap.xml", "/robots.txt"];
const PUBLIC_PREFIXES = ["/login", "/auth/", "/privacy", "/terms", "/cookies", "/site-map", "/opengraph-image", "/twitter-image"];

/** Keeps the Supabase session fresh and sends signed-out visitors to /login. */
export async function proxy(request: NextRequest) {
  if (!supabaseConfigured) return NextResponse.next();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_EXACT.includes(path) || PUBLIC_PREFIXES.some((p) => path.startsWith(p));
  // Public pages don't need the session (keeps the landing page fast); /login does, to skip it when signed in.
  if (isPublic && !path.startsWith("/login")) return NextResponse.next();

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
