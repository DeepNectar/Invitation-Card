"use client";
import { Download, Search } from "lucide-react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { setPublished } from "@/app/admin/actions";
import { GlassCard } from "@/components/glass-card";
import { GoldButton } from "@/components/gold-button";
import { Reveal, RevealItem } from "@/components/reveal";
import { Input, Select } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { toCsv } from "@/lib/csv";
import type { Rsvp, RsvpStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const badge: Record<RsvpStatus, string> = {
  confirmed: "border-gold/60 text-gold",
  pending: "border-champagne/30 text-champagne/80",
  declined: "border-champagne/10 text-mist",
};

export function Dashboard({ invitationId, published, rows, demo }: { invitationId: string; published: boolean; rows: Rsvp[]; demo: boolean }) {
  const [live, setLive] = useState(published);
  const [failed, setFailed] = useState(false);
  const [saving, startSaving] = useTransition();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RsvpStatus | "all">("all");
  const [all, setAll] = useState(rows);

  // Demo mode: fold in the reply sent from this browser.
  useEffect(() => {
    if (!demo) return setAll(rows);
    try {
      const stored = localStorage.getItem("demo:rsvp");
      if (stored) setAll([JSON.parse(stored), ...rows]);
    } catch {}
  }, [demo, rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (r) => (status === "all" || r.status === status) && `${r.name} ${r.email} ${r.meal} ${r.message}`.toLowerCase().includes(q),
    );
  }, [all, query, status]);

  const confirmed = all.filter((r) => r.status === "confirmed");
  const stats = [
    ["Replies confirmed", confirmed.length],
    ["Awaiting reply", all.filter((r) => r.status === "pending").length],
    ["Guests attending", confirmed.reduce((n, r) => n + r.guests, 0)],
  ] as const;

  function toggle(next: boolean) {
    setLive(next);
    setFailed(false);
    startSaving(async () => {
      const result = await setPublished(invitationId, next).catch(() => ({ ok: false }));
      if (!result.ok) {
        setLive(!next);
        setFailed(true);
      }
    });
  }

  function download() {
    // The byte-order mark keeps accented names intact in Excel.
    const url = URL.createObjectURL(new Blob(["\ufeff" + toCsv(shown)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "rsvps.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-32">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-6xl font-light leading-none md:text-8xl">Guest list</h1>
        <div>
          <label className="flex items-center gap-4">
            <Switch checked={live} onCheckedChange={toggle} disabled={saving} />
            <span className="text-sm">{live ? "Invitation published" : "Invitation hidden from guests"}</span>
          </label>
          {failed && <p role="alert" className="mt-2 text-sm text-[#f0a9a0]">That change didn’t save. Try again.</p>}
        </div>
      </div>

      <Reveal className="mt-12 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <RevealItem key={label}>
            <GlassCard className="p-7">
              <p className="font-display text-7xl font-light lining-nums leading-none gold-text">{value}</p>
              <p className="mt-3 text-sm text-mist">{label}</p>
            </GlassCard>
          </RevealItem>
        ))}
      </Reveal>

      <GlassCard className="mt-6 p-5 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search guests</span>
            <Search className="pointer-events-none absolute left-0 top-4 size-4 text-mist" aria-hidden />
            <Input className="pl-7" placeholder="Search name, email, meal or message" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label className="sm:w-44">
            <span className="sr-only">Filter by status</span>
            <Select value={status} onChange={(e) => setStatus(e.target.value as RsvpStatus | "all")}>
              <option value="all">All replies</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="declined">Declined</option>
            </Select>
          </label>
          <GoldButton variant="outline" onClick={download} disabled={!shown.length}>
            <Download className="size-4" aria-hidden /> Export CSV
          </GoldButton>
        </div>

        {/* Rows stack into cards on phones; a real table from md up. */}
        <table className="mt-6 block w-full text-left md:table">
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-gold/20 text-xs text-mist">
              {["Guest", "Status", "Party", "Meal", "Message"].map((h) => <th key={h} className="py-3 pr-4 font-normal">{h}</th>)}
            </tr>
          </thead>
          <tbody className="block divide-y divide-champagne/10 md:table-row-group">
            {shown.map((r) => (
              <tr key={r.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 py-5 md:table-row md:hover:bg-gold/[0.04]">
                <td className="min-w-0 md:py-4 md:pr-4">
                  <span className="block font-display text-2xl leading-tight">{r.name}</span>
                  <span className="block truncate text-xs text-mist">{r.email}</span>
                </td>
                <td className="md:pr-4">
                  <span className={cn("inline-block rounded-full border px-3 py-1 text-xs capitalize", badge[r.status])}>{r.status}</span>
                </td>
                <td className="text-sm lining-nums md:pr-4">
                  <span className="text-mist md:hidden">Party of </span>
                  {r.status === "declined" ? 0 : r.guests}
                </td>
                <td className="text-sm md:pr-4">{r.meal ?? <span className="text-mist">Not chosen</span>}</td>
                <td className="col-span-2 max-w-xs text-sm text-mist">{r.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && (
          <p className="py-12 text-center text-sm text-mist">
            {all.length ? "No guests match. Clear the search or choose All replies." : "No replies yet. Share the invitation code to start the list."}
          </p>
        )}
      </GlassCard>
    </main>
  );
}
