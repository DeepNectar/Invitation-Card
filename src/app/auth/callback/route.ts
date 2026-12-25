import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (!code) return NextResponse.redirect(`${origin}/?error=link`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}/?error=link`);

  const pending = request.cookies.get(COOKIE.pendingCode)?.value;
  if (pending) await supabase.rpc("redeem_invite_code", { p_code: pending });

  const response = NextResponse.redirect(`${origin}${next}`);
  response.cookies.delete(COOKIE.pendingCode);
  return response;
}
