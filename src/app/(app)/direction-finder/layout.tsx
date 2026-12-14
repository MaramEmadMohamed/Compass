import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Direction Finder",
  description: "Explore which direction fits you.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
