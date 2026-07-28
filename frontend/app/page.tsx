import { ArrowUpRight, CheckCircle2, Database, Layers3, Server } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

const foundations = [
  {
    icon: Layers3,
    title: "Independent applications",
    text: "Next.js and Express live in separate, deployable workspaces.",
  },
  {
    icon: Database,
    title: "PostgreSQL foundation",
    text: "Prisma models establish users, roles, and modular permissions.",
  },
  {
    icon: Server,
    title: "API ready",
    text: "Validated configuration, secure defaults, health checks, and consistent responses.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-canvas text-ink">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <BrandMark />
        <span className="rounded-full border border-line bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-600 backdrop-blur">
          Foundation · Phase 1
        </span>
      </nav>

      <section className="relative z-10 mx-auto grid max-w-7xl gap-14 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-28 lg:pt-24">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Project foundation is ready
          </div>
          <h1 className="font-display text-5xl font-bold leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
            People operations,
            <span className="block text-brand">built to flow.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            OrbitDesk HR gives growing teams a reliable foundation for employee
            operations, access control, and the HR experiences still to come.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#foundation"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-brand-dark focus:outline-none focus:ring-4 focus:ring-emerald-200"
            >
              Explore foundation
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <span className="text-sm text-slate-500">Authentication arrives in Phase 2</span>
          </div>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="w-full rounded-[2rem] border border-white/80 bg-white/80 p-3 shadow-panel backdrop-blur-xl">
            <div className="rounded-[1.45rem] bg-slate-950 p-6 text-white sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">System status</p>
                  <p className="mt-1 font-display text-xl font-semibold">OrbitDesk foundation</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_16px_#34d399]" />
                </span>
              </div>
              <div className="grid gap-3 pt-5 sm:grid-cols-2">
                {["Web workspace", "API service", "Database schema", "RBAC seed"].map((item) => (
                  <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-slate-400">{item}</p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Configured
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-emerald-400 p-4 text-slate-950">
                <p className="text-xs font-bold uppercase tracking-wider">Architecture</p>
                <p className="mt-1 font-display text-lg font-bold">Clean boundaries. Independent deployment.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="foundation" className="relative z-10 border-t border-line bg-white/65">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-12 md:grid-cols-3 lg:px-8">
          {foundations.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-lg font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
