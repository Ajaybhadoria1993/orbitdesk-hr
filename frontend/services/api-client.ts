import { env } from "@/lib/env";
import type { ApiResponse } from "@/types/api";

export async function apiClient<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  return (await response.json()) as ApiResponse<T>;
}
