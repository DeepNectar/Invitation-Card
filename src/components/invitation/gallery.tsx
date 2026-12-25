"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import type { InvitationContent } from "@/lib/types";

export function Gallery({ photos }: { photos: InvitationContent["gallery"] }) {
  const [open, setOpen] = useState<number | null>(null);
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const current = open === null ? null : photos[open];
  const nav = "grid size-12 place-items-center rounded-full border border-gold/30 text-champagne transition hover:border-gold hover:bg-gold/10";

  return (
    <section id="gallery" className="mx-auto max-w-6xl px-5 py-24 md:py-40">
      <SectionHeading title="Gallery" lead="Lorem ipsum dolor sit amet, a few frames from the years so far." align="center" />
      <div className="columns-2 gap-3 md:columns-3 md:gap-5">
        {photos.map((p, i) => (
          <motion.button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Enlarge photo: ${p.alt}`}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: (i % 3) * 0.12 }}
            // The fixed aspect ratio reserves space before the photo arrives.
            style={{ aspectRatio: p.ratio }}
            className="group relative mb-3 block w-full break-inside-avoid overflow-hidden bg-ink-soft md:mb-5"
          >
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition duration-1000 group-hover:scale-105" />
            <span className="absolute inset-3 border border-gold/0 transition duration-500 group-hover:border-gold/50" />
          </motion.button>
        ))}
      </div>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/95 backdrop-blur-md" />
          <Dialog.Content
            aria-describedby={undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
            className="fixed inset-0 z-[61] flex flex-col p-4 md:p-8"
          >
            <Dialog.Title className="sr-only">{current?.alt ?? "Photo"}</Dialog.Title>
            <Dialog.Close className={`${nav} self-end`} aria-label="Close photo">
              <X className="size-5" />
            </Dialog.Close>
            <div className="relative my-4 flex-1">
              {current && (
                <motion.div key={current.src} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0">
                  <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
                </motion.div>
              )}
            </div>
            <div className="flex items-center justify-center gap-6">
              <button type="button" className={nav} onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft className="size-5" /></button>
              <span className="min-w-16 text-center font-display text-xl lining-nums">{(open ?? 0) + 1} of {photos.length}</span>
              <button type="button" className={nav} onClick={() => step(1)} aria-label="Next photo"><ChevronRight className="size-5" /></button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
