import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, vi } from "vitest";
import { resetDb } from "@/lib/local-db";

export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

export const navigationState = {
  pathname: "/dashboard",
  params: {} as Record<string, string>,
};

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  usePathname: () => navigationState.pathname,
  useParams: () => navigationState.params,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    React.createElement("a", { href, ...rest }, children),
}));

if (typeof window !== "undefined") {
  if (!window.ResizeObserver) {
    window.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (!window.HTMLElement.prototype.scrollIntoView) {
    window.HTMLElement.prototype.scrollIntoView = () => {};
  }
}

beforeEach(() => {
  window.localStorage.clear();
  resetDb();
  mockRouter.push.mockReset();
  mockRouter.replace.mockReset();
  navigationState.pathname = "/dashboard";
  navigationState.params = {};
  vi.spyOn(window, "confirm").mockImplementation(() => true);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
