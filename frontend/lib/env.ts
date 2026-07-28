import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_SESSION_COOKIE: z.string().min(1),
});

export const env = clientEnvSchema.parse({
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
  NEXT_PUBLIC_SESSION_COOKIE:
    process.env.NEXT_PUBLIC_SESSION_COOKIE ?? "orbitdesk_session",
});
