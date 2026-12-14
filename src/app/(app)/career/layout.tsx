import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Career & Learning",
  description: "Plan your career path and track what you are learning.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
