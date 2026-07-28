import { Activity, LockKeyhole, Sparkles, UsersRound } from "lucide-react";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand-mark";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <main className="auth-stage grid min-h-screen overflow-hidden p-3 lg:grid-cols-[1.08fr_.92fr] lg:p-4">
      <section className="auth-vision relative hidden overflow-hidden rounded-[2.4rem] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="auth-grid absolute inset-0 opacity-30" />
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="relative z-10"><BrandMark /></div>
        <div className="relative z-10 max-w-xl">
          <span className="capsule-tag"><Sparkles className="h-3.5 w-3.5" /> Intelligence for every people decision</span>
          <h2 className="mt-7 font-display text-5xl font-extrabold leading-[1.04] tracking-[-0.055em] xl:text-6xl">Your team, moving in one direction.</h2>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">A fluid workspace for modern HR teams to understand people, remove friction, and keep work in motion.</p>
          <div className="mt-10 grid grid-cols-2 gap-3">
            <div className="login-stat"><UsersRound className="h-4 w-4 text-cyan-300" /><strong>35</strong><span>people connected</span></div>
            <div className="login-stat"><Activity className="h-4 w-4 text-cyan-300" /><strong>98.4%</strong><span>workflow uptime</span></div>
          </div>
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <p className="flex items-center gap-2 text-xs text-slate-400"><LockKeyhole className="h-3.5 w-3.5" /> Enterprise-grade session security</p>
          <span className="flex items-center gap-2 text-xs text-cyan-200"><span className="live-dot" /> Systems operational</span>
        </div>
      </section>
      <section className="relative flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="login-glow" />
        <div className="relative w-full max-w-[29rem]">
          <div className="mb-10 lg:hidden"><BrandMark /></div>
          <Suspense fallback={<div className="h-[32rem] animate-pulse rounded-[2rem] bg-white/60" />}><LoginForm /></Suspense>
        </div>
      </section>
    </main>
  );
}
