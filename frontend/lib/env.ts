import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z
    .string()
    .refine(
      (value) =>
        value.startsWith("/") || z.string().url().safeParse(value).success,
      "NEXT_PUBLIC_API_URL must be a relative path or valid URL",
    ),
  NEXT_PUBLIC_SESSION_COOKIE: z.string().min(1),
});

export const env = clientEnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  NEXT_PUBLIC_SESSION_COOKIE:
    process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "orbitdesk_session",
});
