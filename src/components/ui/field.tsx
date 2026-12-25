// shadcn-style form primitives (Label, Input, Textarea, Select), themed for ink and gold.
import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full min-w-0 rounded-none border-0 border-b border-champagne/20 bg-transparent py-3 text-champagne placeholder:text-mist/60 transition-colors focus:border-gold focus:outline-none focus-visible:shadow-[0_1px_0_0_var(--color-gold)] focus-visible:outline-none";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(control, className)} {...props} />,
);
Input.displayName = "Input";

export const Textarea = ({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea rows={3} className={cn(control, "resize-none", className)} {...props} />
);

export const Select = ({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className={cn(control, "cursor-pointer", className)} {...props} />
);

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="text-xs text-mist">{label}</span>
      {children}
    </label>
  );
}
