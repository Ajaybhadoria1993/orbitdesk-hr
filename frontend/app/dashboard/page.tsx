import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, UserPlus, UsersRound } from "lucide-react";

const metrics = [
  { label: "Total employees", value: "35", change: "+4.2%", icon: UsersRound, tone: "emerald" },
  { label: "Present today", value: "31", change: "88.6%", icon: CheckCircle2, tone: "blue" },
  { label: "Pending leaves", value: "6", change: "Needs review", icon: Clock3, tone: "amber" },
  { label: "New hires", value: "4", change: "This month", icon: UserPlus, tone: "violet" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-semibold text-brand">Monday, 28 July</p><h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Good morning, Aarav</h2><p className="mt-2 text-sm text-muted">Here is what is happening across your team today.</p></div>
        <button className="capsule-primary !w-auto !px-5">View reports <ArrowUpRight className="h-4 w-4" /></button>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, change, icon: Icon, tone }, index) => <article key={label} className="futuristic-card animate-rise p-5" style={{ animationDelay: `${index * 70}ms` }}><div className="flex items-start justify-between"><span className={`metric-icon metric-${tone}`}><Icon className="h-5 w-5" /></span><span className="status-capsule">{change}</span></div><p className="mt-5 text-sm font-semibold text-muted">{label}</p><p className="mt-1 font-display text-3xl font-extrabold tracking-tight">{value}</p></article>)}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border bg-[hsl(var(--panel))] p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="font-display text-base font-extrabold">Attendance overview</h3><p className="mt-1 text-xs text-muted">Last seven working days</p></div><span className="rounded-lg border bg-canvas px-2.5 py-1.5 text-xs font-bold">This week</span></div><div className="mt-8 flex h-52 items-end gap-3 sm:gap-5">{[72,84,78,92,88,65,82].map((height, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><div className="relative flex h-40 w-full max-w-10 items-end overflow-hidden rounded-lg bg-emerald-50 dark:bg-emerald-950/30"><div className="w-full rounded-lg bg-brand" style={{ height: `${height}%` }} /></div><span className="text-[10px] font-bold text-muted">{["M","T","W","T","F","S","S"][index]}</span></div>)}</div></section>
        <section className="rounded-2xl border bg-[hsl(var(--panel))] p-5 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="font-display text-base font-extrabold">Upcoming</h3><p className="mt-1 text-xs text-muted">Events and reminders</p></div><CalendarDays className="h-5 w-5 text-brand" /></div><div className="mt-5 space-y-3">{[["29","Jul","Quarterly town hall","10:30 AM"],["02","Aug","Payroll processing","All day"],["05","Aug","Riya's work anniversary","5 years"]].map(([day,month,title,time]) => <div key={title} className="flex items-center gap-3 rounded-xl bg-canvas p-3"><span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[hsl(var(--panel))] text-center shadow-sm"><strong className="text-sm">{day}</strong><span className="text-[9px] font-bold uppercase text-muted">{month}</span></span><div className="min-w-0"><p className="truncate text-sm font-bold">{title}</p><p className="mt-0.5 text-xs text-muted">{time}</p></div></div>)}</div></section>
      </div>
    </div>
  );
}
