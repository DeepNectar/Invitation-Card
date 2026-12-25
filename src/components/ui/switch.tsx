"use client";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "relative h-7 w-13 shrink-0 rounded-full border border-gold/30 bg-white/5 transition-colors data-[state=checked]:bg-gold disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-5 translate-x-1 rounded-full bg-champagne transition-transform data-[state=checked]:translate-x-7 data-[state=checked]:bg-ink" />
    </SwitchPrimitive.Root>
  );
}
