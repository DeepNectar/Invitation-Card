"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassCard } from "@/components/glass-card";
import { GoldButton, goldButton } from "@/components/gold-button";
import { SectionHeading } from "@/components/section-heading";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { isDemo } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { Rsvp, Viewer } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  invitationId: string;
  viewer: Viewer;
  existing: Rsvp | null;
  meals: string[];
  maxGuests: number;
  rsvpBy: string;
}

export function RsvpForm({ invitationId, viewer, existing, meals, maxGuests, rsvpBy }: Props) {
  const router = useRouter();
  const [attending, setAttending] = useState(existing?.status !== "declined");
  const [name, setName] = useState(existing?.name ?? viewer.name ?? "");
  const [guests, setGuests] = useState(existing?.guests || 1);
  const [meal, setMeal] = useState(existing?.meal ?? meals[0] ?? "");
  const [message, setMessage] = useState(existing?.message ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Add your name so we know who's replying.");
    setBusy(true);
    setError(null);
    const reply = {
      name: name.trim(),
      status: attending ? ("confirmed" as const) : ("declined" as const),
      guests: attending ? guests : 0,
      meal: attending ? meal : null,
      message: message.trim() || null,
    };

    if (!isDemo) {
      const { error } = await createClient()
        .from("rsvps")
        .upsert({ ...reply, invitation_id: invitationId, user_id: viewer.userId, email: viewer.email }, { onConflict: "user_id" });
      if (error) {
        setBusy(false);
        return setError("Your reply didn't save. Check your connection and send it again.");
      }
    }
    try {
      sessionStorage.setItem("rsvp:last", JSON.stringify(reply));
      if (isDemo) {
        const record: Rsvp = { ...reply, id: `local-${viewer.userId}`, user_id: viewer.userId, email: viewer.email, updated_at: new Date().toISOString() };
        localStorage.setItem("demo:rsvp", JSON.stringify(record));
      }
    } catch {
      // Storage can be blocked; the reply itself is unaffected.
    }
    router.push("/rsvp/confirmed");
  }

  return (
    <section id="rsvp" className="relative px-5 py-24 md:py-40">
      <div aria-hidden className="absolute inset-0 glow" />
      <div className="relative mx-auto max-w-6xl lg:grid lg:grid-cols-2 lg:gap-16">
        <SectionHeading title="Will you join us?" lead={`Kindly reply by ${rsvpBy}. You can change your answer until then.`} />

        {viewer.access === "visitor" ? (
          <GlassCard className="self-start p-8 md:p-12">
            <p className="font-display text-3xl font-light">You’re viewing as a guest.</p>
            <p className="mt-3 text-sm leading-7 text-mist">Sign in or create an account with your invitation code to reply.</p>
            <a href="/" className={cn(goldButton(), "mt-8")}>Sign in to reply</a>
          </GlassCard>
        ) : (
          <GlassCard className="p-7 md:p-12">
            <form onSubmit={submit} className="space-y-7">
              <fieldset className="grid grid-cols-2 gap-3">
                <legend className="sr-only">Will you attend?</legend>
                {[[true, "Joyfully accept"], [false, "Regretfully decline"]].map(([value, label]) => (
                  <label
                    key={String(label)}
                    className={cn(
                      "grid min-h-16 cursor-pointer place-items-center border px-2 text-center font-display text-xl transition has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-gold",
                      attending === value ? "border-gold bg-gold/10 text-champagne" : "border-champagne/15 text-mist hover:border-gold/50",
                    )}
                  >
                    <input type="radio" name="attending" className="sr-only" checked={attending === value} onChange={() => setAttending(value as boolean)} />
                    {label}
                  </label>
                ))}
              </fieldset>

              <Field label="Name">
                <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} required />
              </Field>
              {attending && (
                <div className="grid gap-7 sm:grid-cols-2">
                  <Field label="Guests, including you">
                    <Select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                      {Array.from({ length: maxGuests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                    </Select>
                  </Field>
                  <Field label="Meal preference">
                    <Select value={meal} onChange={(e) => setMeal(e.target.value)}>
                      {meals.map((m) => <option key={m}>{m}</option>)}
                    </Select>
                  </Field>
                </div>
              )}
              <Field label="A message for the couple (optional)">
                <Textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
              </Field>
              {error && <p role="alert" className="text-sm text-[#f0a9a0]">{error}</p>}
              <GoldButton type="submit" loading={busy} className="w-full">
                {existing ? "Update reply" : "Send reply"}
              </GoldButton>
            </form>
          </GlassCard>
        )}
      </div>
    </section>
  );
}
