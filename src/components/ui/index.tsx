"use client";

import * as React from "react";
import {
  cn,
  formatDate,
  formatShortDate,
  formatTime,
  parseDate,
  todayIso,
} from "@/lib/utils";
import { Badge, badgeVariants } from "./badge";
import { Button, buttonVariants } from "./button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Input } from "./input";
import { Label } from "./label";
import { Progress } from "./progress";
import { Switch } from "./switch";
import { Textarea } from "./textarea";

export {
  Badge,
  badgeVariants,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Progress,
  Switch,
  Textarea,
  cn,
  formatDate,
  formatShortDate,
  formatTime,
  parseDate,
  todayIso,
};

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium leading-relaxed text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <p>{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-2 font-medium underline">
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <div className="flex items-center gap-2.5 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-compass-100 border-t-compass-600" />
        {label}
      </div>
      <div className="animate-pulse space-y-6">
        <div className="space-y-3">
          <div className="h-2.5 w-24 rounded-full bg-slate-200/70" />
          <div className="h-7 w-64 max-w-full rounded-lg bg-slate-200/70" />
          <div className="h-3.5 w-80 max-w-full rounded-full bg-slate-200/50" />
        </div>
        <div className="h-36 rounded-3xl bg-compass-100/70" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="rounded-2xl border border-compass-100 bg-white p-6">
              <div className="h-9 w-9 rounded-xl bg-compass-50" />
              <div className="mt-4 h-3 w-24 rounded-full bg-slate-200/60" />
              <div className="mt-2 h-6 w-20 rounded-lg bg-slate-200/70" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-44 rounded-2xl border border-compass-100 bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-compass-200 bg-white/60 px-6 py-12 text-center">
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      {hint ? <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{hint}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        {description ? <p className="mt-0.5 text-xs text-slate-500">{description}</p> : null}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full bg-compass-600 text-xs font-semibold text-white",
        className,
      )}
    >
      {initials || "C"}
    </span>
  );
}
