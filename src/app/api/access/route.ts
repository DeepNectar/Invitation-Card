import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, DEMO, isDemo, hasSupabase } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

const options = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const BAD_CODE = "That code doesn't match an invitation. Check the spelling on your card.";

/**
 * mode "guest": view-only with a code.  "stash": keep the code through OAuth or
 * email confirmation.  "redeem": attach it to the signed-in account.
 * "demo": demo-mode sign in.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const mode = String(body.mode ?? "");
  const code = String(body.code ?? "").trim().toUpperCase().slice(0, 64);

  if (isDemo) {
    let role: "admin" | "member" | "visitor";
    if (mode === "guest") {
      if (code !== DEMO.code) return fail(BAD_CODE);
      role = "visitor";
    } else if (mode === "demo") {
      const email = String(body.email ?? "").toLowerCase();
      if (body.password !== DEMO.password || (email !== DEMO.admin && email !== DEMO.member))
        return fail("That email and password don't match a demo account.");
      role = email === DEMO.admin ? "admin" : "member";
    } else return fail("Unavailable in demo mode.");
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE.demo, role, options);
    return res;
  }

  if (!hasSupabase) return fail("The site isn't connected to a database yet.", 503);
  if (!code) return fail("Enter your invitation code.");
  const supabase = await createClient();

  if (mode === "redeem") {
    const { data, error } = await supabase.rpc("redeem_invite_code", { p_code: code });
    if (error || !data) return fail(BAD_CODE);
    return NextResponse.json({ ok: true });
  }

  const { data: valid } = await supabase.rpc("check_invite_code", { p_code: code });
  if (!valid) return fail(BAD_CODE);

  const res = NextResponse.json({ ok: true });
  if (mode === "guest") res.cookies.set(COOKIE.guestCode, code, { ...options, maxAge: 60 * 60 * 24 * 30 });
  else if (mode === "stash") res.cookies.set(COOKIE.pendingCode, code, { ...options, maxAge: 60 * 60 });
  else return fail("Unknown request.");
  return res;
}
