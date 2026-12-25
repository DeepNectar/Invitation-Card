"use client";
import { Share2 } from "lucide-react";
import { useState } from "react";
import { GoldButton } from "@/components/gold-button";
import type { InvitationContent } from "@/lib/types";

export function Footer({ content }: { content: InvitationContent }) {
  const { couple, dateLabel } = content;
  const [status, setStatus] = useState("");

  async function share() {
    // Shares the front door only; each guest still needs their own code.
    const data = { title: `${couple.first} and ${couple.second}`, text: "You're invited.", url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        setStatus("Link copied.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setStatus(`Copy this link: ${data.url}`);
    }
  }

  return (
    <footer className="relative overflow-hidden border-t border-gold/15 px-5 py-24 text-center">
      <div aria-hidden className="absolute inset-0 glow" />
      <div className="relative">
        <p className="font-script text-6xl leading-snug md:text-8xl gold-text">{couple.first} &amp; {couple.second}</p>
        <p className="mt-4 text-sm text-mist">{dateLabel}</p>
        <GoldButton variant="outline" className="mt-10" onClick={share}>
          <Share2 className="size-4" aria-hidden /> Share invitation
        </GoldButton>
        <p aria-live="polite" className="mt-3 h-5 text-xs text-mist">{status}</p>
      </div>
    </footer>
  );
}
