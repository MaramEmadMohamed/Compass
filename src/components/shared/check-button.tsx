"use client";

import { IconCheck } from "@/components/icons";
import { cn } from "@/lib/utils";

type CheckButtonProps = {
  checked: boolean;
  onClick: () => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  "aria-label": string;
  className?: string;
};

/** Reusable square checkbox button used across habits, lessons, and tasks. */
export function CheckButton({
  checked,
  onClick,
  disabled,
  size = "lg",
  className,
  ...props
}: CheckButtonProps) {
  const dimensions = {
    sm: "h-4 w-4 rounded",
    md: "h-5 w-5 rounded",
    lg: "h-6 w-6 rounded-md",
  }[size];

  const iconSize = size === "lg" ? "h-3.5 w-3.5" : "h-3 w-3";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex shrink-0 items-center justify-center border transition",
        dimensions,
        checked
          ? "border-compass-600 bg-compass-600 text-white"
          : "border-slate-300 text-transparent hover:border-compass-400",
        className,
      )}
      {...props}
    >
      <IconCheck className={iconSize} />
    </button>
  );
}
