import { cn } from "@/lib/utils";

export function GlassCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-sm border border-gold/20 bg-white/[0.035] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(245,230,200,0.06)] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
