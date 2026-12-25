import { redirect } from "next/navigation";
import { Dashboard } from "@/components/admin/dashboard";
import { Nav } from "@/components/invitation/nav";
import { isDemo } from "@/lib/config";
import { getAllRsvps, getInvitation, getViewer } from "@/lib/session";

export default async function AdminPage() {
  const viewer = await getViewer();
  if (viewer.access === "none") redirect("/?next=/admin");
  if (viewer.access !== "admin") redirect("/invitation");
  const invitation = await getInvitation(viewer);
  if (!invitation) {
    return <main className="grid min-h-svh place-items-center px-6 text-center text-mist">No invitation found. Run supabase/seed.sql first.</main>;
  }
  return (
    <>
      <Nav couple={invitation.content.couple} viewer={viewer} />
      <Dashboard
        invitationId={invitation.id}
        published={invitation.published}
        rows={await getAllRsvps(viewer, invitation.id)}
        demo={isDemo}
      />
    </>
  );
}
