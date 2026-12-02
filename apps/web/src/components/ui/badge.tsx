import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]",
        secondary:
          "border-transparent bg-[var(--md-sys-color-surface-container-high)] text-white",
        outline: "border-[var(--md-sys-color-outline)] text-white",
        warning:
          "border-transparent bg-[var(--md-sys-color-secondary)] text-[#1a1200]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
