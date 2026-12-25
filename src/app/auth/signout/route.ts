import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, hasSupabase } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (hasSupabase) await (await createClient()).auth.signOut();
  const response = NextResponse.redirect(new URL("/", request.url), 303);
  [COOKIE.demo, COOKIE.guestCode, COOKIE.pendingCode].forEach((name) => response.cookies.delete(name));
  return response;
}
