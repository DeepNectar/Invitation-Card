import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const styles = cva(
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-medium tracking-wide transition duration-500 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        solid:
          "animate-shimmer bg-[linear-gradient(110deg,#c9a22f_30%,#f9ecc8_48%,#c9a22f_66%)] bg-[length:200%_100%] text-ink hover:shadow-[0_12px_40px_-8px_rgba(212,175,55,0.65)]",
        outline: "border border-gold/40 text-champagne hover:border-gold hover:shadow-[0_10px_34px_-12px_rgba(212,175,55,0.6)]",
        quiet: "min-h-10 px-3 text-mist hover:text-champagne",
      },
    },
    defaultVariants: { variant: "solid" },
  },
);

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof styles> & { loading?: boolean };

export function GoldButton({ className, variant, loading, children, disabled, type = "button", ...props }: Props) {
  return (
    <button type={type} className={cn(styles({ variant }), className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export const goldButton = styles;
