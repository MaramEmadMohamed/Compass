import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Personal Goals",
  description: "Set personal goals and track their progress.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
