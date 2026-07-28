import { ArrowLeft, ShieldX } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
      <div className="max-w-md">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600"><ShieldX className="h-8 w-8" /></span>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-red-600">Access denied</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">You cannot access this page</h1>
        <p className="mt-4 leading-7 text-slate-500">Your assigned role does not include permission for this area.</p>
        <Link href="/dashboard" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"><ArrowLeft className="h-4 w-4" /> Return to dashboard</Link>
      </div>
    </main>
  );
}
