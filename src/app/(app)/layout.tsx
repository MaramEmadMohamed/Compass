"use client";

import { AppShell } from "@/components/shell";
import { useProfile } from "@/lib/profile";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { ready } = useProfile();

  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading…</div>;
  }

  return <AppShell>{children}</AppShell>;
}
