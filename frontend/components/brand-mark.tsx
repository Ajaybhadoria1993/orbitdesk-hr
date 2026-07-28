import { Workflow } from "lucide-react";

export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-md shadow-emerald-900/15">
        <Workflow className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block font-display text-xl font-extrabold leading-none tracking-tight">
          OrbitDesk HR
        </span>
        <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          People, perfectly aligned
        </span>
      </span>
    </div>
  );
}
