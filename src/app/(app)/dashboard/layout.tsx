import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your goals, habits and progress at a glance.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
