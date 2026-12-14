import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ProfileProvider } from "@/lib/profile";

const description =
  "Compass helps you find your direction, set personal goals, build habits and plan your career learning in one place.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Compass: goals, habits and career direction", template: "%s | Compass" },
  description,
  applicationName: "Compass",
  openGraph: { type: "website", siteName: "Compass", title: "Compass", description, locale: "en_US" },
  twitter: { card: "summary", title: "Compass", description },
};

export const viewport: Viewport = { themeColor: "#0E7C63" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ProfileProvider>{children}</ProfileProvider>
      </body>
    </html>
  );
}
