"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDb } from "@/lib/local-db";

export default function HomeRedirect() {
  const router = useRouter();

  useEffect(() => {
    // First visit goes through the short onboarding; after that straight to the dashboard.
    const seen = window.localStorage.getItem("compass.onboardingSeen") === "1";
    const done = getDb().onboarding.completedAt !== null;
    router.replace(done || seen ? "/dashboard" : "/onboarding");
  }, [router]);

  return null;
}
