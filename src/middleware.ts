import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, hasSupabase, isDemo, SUPABASE_ANON_KEY, SUPABASE_URL } from "./lib/config";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({ request });
  let signedIn = false;

  if (isDemo) {
    signedIn = Boolean(request.cookies.get(COOKIE.demo));
  } else if (hasSupabase) {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    // Code holders may view the invitation; the page re-validates the code.
    signedIn = Boolean(data.user) || (pathname.startsWith("/invitation") && request.cookies.has(COOKIE.guestCode));
  }

  const isProtected = ["/invitation", "/rsvp", "/admin"].some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isProtected && !signedIn) {
    const url = new URL("/", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|mp4)$).*)"],
};
