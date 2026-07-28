"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { AuthUser } from "@/types/api";
import { useSession } from "./use-session";

export function SessionGuard({
  children,
}: {
  children: (user: AuthUser, logout: () => Promise<void>) => React.ReactNode;
}) {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (!session.loading && !session.user) router.replace("/login");
  }, [router, session.loading, session.user]);

  if (session.loading) return <div className="grid min-h-screen place-items-center bg-canvas"><div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-100 border-t-brand" /></div>;
  if (!session.user) return null;
  return children(session.user, session.logout);
}
