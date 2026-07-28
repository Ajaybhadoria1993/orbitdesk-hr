import type { Metadata } from "next";
import { PipCompanion } from "@/components/pip-companion";
import "./globals.css";

export const metadata: Metadata = {
  title: "OrbitDesk HR | People Operations, Perfectly Aligned",
  description: "A modern people operations workspace for growing teams.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}<PipCompanion /></body>
    </html>
  );
}
