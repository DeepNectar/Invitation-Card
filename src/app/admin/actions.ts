"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { COOKIE, isDemo } from "@/lib/config";
import { getViewer } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export async function setPublished(invitationId: string, published: boolean) {
  // Server actions are public endpoints, so check the role here too.
  const viewer = await getViewer();
  if (viewer.access !== "admin") return { ok: false };

  if (isDemo) {
    (await cookies()).set(COOKIE.demoPublished, String(published), { httpOnly: true, sameSite: "lax", path: "/" });
  } else {
    const supabase = await createClient();
    const { data, error } = await supabase.from("invitations").update({ published }).eq("id", invitationId).select("id");
    if (error || !data?.length) return { ok: false };
  }
  revalidatePath("/admin");
  revalidatePath("/invitation");
  return { ok: true };
}
