"use client";

import { Button } from "@/components/ui";

type ModalActionsProps = {
  onCancel: () => void;
  busy?: boolean;
  submitLabel: string;
  busyLabel?: string;
};

/** Consistent Cancel + Submit footer shared across modal forms. */
export function ModalActions({
  onCancel,
  busy = false,
  submitLabel,
  busyLabel = "Saving…",
}: ModalActionsProps) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <Button variant="ghost" type="button" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={busy}>
        {busy ? busyLabel : submitLabel}
      </Button>
    </div>
  );
}
