"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthUser } from "@/types/api";
import { getSession, logoutRequest } from "./auth-api";

export function useSession() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      const result = await getSession();
      setUser(result.success ? result.data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => void load(), [load]);

  async function logout() {
    await logoutRequest();
    window.location.assign("/login");
  }
  return { user, loading, logout };
}
