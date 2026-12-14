import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
  {
    variants: {
      tone: {
        mint: "bg-compass-50 text-compass-700",
        gold: "bg-amber-50 text-amber-700",
        coral: "bg-red-50 text-red-600",
        sky: "bg-cyan-50 text-cyan-700",
        slate: "bg-slate-100 text-slate-600",
      },
    },
    defaultVariants: {
      tone: "mint",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { Badge, badgeVariants };
