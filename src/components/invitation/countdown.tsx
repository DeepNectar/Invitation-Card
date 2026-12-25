"use client";
import { useEffect, useState } from "react";

export function Countdown({ date }: { date: string }) {
  // null on the server so the markup matches; the fixed-width cells prevent layout shift.
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, new Date(date).getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [date]);

  const units: [string, number][] = [["days", 86400], ["hours", 3600], ["minutes", 60], ["seconds", 1]];
  let rest = left === null ? null : Math.floor(left / 1000);

  if (left === 0) return <p className="py-20 text-center font-display text-5xl italic gold-text">Today is the day.</p>;

  return (
    <section aria-label="Time until the wedding" className="relative px-5 py-20 md:py-28">
      <div aria-hidden className="absolute inset-0 glow" />
      <dl className="relative mx-auto grid max-w-4xl grid-cols-4 divide-x divide-gold/20">
        {units.map(([label, seconds]) => {
          const value = rest === null ? null : Math.floor(rest / seconds);
          if (rest !== null) rest %= seconds;
          return (
            <div key={label} className="flex flex-col-reverse items-center gap-2">
              <dt className="text-[0.7rem] text-mist md:text-sm">{label}</dt>
              <dd className="font-display text-[clamp(2.6rem,10vw,7rem)] font-light lining-nums leading-none tabular-nums gold-text">
                {value === null ? "––" : String(value).padStart(2, "0")}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
