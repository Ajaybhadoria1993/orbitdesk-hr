import { Construction } from "lucide-react";

const moduleNames: Record<string, string> = {
  employees: "Employee Management",
  attendance: "Attendance Management",
  leaves: "Leave Management",
  payroll: "Payroll Management",
  recruitment: "Recruitment & ATS",
  performance: "Performance Management",
  departments: "Departments & Designations",
  documents: "Document Management",
  announcements: "Announcements",
  holidays: "Holiday Calendar",
  reports: "Reports & Analytics",
  users: "Users & Roles",
  "audit-logs": "Audit Logs",
  settings: "Company Settings",
};

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const name = moduleNames[module] ?? "OrbitDesk Module";
  return (
    <section className="grid min-h-[calc(100vh-9rem)] place-items-center rounded-3xl border border-dashed bg-[hsl(var(--panel))] p-8 text-center">
      <div className="max-w-md"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-brand dark:bg-emerald-950/40"><Construction className="h-7 w-7" /></span><p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-brand">Module foundation ready</p><h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">{name}</h2><p className="mt-3 leading-7 text-muted">This route is connected to the role-aware application shell. Its complete workflows will be delivered in the corresponding module phase.</p></div>
    </section>
  );
}
