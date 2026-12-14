import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Get started",
  description: "Answer a few short questions to set up your Compass workspace.",
  alternates: { canonical: "/onboarding" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
