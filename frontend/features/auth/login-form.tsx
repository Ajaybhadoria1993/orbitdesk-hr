"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { loginRequest } from "./auth-api";
import { demoAccounts } from "./demo-accounts";

const schema = z.object({
  email: z.string().email("Enter a valid work email"),
  password: z.string().min(6, "Password must contain at least 6 characters"),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@orbitdesk.test", password: "demo123" },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      const result = await loginRequest(values);
      if (!result.success) return setServerError(result.message);
      const returnTo = searchParams.get("returnTo");
      router.replace(returnTo?.startsWith("/") ? returnTo : "/dashboard");
      router.refresh();
    } catch {
      setServerError(
        "Unable to reach the OrbitDesk API. Make sure the backend is running.",
      );
    }
  }

  function selectDemo(email: string) {
    form.setValue("email", email, { shouldValidate: true });
    form.setValue("password", "demo123", { shouldValidate: true });
    setServerError(null);
  }

  if (!mounted) {
    return (
      <div
        className="capsule-card min-h-[34rem] animate-pulse"
        aria-label="Loading secure login"
      >
        <div className="h-12 w-12 rounded-full bg-slate-100" />
        <div className="mt-7 h-9 w-52 rounded-full bg-slate-100" />
        <div className="mt-3 h-5 w-72 max-w-full rounded-full bg-slate-100" />
        <div className="mt-10 h-14 rounded-full bg-slate-100" />
        <div className="mt-5 h-14 rounded-full bg-slate-100" />
        <div className="mt-5 h-14 rounded-full bg-emerald-100" />
      </div>
    );
  }

  return (
    <div className="capsule-card animate-rise">
      <div className="mb-8">
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full border border-cyan-200 bg-cyan-50 text-brand shadow-[0_0_30px_rgba(34,211,238,.18)]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sign in to your secure OrbitDesk workspace.
        </p>
      </div>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >
        <div>
          <label
            htmlFor="email"
            className="text-sm font-semibold text-slate-700"
          >
            Work email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...form.register("email")}
            className="capsule-input mt-2"
          />
          {form.formState.errors.email && (
            <p className="mt-1.5 text-xs text-red-600">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-slate-700"
            >
              Password
            </label>
            <a
              href="/forgot-password"
              className="text-xs font-semibold text-brand hover:underline"
            >
              Forgot password?
            </a>
          </div>
          <div className="relative mt-2">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              {...form.register("password")}
              className="capsule-input pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {form.formState.errors.password && (
            <p className="mt-1.5 text-xs text-red-600">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>
        {serverError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="capsule-primary group"
        >
          {form.formState.isSubmitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Sign in securely <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="my-7 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Demo access
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {demoAccounts.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => selectDemo(account.email)}
            className="demo-capsule"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-extrabold text-slate-600">
              {account.initials}
            </span>
            <span>
              <span className="block text-xs font-bold text-slate-700">
                {account.role}
              </span>
              <span className="block text-[10px] text-slate-400">
                Use account
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">
        All demo accounts use password{" "}
        <strong className="text-slate-600">demo123</strong>
      </p>
    </div>
  );
}
