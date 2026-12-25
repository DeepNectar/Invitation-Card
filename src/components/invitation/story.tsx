import { ParallaxImage } from "@/components/parallax-image";
import { Reveal, RevealItem } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { GlassCard } from "@/components/glass-card";
import type { InvitationContent } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Story({ story }: { story: InvitationContent["story"] }) {
  return (
    <section id="story" className="mx-auto max-w-6xl px-5 py-24 md:py-40">
      <SectionHeading title="Our story" lead="Lorem ipsum dolor sit amet. Four chapters, told in the order they happened." />
      <ol className="space-y-24 md:space-y-10">
        {story.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={s.title}>
              <Reveal className="grid items-center md:grid-cols-12">
                <RevealItem className={cn("md:col-span-7 md:row-start-1", flip ? "md:col-start-6" : "md:col-start-1")}>
                  <ParallaxImage src={s.image} alt={s.alt} sizes="(min-width: 768px) 58vw, 100vw" className="aspect-[4/5] md:aspect-[5/4]" />
                </RevealItem>
                {/* The card overlaps its photo, like a caption laid across a spread. */}
                <RevealItem className={cn("relative z-10 -mt-14 px-3 md:col-span-6 md:row-start-1 md:mt-0 md:px-0", flip ? "md:col-start-1" : "md:col-start-7")}>
                  <GlassCard className="bg-ink/55 p-7 md:p-12">
                    <p className="font-display text-lg italic text-gold">{s.when}</p>
                    <h3 className="mt-2 font-display text-4xl font-light leading-tight md:text-5xl">{s.title}</h3>
                    <p className="mt-5 text-[0.95rem] leading-7 text-mist">{s.body}</p>
                  </GlassCard>
                </RevealItem>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
