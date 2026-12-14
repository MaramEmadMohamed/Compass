"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
  value?: number;
  tone?: "green" | "coral" | "sky" | "gold";
};

const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value = 0, tone = "green", ...props }, ref) => {
    const color = {
      green: "bg-compass-600",
      coral: "bg-coral",
      sky: "bg-sky",
      gold: "bg-gold",
    }[tone];
    const safe = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

    return (
      <ProgressPrimitive.Root
        ref={ref}
        value={safe}
        className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100", className)}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn("h-full w-full flex-1 rounded-full transition-transform duration-300", color)}
          style={{ transform: `translateX(-${100 - safe}%)` }}
        />
      </ProgressPrimitive.Root>
    );
  },
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
