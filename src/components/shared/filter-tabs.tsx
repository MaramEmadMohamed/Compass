"use client";

import { cn } from "@/lib/utils";

type FilterTabsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  variant?: "card" | "soft";
};

/** Pill-style segmented filter tabs reused across Goals and Career Resources. */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  variant = "card",
}: FilterTabsProps<T>) {
  const containerStyles = variant === "card" ? "bg-white shadow-sm" : "bg-compass-50";
  const activeStyles =
    variant === "card"
      ? "bg-compass-50 font-medium text-compass-700"
      : "bg-white font-medium text-compass-700 shadow-sm";

  return (
    <div className={cn("flex flex-wrap gap-1 rounded-full p-1 text-xs", containerStyles)}>
      {options.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={cn("rounded-full px-3 py-1.5 transition", value === item ? activeStyles : "text-slate-500")}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
