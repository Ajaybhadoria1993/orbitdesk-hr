"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  getEmployeeOptions,
  getEmployees,
  setEmployeeStatus,
  updateEmployee,
  type EmployeePayload,
} from "@/features/employees/employee-api";
import { EmployeeAvatar } from "@/features/employees/employee-avatar";
import { EmployeeForm } from "@/features/employees/employee-form";
import type { Employee, EmployeeOptions, EmployeeStatus } from "@/types/api";

const emptyOptions: EmployeeOptions = {
  departments: [],
  designations: [],
  managers: [],
};
const statusStyle: Record<EmployeeStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40",
  INACTIVE: "bg-slate-100 text-slate-600 dark:bg-slate-800",
  ON_LEAVE: "bg-amber-50 text-amber-700 dark:bg-amber-950/40",
  TERMINATED: "bg-red-50 text-red-700 dark:bg-red-950/40",
};

export default function EmployeesPage() {
  const [items, setItems] = useState<Employee[]>([]);
  const [options, setOptions] = useState<EmployeeOptions>(emptyOptions);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [formEmployee, setFormEmployee] = useState<Employee | null | undefined>(
    undefined,
  );
  const [detail, setDetail] = useState<Employee | null>(null);
  const [menu, setMenu] = useState<string | null>(null);

  const load = useCallback(
    async (page = pagination.page) => {
      setLoading(true);
      const query = new URLSearchParams({
        page: String(page),
        pageSize: "10",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      if (search) query.set("search", search);
      if (department) query.set("departmentId", department);
      if (status) query.set("status", status);
      const result = await getEmployees(query);
      if (result.success) {
        setItems(result.data.items);
        setPagination(result.data.pagination);
        setError("");
      } else setError(result.message);
      setLoading(false);
    },
    [department, pagination.page, search, status],
  );

  useEffect(() => {
    void getEmployeeOptions().then((result) => {
      if (result.success) setOptions(result.data);
    });
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => void load(1), 250);
    return () => clearTimeout(timer);
  }, [search, department, status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(payload: EmployeePayload) {
    setBusy(true);
    const result = formEmployee
      ? await updateEmployee(formEmployee.id, payload)
      : await createEmployee(payload);
    setBusy(false);
    if (!result.success) return setError(result.message);
    setFormEmployee(undefined);
    const optionResult = await getEmployeeOptions();
    if (optionResult.success) setOptions(optionResult.data);
    await load();
  }
  async function view(id: string) {
    const result = await getEmployee(id);
    if (result.success) setDetail(result.data);
    else setError(result.message);
  }
  async function changeStatus(employee: Employee) {
    const next = employee.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const result = await setEmployeeStatus(employee.id, next);
    if (result.success) await load();
    else setError(result.message);
    setMenu(null);
  }
  async function remove(employee: Employee) {
    if (
      !window.confirm(
        `Delete ${employee.firstName} ${employee.lastName}? This record will be archived.`,
      )
    )
      return;
    const result = await deleteEmployee(employee.id);
    if (result.success) await load();
    else setError(result.message);
  }

  return (
    <section className="space-y-5">
      <div className="employee-hero animate-rise">
        <div>
          <span className="status-capsule">PEOPLE DIRECTORY · LIVE DATA</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
            Your team, in one orbit.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Search, organize, and maintain every employee record from a secure
            company workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-right backdrop-blur">
            <p className="text-2xl font-black">{pagination.total}</p>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-100">
              People
            </p>
          </div>
          <button
            onClick={() => setFormEmployee(null)}
            className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg"
          >
            <Plus className="h-4 w-4" /> Add employee
          </button>
        </div>
      </div>

      <div className="rounded-[1.7rem] border bg-[hsl(var(--panel))] p-3 shadow-panel">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-full border bg-canvas px-4">
            <Search className="h-4 w-4 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent py-3 text-sm outline-none"
              placeholder="Search name, email or employee ID…"
            />
          </label>
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="rounded-full border bg-canvas px-4 py-3 text-sm font-semibold"
          >
            <option value="">All departments</option>
            {options.departments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-full border bg-canvas px-4 py-3 text-sm font-semibold"
          >
            <option value="">All statuses</option>
            {["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"].map((item) => (
              <option key={item}>{item.replace("_", " ")}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="overflow-visible rounded-[1.7rem] border bg-[hsl(var(--panel))] shadow-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-b text-[10px] font-extrabold uppercase tracking-[.14em] text-muted">
                {[
                  "Employee",
                  "Employee ID",
                  "Department",
                  "Role",
                  "Joining",
                  "Status",
                  "Location",
                  "",
                ].map((heading) => (
                  <th key={heading} className="px-5 py-4">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-12 text-center text-sm text-muted"
                  >
                    Syncing employee records…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center">
                    <Users className="mx-auto h-8 w-8 text-muted" />
                    <p className="mt-3 font-extrabold">No employees found</p>
                    <p className="text-sm text-muted">
                      Try changing the filters or add your first employee.
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((employee) => (
                  <tr
                    key={employee.id}
                    className="border-b last:border-0 hover:bg-canvas/60"
                  >
                    <td className="px-5 py-4">
                      <button
                        onClick={() => void view(employee.id)}
                        className="flex items-center gap-3 text-left"
                      >
                        <EmployeeAvatar employee={employee} />
                        <span>
                          <span className="block text-sm font-extrabold">
                            {employee.firstName} {employee.lastName}
                          </span>
                          <span className="block text-xs text-muted">
                            {employee.workEmail}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold">
                      {employee.employeeCode}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      {employee.department.name}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      {employee.designation.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted">
                      {new Date(employee.joiningDate).toLocaleDateString(
                        "en-IN",
                        { day: "2-digit", month: "short", year: "numeric" },
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${statusStyle[employee.status]}`}
                      >
                        {employee.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted">
                      {employee.location ?? "—"}
                    </td>
                    <td className="relative px-5 py-4">
                      <button
                        onClick={() =>
                          setMenu(menu === employee.id ? null : employee.id)
                        }
                        className="rounded-full border p-2"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {menu === employee.id && (
                        <div className="absolute right-5 top-12 z-20 w-48 rounded-2xl border bg-[hsl(var(--panel))] p-2 shadow-xl">
                          <button
                            onClick={() => void view(employee.id)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-canvas"
                          >
                            <Eye className="h-4 w-4" /> View profile
                          </button>
                          <button
                            onClick={() => {
                              setFormEmployee(employee);
                              setMenu(null);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-canvas"
                          >
                            <Pencil className="h-4 w-4" /> Edit
                          </button>
                          <button
                            onClick={() => void changeStatus(employee)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-canvas"
                          >
                            {employee.status === "ACTIVE"
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                          <button
                            onClick={() => void remove(employee)}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t px-5 py-4">
          <p className="text-xs text-muted">
            Page {pagination.page} of {pagination.totalPages} ·{" "}
            {pagination.total} records
          </p>
          <div className="flex gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => void load(pagination.page - 1)}
              className="rounded-full border p-2 disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => void load(pagination.page + 1)}
              className="rounded-full border p-2 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {formEmployee !== undefined && (
        <EmployeeForm
          employee={formEmployee}
          options={options}
          busy={busy}
          onClose={() => setFormEmployee(undefined)}
          onSubmit={submit}
        />
      )}
      {detail && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/65 p-3 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[2rem] border bg-[hsl(var(--panel))] p-7 shadow-2xl">
            <div className="flex justify-end">
              <button
                onClick={() => setDetail(null)}
                className="rounded-full border p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="-mt-2 flex flex-col items-center text-center">
              <EmployeeAvatar employee={detail} size="lg" />
              <span
                className={`mt-4 rounded-full px-3 py-1 text-[10px] font-extrabold ${statusStyle[detail.status]}`}
              >
                {detail.status.replace("_", " ")}
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold">
                {detail.firstName} {detail.lastName}
              </h2>
              <p className="text-sm text-muted">
                {detail.designation.name} · {detail.department.name}
              </p>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                [Mail, "Work email", detail.workEmail],
                [MapPin, "Location", detail.location ?? "Not set"],
                [
                  Users,
                  "Manager",
                  detail.manager
                    ? `${detail.manager.firstName} ${detail.manager.lastName}`
                    : "No manager",
                ],
                [
                  Users,
                  "Direct reports",
                  String(detail.directReports?.length ?? 0),
                ],
              ].map(([Icon, label, value]) => {
                const Component = Icon as typeof Mail;
                return (
                  <div
                    key={String(label)}
                    className="rounded-2xl border bg-canvas p-4"
                  >
                    <Component className="h-4 w-4 text-brand" />
                    <p className="mt-3 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                      {String(label)}
                    </p>
                    <p className="mt-1 text-sm font-bold">{String(value)}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex justify-center gap-2">
              <button
                onClick={() => {
                  setFormEmployee(detail);
                  setDetail(null);
                }}
                className="rounded-full bg-brand px-5 py-3 text-sm font-extrabold text-white"
              >
                Edit employee
              </button>
              <a
                href={`mailto:${detail.workEmail}`}
                className="rounded-full border px-5 py-3 text-sm font-extrabold"
              >
                Send email
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
