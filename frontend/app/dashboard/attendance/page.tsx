"use client";

import {
  CalendarDays,
  Check,
  Clock3,
  Download,
  LogIn,
  LogOut,
  Pencil,
  Search,
  Timer,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  checkIn,
  checkOut,
  getAttendance,
  requestCorrection,
  reviewCorrection,
  saveAttendance,
} from "@/features/attendance/attendance-api";
import { getEmployeeOptions } from "@/features/employees/employee-api";
import { EmployeeAvatar } from "@/features/employees/employee-avatar";
import type {
  AttendanceCorrection,
  AttendanceRecord,
  AttendanceStatus,
  EmployeeOptions,
} from "@/types/api";

const statusClass: Record<AttendanceStatus, string> = {
  PRESENT: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40",
  ABSENT: "bg-red-50 text-red-700 dark:bg-red-950/40",
  HALF_DAY: "bg-amber-50 text-amber-700 dark:bg-amber-950/40",
  WORK_FROM_HOME: "bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40",
  PAID_LEAVE: "bg-violet-50 text-violet-700 dark:bg-violet-950/40",
  UNPAID_LEAVE: "bg-orange-50 text-orange-700 dark:bg-orange-950/40",
  HOLIDAY: "bg-pink-50 text-pink-700 dark:bg-pink-950/40",
  WEEKEND: "bg-slate-100 text-slate-600 dark:bg-slate-800",
};

export default function AttendancePage() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    present: 0,
    absent: 0,
    halfDay: 0,
    totalMinutes: 0,
    overtimeMinutes: 0,
  });
  const [corrections, setCorrections] = useState<AttendanceCorrection[]>([]);
  const [options, setOptions] = useState<EmployeeOptions>({
    departments: [],
    designations: [],
    managers: [],
  });
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    setDateFrom(
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
        .toISOString()
        .slice(0, 10),
    );
    setDateTo(now.toISOString().slice(0, 10));
    void getEmployeeOptions().then((result) => {
      if (result.success) setOptions(result.data);
    });
  }, []);

  const load = useCallback(async () => {
    if (!dateFrom || !dateTo) return;
    setLoading(true);
    const query = new URLSearchParams({ dateFrom, dateTo });
    if (department) query.set("departmentId", department);
    if (status) query.set("status", status);
    const result = await getAttendance(query);
    if (result.success) {
      setRecords(result.data.records);
      setSummary(result.data.summary);
      setCorrections(result.data.corrections);
      setError("");
    } else setError(result.message);
    setLoading(false);
  }, [dateFrom, dateTo, department, status]);
  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const value = search.toLowerCase();
    return records.filter(
      (record) =>
        `${record.employee.firstName} ${record.employee.lastName}`
          .toLowerCase()
          .includes(value) ||
        record.employee.employeeCode.toLowerCase().includes(value),
    );
  }, [records, search]);
  const calendar = useMemo(() => {
    const days = new Map<string, AttendanceRecord[]>();
    records.forEach((record) => {
      const key = record.date.slice(0, 10);
      days.set(key, [...(days.get(key) ?? []), record]);
    });
    return [...days.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [records]);

  async function punch(action: "in" | "out") {
    const result = action === "in" ? await checkIn() : await checkOut();
    if (!result.success) setError(result.message);
    else await load();
  }
  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const data = new FormData(event.currentTarget);
    const date = editing.date.slice(0, 10);
    const toIso = (value: FormDataEntryValue | null) =>
      value ? new Date(`${date}T${String(value)}:00`).toISOString() : null;
    const result = await saveAttendance({
      employeeId: editing.employeeId,
      date,
      checkIn: toIso(data.get("checkIn")),
      checkOut: toIso(data.get("checkOut")),
      status: String(data.get("status")) as AttendanceStatus,
      notes: String(data.get("notes") ?? ""),
    });
    if (!result.success) setError(result.message);
    else {
      setEditing(null);
      await load();
    }
  }
  async function correction(record: AttendanceRecord) {
    const reason = window.prompt(
      "Why should this attendance record be corrected?",
    );
    if (!reason) return;
    const result = await requestCorrection({
      attendanceId: record.id,
      requestedCheckIn: record.checkIn,
      requestedCheckOut: record.checkOut,
      reason,
    });
    if (!result.success) setError(result.message);
    else await load();
  }
  async function review(id: string, decision: "APPROVED" | "REJECTED") {
    const result = await reviewCorrection(id, decision);
    if (!result.success) setError(result.message);
    else await load();
  }
  function exportCsv() {
    const rows = [
      [
        "Date",
        "Employee ID",
        "Name",
        "Department",
        "Status",
        "Check In",
        "Check Out",
        "Hours",
      ],
      ...visible.map((record) => [
        record.date.slice(0, 10),
        record.employee.employeeCode,
        `${record.employee.firstName} ${record.employee.lastName}`,
        record.employee.department.name,
        record.status,
        time(record.checkIn),
        time(record.checkOut),
        hours(record.totalMinutes),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `attendance-${dateFrom}-${dateTo}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <section className="space-y-5">
      <div className="attendance-hero animate-rise">
        <div>
          <span className="status-capsule">TIME & PRESENCE · LIVE</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold">
            Every workday, clearly accounted for.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Track arrivals, working hours, remote days and corrections from one
            reliable timeline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void punch("in")}
            className="attendance-action"
          >
            <LogIn className="h-4 w-4" /> Check in
          </button>
          <button
            onClick={() => void punch("out")}
            className="attendance-action secondary"
          >
            <LogOut className="h-4 w-4" /> Check out
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          [UserCheck, "Present", summary.present],
          [UserX, "Absent", summary.absent],
          [Clock3, "Half days", summary.halfDay],
          [Timer, "Total hours", hours(summary.totalMinutes)],
          [Timer, "Overtime", hours(summary.overtimeMinutes)],
        ].map(([Icon, label, value]) => {
          const Component = Icon as typeof UserCheck;
          return (
            <div
              key={String(label)}
              className="futuristic-card flex items-center gap-3 p-4"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-50 text-brand dark:bg-emerald-950/40">
                <Component className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xl font-black">{String(value)}</p>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">
                  {String(label)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-[1.7rem] border bg-[hsl(var(--panel))] p-3 shadow-panel lg:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-full border bg-canvas px-4">
          <Search className="h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-transparent py-3 text-sm outline-none"
            placeholder="Search employee…"
          />
        </label>
        <input
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
          className="rounded-full border bg-canvas px-4 py-3 text-sm"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(event) => setDateTo(event.target.value)}
          className="rounded-full border bg-canvas px-4 py-3 text-sm"
        />
        <select
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          className="rounded-full border bg-canvas px-4 py-3 text-sm"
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
          className="rounded-full border bg-canvas px-4 py-3 text-sm"
        >
          <option value="">All statuses</option>
          {Object.keys(statusClass).map((item) => (
            <option key={item}>{item.replaceAll("_", " ")}</option>
          ))}
        </select>
        <button
          onClick={exportCsv}
          className="flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-extrabold"
        >
          <Download className="h-4 w-4" /> CSV
        </button>
      </div>

      {error && (
        <div className="flex justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-5 2xl:grid-cols-[1fr_22rem]">
        <div className="overflow-hidden rounded-[1.7rem] border bg-[hsl(var(--panel))] shadow-panel">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left">
              <thead>
                <tr className="border-b text-[10px] font-extrabold uppercase tracking-wider text-muted">
                  {[
                    "Employee",
                    "Date",
                    "Status",
                    "Check in",
                    "Check out",
                    "Working",
                    "Variance",
                    "",
                  ].map((item) => (
                    <th key={item} className="px-4 py-4">
                      {item}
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
                      Syncing attendance…
                    </td>
                  </tr>
                ) : (
                  visible.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b last:border-0 hover:bg-canvas/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            size="sm"
                            employee={record.employee}
                          />
                          <div>
                            <p className="text-sm font-extrabold">
                              {record.employee.firstName}{" "}
                              {record.employee.lastName}
                            </p>
                            <p className="text-[10px] text-muted">
                              {record.employee.employeeCode} ·{" "}
                              {record.employee.department.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {new Date(record.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${statusClass[record.status]}`}
                        >
                          {record.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {time(record.checkIn)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {time(record.checkOut)}
                      </td>
                      <td className="px-4 py-3 text-sm font-bold">
                        {hours(record.totalMinutes)}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {record.lateMinutes
                          ? `${record.lateMinutes}m late`
                          : record.overtimeMinutes
                            ? `${record.overtimeMinutes}m OT`
                            : "On time"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditing(record)}
                            className="rounded-full border p-2"
                            aria-label="Edit attendance"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => void correction(record)}
                            className="rounded-full border px-3 py-2 text-[10px] font-extrabold"
                          >
                            Correct
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[1.7rem] border bg-[hsl(var(--panel))] p-5 shadow-panel">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand" />
              <h3 className="font-extrabold">Monthly pulse</h3>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {calendar.map(([date, items]) => {
                const present = items.filter(
                  (item) =>
                    item.status === "PRESENT" ||
                    item.status === "WORK_FROM_HOME",
                ).length;
                return (
                  <div
                    key={date}
                    className="rounded-xl border bg-canvas p-2 text-center"
                    title={`${present}/${items.length} present`}
                  >
                    <p className="text-[10px] font-bold text-muted">
                      {Number(date.slice(8, 10))}
                    </p>
                    <span
                      className={`mx-auto mt-1 block h-2 w-2 rounded-full ${present === items.length ? "bg-emerald-500" : present ? "bg-amber-500" : "bg-red-500"}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-[1.7rem] border bg-[hsl(var(--panel))] p-5 shadow-panel">
            <h3 className="font-extrabold">Pending corrections</h3>
            <p className="mt-1 text-xs text-muted">
              {corrections.length} awaiting review
            </p>
            <div className="mt-4 space-y-2">
              {corrections.slice(0, 5).map((item) => (
                <div key={item.id} className="rounded-2xl border bg-canvas p-3">
                  <p className="text-xs font-extrabold">
                    {item.employee.firstName} {item.employee.lastName}
                  </p>
                  <p className="mt-1 text-[10px] text-muted">{item.reason}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => void review(item.id, "APPROVED")}
                      className="flex flex-1 items-center justify-center gap-1 rounded-full bg-emerald-500 py-2 text-[10px] font-black text-white"
                    >
                      <Check className="h-3 w-3" /> Approve
                    </button>
                    <button
                      onClick={() => void review(item.id, "REJECTED")}
                      className="flex-1 rounded-full border py-2 text-[10px] font-black"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {editing && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/65 p-3 backdrop-blur-sm">
          <form
            onSubmit={(event) => void saveEdit(event)}
            className="w-full max-w-lg rounded-[2rem] border bg-[hsl(var(--panel))] p-6 shadow-2xl"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand">
                  Manual attendance
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">
                  {editing.employee.firstName} {editing.employee.lastName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                Check in
                <input
                  name="checkIn"
                  type="time"
                  defaultValue={inputTime(editing.checkIn)}
                  className="field-control mt-2"
                />
              </label>
              <label className="text-sm font-bold">
                Check out
                <input
                  name="checkOut"
                  type="time"
                  defaultValue={inputTime(editing.checkOut)}
                  className="field-control mt-2"
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-bold">
              Status
              <select
                name="status"
                defaultValue={editing.status}
                className="field-control mt-2"
              >
                {Object.keys(statusClass).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-bold">
              Notes
              <textarea
                name="notes"
                defaultValue={editing.notes ?? ""}
                className="field-control mt-2 min-h-24 resize-none"
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border px-5 py-3 text-sm font-extrabold"
              >
                Cancel
              </button>
              <button className="rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white">
                Save attendance
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function time(value: string | null) {
  return value
    ? new Date(value).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}
function inputTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
function hours(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
