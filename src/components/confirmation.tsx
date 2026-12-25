"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Confetti } from "@/components/confetti";
import { GlassCard } from "@/components/glass-card";
import { goldButton } from "@/components/gold-button";
import { cn } from "@/lib/utils";

interface Reply { name: string; status: string; guests: number; meal: string | null }

export function Confirmation({ saved, dateLabel, venue }: { saved: Reply | null; dateLabel: string; venue: string }) {
  const [reply, setReply] = useState(saved);
  const [ready, setReady] = useState(Boolean(saved));

  useEffect(() => {
    if (saved) return;
    try {
      const stored = sessionStorage.getItem("rsvp:last");
      if (stored) setReply(JSON.parse(stored));
    } catch {}
    setReady(true);
  }, [saved]);

  const coming = reply?.status === "confirmed";
  const first = reply?.name.split(" ")[0];

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden px-5 py-16">
      <div aria-hidden className="absolute inset-0 glow" />
      {coming && <Confetti />}
      {ready && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="relative w-full max-w-xl">
          <GlassCard className="px-7 py-14 text-center md:px-14">
            {reply && (
              <svg viewBox="0 0 80 80" className="mx-auto mb-8 size-20 text-gold" fill="none" stroke="currentColor" aria-hidden>
                <motion.circle cx="40" cy="40" r="38" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
                <motion.path d="M25 41l10 10 21-23" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.9 }} />
              </svg>
            )}
            <h1 className="font-script text-6xl leading-tight md:text-7xl gold-text">
              {!reply ? "No reply yet" : coming ? `Thank you, ${first}` : `We’ll miss you, ${first}`}
            </h1>
            <p className="mx-auto mt-6 max-w-sm font-display text-2xl font-light leading-snug">
              {!reply
                ? "Send your RSVP from the invitation and it will appear here."
                : coming
                  ? `We have saved ${reply.guests === 1 ? "your seat" : `${reply.guests} seats`} at ${venue}.`
                  : "Thank you for letting us know. You’ll be in our thoughts on the day."}
            </p>
            {coming && (
              <p className="mt-4 text-sm text-mist">
                {dateLabel}
                {reply?.meal && <span className="block">Your meal: {reply.meal}</span>}
              </p>
            )}
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="/invitation" className={goldButton()}>Back to invitation</a>
              <a href="/invitation#rsvp" className={cn(goldButton({ variant: "outline" }))}>{reply ? "Change reply" : "Reply now"}</a>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </main>
  );
}
