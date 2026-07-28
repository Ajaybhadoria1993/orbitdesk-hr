import { ArrowLeft, Mail } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6">
      <div className="w-full max-w-md rounded-3xl border bg-white p-8 shadow-panel">
        <BrandMark />
        <span className="mt-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-brand"><Mail className="h-6 w-6" /></span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">Reset your password</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Password recovery email delivery will be connected in a future integration phase.</p>
        <label htmlFor="recovery-email" className="mt-7 block text-sm font-semibold text-slate-700">Work email</label>
        <input id="recovery-email" type="email" placeholder="you@company.com" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" />
        <button className="mt-4 w-full rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-white">Continue</button>
        <a href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Back to login</a>
      </div>
    </main>
  );
}
