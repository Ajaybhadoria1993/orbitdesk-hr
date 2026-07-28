"use client";

import { AppShell } from "@/components/app-shell";
import { SessionGuard } from "@/features/auth/session-guard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGuard>
      {(user, logout) => <AppShell user={user} logout={logout}>{children}</AppShell>}
    </SessionGuard>
  );
}
