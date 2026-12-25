import { redirect } from "next/navigation";
import { Confirmation } from "@/components/confirmation";
import { getInvitation, getOwnRsvp, getViewer } from "@/lib/session";

export default async function ConfirmedPage() {
  const viewer = await getViewer();
  if (viewer.access !== "member" && viewer.access !== "admin") redirect("/?next=/rsvp/confirmed");
  const invitation = await getInvitation(viewer);
  if (!invitation) redirect("/invitation");
  return (
    <Confirmation
      saved={await getOwnRsvp(viewer)}
      dateLabel={invitation.content.dateLabel}
      venue={invitation.content.venue.name}
    />
  );
}
