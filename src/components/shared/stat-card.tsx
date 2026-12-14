"use client";

import { Card, Progress, cn } from "@/components/ui";

type StatCardProps = {
  icon: React.ReactNode;
  tint: string;
  label: string;
  value: string;
  foot?: string;
  progress?: number;
};

/** Summary metric card displayed on the Dashboard overview grid. */
export function StatCard({ icon, tint, label, value, foot, progress }: StatCardProps) {
  return (
    <Card className="p-6">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tint)}>{icon}</span>
      <p className="mt-4 text-[13px] text-slate-500">{label}</p>
      <p className="mt-1.5 truncate text-[24px] font-semibold tracking-tight text-ink">{value}</p>
      {typeof progress === "number" ? <Progress value={progress} className="mt-2 h-1.5" /> : null}
      {foot ? <p className="mt-2.5 text-xs leading-relaxed text-slate-500">{foot}</p> : null}
    </Card>
  );
}
