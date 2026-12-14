import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Avatar, Badge, Button, EmptyState, ErrorNote, Modal, Progress, Toggle } from "@/components/ui";

describe("Unit: src/components/ui/ components", () => {
  it("Button handles click events and disabled state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Button onClick={onClick} disabled>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("Badge renders text content with tone styling", () => {
    render(<Badge tone="gold">Current</Badge>);
    expect(screen.getByText("Current")).toBeInTheDocument();
  });

  it("Progress clamps values outside 0..100 and exposes aria-valuenow", () => {
    const { rerender } = render(<Progress value={145} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<Progress value={-15} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("Modal renders dialog content when open and calls onClose on Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open={true} title="Edit item" onClose={onClose}>
        <p>Modal body</p>
      </Modal>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Edit item")).toBeInTheDocument();
    expect(screen.getByText("Modal body")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("Toggle renders accessible switch and notifies onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Toggle checked={false} onChange={onChange} label="Weekly reminder" />);

    const sw = screen.getByRole("switch", { name: "Weekly reminder" });
    expect(sw).toHaveAttribute("aria-checked", "false");

    await user.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("Avatar builds up to two uppercase initials and falls back to C", () => {
    const { rerender } = render(<Avatar name="Maram Emad Hassan" />);
    expect(screen.getByText("ME")).toBeInTheDocument();

    rerender(<Avatar name="   " />);
    expect(screen.getByText("C")).toBeInTheDocument();
  });

  it("ErrorNote and EmptyState render messages and optional retry action", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <>
        <ErrorNote message="Network failed" onRetry={onRetry} />
        <EmptyState title="No items" hint="Create one to begin" />
      </>,
    );

    expect(screen.getByText("Network failed")).toBeInTheDocument();
    expect(screen.getByText("No items")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
