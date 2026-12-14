"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shell";
import { ErrorNote } from "@/components/ui";

type PageErrorStateProps = {
  breadcrumb: string;
  title: string;
  message: string;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
};

/** Standard error layout rendered when a page fails initial data loading. */
export function PageErrorState({
  breadcrumb,
  title,
  message,
  onRetry,
  backHref,
  backLabel,
}: PageErrorStateProps) {
  return (
    <div className="space-y-4">
      {backHref ? (
        <Link href={backHref} className="text-xs text-slate-500 hover:text-slate-700">
          {backLabel ?? "← Back"}
        </Link>
      ) : null}
      <PageHeader breadcrumb={breadcrumb} title={title} />
      <ErrorNote message={message} onRetry={onRetry} />
    </div>
  );
}
