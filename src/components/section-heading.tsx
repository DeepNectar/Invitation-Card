import { cn } from "@/lib/utils";
import { Reveal, RevealItem } from "./reveal";

export function SectionHeading({ title, lead, align = "left", className }: { title: string; lead?: string; align?: "left" | "center"; className?: string }) {
  return (
    <Reveal className={cn("mb-14 md:mb-24", align === "center" && "text-center", className)}>
      <RevealItem>
        <h2 className="font-display text-[clamp(3rem,9vw,6.5rem)] font-light leading-[0.95] tracking-tight text-champagne">{title}</h2>
      </RevealItem>
      {lead && (
        <RevealItem>
          <p className={cn("mt-6 max-w-md text-[0.95rem] leading-relaxed text-mist", align === "center" && "mx-auto")}>{lead}</p>
        </RevealItem>
      )}
    </Reveal>
  );
}
