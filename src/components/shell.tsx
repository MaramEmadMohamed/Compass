"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { resetDb } from "@/lib/local-db";
import {
  IconCareer,
  IconCompass,
  IconDashboard,
  IconGoals,
  IconHabits,
} from "./icons";
import { cn } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Dashboard", Icon: IconDashboard },
  { href: "/direction-finder", label: "Direction Finder", Icon: IconCompass },
  { href: "/career", label: "Career & Learning", Icon: IconCareer },
  { href: "/habits", label: "Habits & Lifestyle", Icon: IconHabits },
  { href: "/goals", label: "Personal Goals", Icon: IconGoals },
];

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-compass-600 text-white">
        <IconCompass className="h-5 w-5" />
      </span>
      <span className="text-lg font-semibold tracking-tight text-ink">Compass</span>
    </Link>
  );
}

function handleResetSampleData() {
  if (window.confirm("Reset everything back to the sample data? Your changes in this browser will be lost.")) {
    resetDb();
    window.localStorage.removeItem("compass.onboardingSeen");
    window.location.href = "/";
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen">
      <div className="flex min-h-screen w-full">
        <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-200/80 bg-white px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto">
          <div className="px-2">
            <Logo />
          </div>
          <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
            {NAV.map(({ href, label, Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-compass-50 font-semibold text-compass-800"
                      : "text-slate-600 hover:bg-compass-50 hover:text-ink",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto px-2 pt-8">
            <button
              type="button"
              onClick={handleResetSampleData}
              className="text-xs font-medium text-slate-400 hover:text-slate-600"
            >
              Reset sample data
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3 lg:hidden">
            <Logo />
            <button
              type="button"
              onClick={handleResetSampleData}
              className="text-xs font-medium text-slate-400 hover:text-slate-600"
            >
              Reset data
            </button>
          </header>

          <nav aria-label="Main" className="flex gap-1 overflow-x-auto border-b border-slate-200/80 bg-white px-3 py-2 lg:hidden">
            {NAV.map(({ href, label, Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs",
                    active ? "bg-compass-600 text-white" : "text-slate-600",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 lg:px-10 lg:py-9">{children}</main>
        </div>
      </div>

    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  breadcrumb: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-[15px] leading-relaxed text-slate-500">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
