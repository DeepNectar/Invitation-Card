"use client";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import Image from "next/image";
import { Particles } from "@/components/particles";
import type { InvitationContent } from "@/lib/types";

const letters: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.09, delayChildren: 0.4 } } };
const letter: Variants = {
  hidden: { opacity: 0, y: "0.12em", filter: "blur(8px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9 } },
};

/** Gold script that writes itself in, one letter at a time. */
function Script({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        // Padding keeps the script's swashes inside each clipped gradient box.
        <motion.span key={i} variants={letter} className="gold-text -mx-[0.12em] inline-block whitespace-pre px-[0.12em] py-[0.08em]">
          {ch}
        </motion.span>
      ))}
    </>
  );
}

export function Hero({ content }: { content: InvitationContent }) {
  const { couple, hero, dateLabel, city } = content;
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 180]);

  return (
    <header className="relative flex min-h-svh flex-col justify-end overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0">
        {hero.videoUrl ? (
          <video className="size-full animate-kenburns object-cover" src={hero.videoUrl} poster={hero.image} autoPlay muted loop playsInline />
        ) : (
          <Image src={hero.image} alt={hero.imageAlt} fill priority sizes="100vw" className="animate-kenburns object-cover" />
        )}
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/35" />
      <Particles />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-32 text-center md:pb-28">
        <motion.h1
          initial="hidden"
          animate="shown"
          variants={letters}
          aria-label={`${couple.first} and ${couple.second}`}
          className="font-script text-[clamp(4.5rem,17vw,13rem)] leading-[0.95] drop-shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
        >
          <span aria-hidden className="block md:-translate-x-[12%]"><Script text={couple.first} /></span>
          <span aria-hidden className="block font-display text-[0.28em] font-light italic text-champagne/80">and</span>
          <span aria-hidden className="block md:translate-x-[12%]"><Script text={couple.second} /></span>
        </motion.h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1.4 }}>
          <p className="mt-10 font-display text-2xl italic text-champagne/90 md:text-3xl">{hero.line}</p>
          <p className="mt-4 text-sm text-champagne/75">{dateLabel}</p>
          <p className="text-sm text-champagne/75">{city}</p>
        </motion.div>
      </div>
    </header>
  );
}
