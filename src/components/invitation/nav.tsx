import type { InvitationContent, Viewer } from "@/lib/types";

export function Nav({ couple, viewer }: { couple: InvitationContent["couple"]; viewer: Viewer }) {
  const link = "py-3 text-champagne/75 transition hover:text-gold";
  return (
    <nav aria-label="Main" className="fixed inset-x-0 top-0 z-40 border-b border-gold/10 bg-ink/55 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <a href="/invitation" className="font-script text-3xl text-gold" aria-label="Top of invitation">
          {couple.first[0]}&nbsp;{couple.second[0]}
        </a>
        <div className="flex items-center gap-4 text-xs sm:gap-8">
          <a className={`${link} hidden sm:block`} href="/invitation#story">Story</a>
          <a className={`${link} hidden sm:block`} href="/invitation#details">Details</a>
          <a className={`${link} hidden sm:block`} href="/invitation#gallery">Gallery</a>
          <a className={link} href="/invitation#rsvp">RSVP</a>
          {viewer.access === "admin" && <a className={link} href="/admin">Dashboard</a>}
          <form action="/auth/signout" method="post">
            <button type="submit" className={link}>{viewer.access === "visitor" ? "Leave" : "Sign out"}</button>
          </form>
        </div>
      </div>
    </nav>
  );
}
