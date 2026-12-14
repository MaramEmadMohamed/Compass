import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Habits & Lifestyle",
  description: "Build daily habits and follow your streaks.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
