import { redirect } from "next/navigation";
import { Countdown } from "@/components/invitation/countdown";
import { Details } from "@/components/invitation/details";
import { Footer } from "@/components/invitation/footer";
import { Gallery } from "@/components/invitation/gallery";
import { Hero } from "@/components/invitation/hero";
import { Nav } from "@/components/invitation/nav";
import { RsvpForm } from "@/components/invitation/rsvp-form";
import { Story } from "@/components/invitation/story";
import { getInvitation, getOwnRsvp, getViewer } from "@/lib/session";

export default async function InvitationPage() {
  const viewer = await getViewer();
  if (viewer.access === "none") redirect("/?next=/invitation");
  const invitation = await getInvitation(viewer);

  if (!invitation) {
    return (
      <main className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <h1 className="font-display text-5xl font-light">Not quite yet</h1>
          <p className="mt-4 text-mist">The invitation hasn’t been published. Please check back soon.</p>
          <form action="/auth/signout" method="post" className="mt-8">
            <button className="text-sm text-gold">Back to sign in</button>
          </form>
        </div>
      </main>
    );
  }

  const { content } = invitation;
  const existing = await getOwnRsvp(viewer);

  return (
    <>
      <Nav couple={content.couple} viewer={viewer} />
      {!invitation.published && (
        <p className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-sm rounded-full border border-gold/40 bg-ink/90 px-5 py-3 text-center text-xs">
          Unpublished. Only hosts can see this.
        </p>
      )}
      <main>
        <Hero content={content} />
        <Countdown date={content.date} />
        <Story story={content.story} />
        <Details content={content} />
        <Gallery photos={content.gallery} />
        <RsvpForm
          invitationId={invitation.id}
          viewer={viewer}
          existing={existing}
          meals={content.meals}
          maxGuests={content.maxGuests}
          rsvpBy={content.rsvpBy}
        />
      </main>
      <Footer content={content} />
    </>
  );
}
