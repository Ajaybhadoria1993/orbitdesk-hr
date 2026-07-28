import { apiClient } from "@/services/api-client";
import type { AuthUser } from "@/types/api";

export function loginRequest(credentials: { email: string; password: string }) {
  return apiClient<{ user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function getSession() {
  return apiClient<{ user: AuthUser }>("/auth/me");
}

export function logoutRequest() {
  return apiClient<null>("/auth/logout", { method: "POST" });
}
