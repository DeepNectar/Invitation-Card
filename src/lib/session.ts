import "server-only";
import { cookies } from "next/headers";
import { invitationContent } from "../content/invitation";
import { COOKIE, DEMO, isDemo, hasSupabase } from "./config";
import { demoRsvps } from "./demo-data";
import { createClient } from "./supabase/server";
import type { InvitationContent, Rsvp, Viewer } from "./types";

const nobody: Viewer = { access: "none", userId: null, email: null, name: null, invitationId: null };

/** Who is looking. Every protected page calls this; middleware is only the first gate. */
export async function getViewer(): Promise<Viewer> {
  const store = await cookies();

  if (isDemo) {
    const role = store.get(COOKIE.demo)?.value;
    if (role === "admin") return { access: "admin", userId: "demo-admin", email: DEMO.admin, name: "Demo Host", invitationId: "demo" };
    if (role === "member") return { access: "member", userId: "demo-guest", email: DEMO.member, name: "Demo Guest", invitationId: "demo" };
    if (role === "visitor") return { ...nobody, access: "visitor", invitationId: "demo" };
    return nobody;
  }
  if (!hasSupabase) return nobody;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name, invitation_id")
      .eq("id", user.id)
      .single();
    const base = { userId: user.id, email: user.email ?? null, name: profile?.full_name ?? null };
    if (profile?.role === "admin") return { ...base, access: "admin", invitationId: profile.invitation_id };
    if (profile?.invitation_id) return { ...base, access: "member", invitationId: profile.invitation_id };
  }

  const code = store.get(COOKIE.guestCode)?.value;
  if (code) {
    const { data } = await supabase.rpc("check_invite_code", { p_code: code });
    if (data) return { ...nobody, access: "visitor", userId: user?.id ?? null, email: user?.email ?? null };
  }
  return { ...nobody, userId: user?.id ?? null, email: user?.email ?? null };
}

export async function getInvitation(
  viewer: Viewer,
): Promise<{ id: string; content: InvitationContent; published: boolean } | null> {
  if (viewer.access === "none") return null;
  const store = await cookies();

  if (isDemo) {
    const published = store.get(COOKIE.demoPublished)?.value !== "false";
    if (!published && viewer.access !== "admin") return null;
    return { id: "demo", content: invitationContent, published };
  }

  const supabase = await createClient();

  if (viewer.access === "visitor") {
    const { data } = await supabase.rpc("get_invitation_by_code", { p_code: store.get(COOKIE.guestCode)?.value });
    const row = data?.[0];
    return row ? { id: row.id, content: row.content, published: true } : null;
  }

  // RLS decides what comes back. Admins without an invitation get the first one.
  let query = supabase.from("invitations").select("id, content, published").order("created_at").limit(1);
  if (viewer.invitationId) query = query.eq("id", viewer.invitationId);
  const { data } = await query;
  return data?.[0] ?? null;
}

export async function getOwnRsvp(viewer: Viewer): Promise<Rsvp | null> {
  if (isDemo || !viewer.userId || viewer.access === "visitor") return null;
  const supabase = await createClient();
  const { data } = await supabase.from("rsvps").select("*").eq("user_id", viewer.userId).maybeSingle();
  return data;
}

/** Admin only. Invited accounts that haven't replied appear as pending rows. */
export async function getAllRsvps(viewer: Viewer, invitationId: string): Promise<Rsvp[]> {
  if (viewer.access !== "admin") return [];
  if (isDemo) return demoRsvps;

  const supabase = await createClient();
  const [rsvps, profiles] = await Promise.all([
    supabase.from("rsvps").select("*").eq("invitation_id", invitationId).order("updated_at", { ascending: false }),
    supabase.from("profiles").select("id, email, full_name, created_at").eq("invitation_id", invitationId).eq("role", "guest"),
  ]);
  if (rsvps.error) throw new Error(rsvps.error.message);
  if (profiles.error) throw new Error(profiles.error.message);

  const replied = new Set(rsvps.data.map((r) => r.user_id));
  const waiting: Rsvp[] = profiles.data
    .filter((p) => !replied.has(p.id))
    .map((p) => ({
      id: p.id,
      user_id: p.id,
      name: p.full_name || p.email || "Unnamed guest",
      email: p.email,
      status: "pending",
      guests: 1,
      meal: null,
      message: null,
      updated_at: p.created_at,
    }));
  return [...(rsvps.data as Rsvp[]), ...waiting];
}
