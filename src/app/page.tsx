import type { Metadata } from "next";
import Link from "next/link";
import HomeRedirect from "@/components/home-redirect";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <HomeRedirect />
      <h1 className="text-3xl font-semibold text-ink">Compass</h1>
      <p className="mt-3 text-slate-500">Find your direction, set goals and build habits that stick.</p>
      <Link href="/onboarding" className="mt-6 font-semibold text-compass-700 underline">
        Get started
      </Link>
    </main>
  );
}
