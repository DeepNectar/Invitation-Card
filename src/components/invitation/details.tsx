import { MapPin } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { goldButton } from "@/components/gold-button";
import { ParallaxImage } from "@/components/parallax-image";
import { Reveal, RevealItem } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import type { InvitationContent } from "@/lib/types";

export function Details({ content }: { content: InvitationContent }) {
  const { venue, dressCode, schedule, dateLabel } = content;
  const query = encodeURIComponent(venue.mapQuery);
  return (
    <section id="details" className="relative py-24 md:py-40">
      <ParallaxImage src={venue.image} alt={venue.alt} sizes="100vw" className="h-[55svh] md:h-[80svh]" />
      <div className="pointer-events-none absolute inset-x-0 top-24 h-[55svh] bg-gradient-to-t from-ink via-transparent to-ink/50 md:top-40 md:h-[80svh]" />

      <div className="relative mx-auto -mt-24 max-w-6xl px-5 md:-mt-40">
        <SectionHeading title={venue.name} lead={venue.description} />
        <Reveal className="grid gap-5 lg:grid-cols-12">
          <RevealItem className="lg:col-span-7">
            <GlassCard className="h-full overflow-hidden">
              <iframe
                title={`Map of ${venue.name}`}
                src={`https://www.google.com/maps?q=${query}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full border-0 [filter:invert(0.9)_hue-rotate(180deg)_sepia(0.35)_saturate(0.7)] lg:h-[26rem]"
              />
              <div className="flex flex-col items-start gap-5 p-7 sm:flex-row sm:items-center sm:justify-between">
                <address className="text-sm not-italic leading-6 text-mist">
                  <span className="block text-champagne">{dateLabel}</span>
                  {venue.address}
                </address>
                <a className={goldButton({ variant: "outline" })} href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noreferrer">
                  <MapPin className="size-4" aria-hidden /> Directions
                </a>
              </div>
            </GlassCard>
          </RevealItem>

          <RevealItem className="lg:col-span-5">
            <GlassCard className="h-full p-7 md:p-10">
              <h3 className="font-display text-4xl font-light">The day</h3>
              <ol className="mt-6 divide-y divide-champagne/10">
                {schedule.map((s) => (
                  <li key={s.time} className="grid grid-cols-[5rem_1fr] items-baseline gap-4 py-4">
                    <time className="font-display text-2xl lining-nums text-gold">{s.time}</time>
                    <div>
                      <p className="font-display text-2xl leading-tight">{s.title}</p>
                      <p className="mt-1 text-sm text-mist">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </GlassCard>
          </RevealItem>

          <RevealItem className="lg:col-span-12">
            <div className="grid gap-8 border-y border-gold/20 py-10 md:grid-cols-[1fr_1.4fr_auto] md:items-center">
              <h3 className="font-display text-5xl font-light italic">{dressCode.title}</h3>
              <p className="max-w-md text-sm leading-7 text-mist">{dressCode.body}</p>
              <ul aria-label="Suggested colours" className="flex gap-3">
                {dressCode.palette.map((c) => (
                  <li key={c} title={c} aria-label={c} className="size-10 rounded-full border border-champagne/20" style={{ background: c }} />
                ))}
              </ul>
            </div>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
