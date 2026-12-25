export function Loader({ label = "Opening your invitation" }: { label?: string }) {
  return (
    <div role="status" className="fixed inset-0 z-[70] grid place-items-center bg-ink">
      <div className="flex flex-col items-center gap-8">
        <div className="relative size-20">
          <span className="absolute inset-0 rounded-full border border-gold/20" />
          <span className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-gold [animation-duration:1.6s]" />
          <span className="absolute inset-3 animate-pulse rounded-full glow" />
        </div>
        <p className="font-display text-xl italic text-champagne/80">{label}</p>
      </div>
    </div>
  );
}
