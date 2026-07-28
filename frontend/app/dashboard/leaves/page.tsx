"use client";

import {
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Filter,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  applyLeave,
  cancelLeave,
  getLeaves,
  reviewLeave,
  type LeaveWorkspace,
} from "@/features/leaves/leave-api";
import { getEmployeeOptions } from "@/features/employees/employee-api";
import { EmployeeAvatar } from "@/features/employees/employee-avatar";
import type {
  EmployeeOptions,
  LeaveRequest,
  LeaveRequestStatus,
} from "@/types/api";

const empty: LeaveWorkspace = {
  requests: [],
  leaveTypes: [],
  balances: [],
  summary: { pending: 0, approved: 0, rejected: 0, cancelled: 0 },
  currentEmployeeId: null,
};
const statusClass: Record<LeaveRequestStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 dark:bg-amber-950/40",
  APPROVED: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40",
  REJECTED: "bg-red-50 text-red-700 dark:bg-red-950/40",
  CANCELLED: "bg-slate-100 text-slate-600 dark:bg-slate-800",
};

export default function LeavesPage() {
  const [workspace, setWorkspace] = useState(empty);
  const [options, setOptions] = useState<EmployeeOptions>({
    departments: [],
    designations: [],
    managers: [],
  });
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [showApply, setShowApply] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const year = new Date().getFullYear();

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({ year: String(year) });
    if (department) query.set("departmentId", department);
    if (status) query.set("status", status);
    const result = await getLeaves(query);
    if (result.success) {
      setWorkspace(result.data);
      setError("");
    } else setError(result.message);
    setLoading(false);
  }, [department, status, year]);
  useEffect(() => {
    void getEmployeeOptions().then((result) => {
      if (result.success) setOptions(result.data);
    });
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const value = search.toLowerCase();
    return workspace.requests.filter((item) =>
      `${item.employee.firstName} ${item.employee.lastName} ${item.leaveType.name}`
        .toLowerCase()
        .includes(value),
    );
  }, [search, workspace.requests]);
  const calendar = useMemo(
    () =>
      workspace.requests
        .filter((item) => item.status === "APPROVED")
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(0, 8),
    [workspace.requests],
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("attachment");
    let attachmentName: string | null = null;
    let attachmentUrl: string | null = null;
    if (file instanceof File && file.size) {
      if (file.size > 600_000)
        return setError("Attachment must be under 600 KB.");
      attachmentName = file.name;
      attachmentUrl = await fileData(file);
    }
    const result = await applyLeave({
      leaveTypeId: String(form.get("leaveTypeId")),
      startDate: String(form.get("startDate")),
      endDate: String(form.get("endDate")),
      isHalfDay: form.get("isHalfDay") === "on",
      reason: String(form.get("reason")),
      attachmentName,
      attachmentUrl,
    });
    if (!result.success) setError(result.message);
    else {
      setShowApply(false);
      await load();
    }
  }
  async function review(
    request: LeaveRequest,
    decision: "APPROVED" | "REJECTED",
  ) {
    const comment =
      window.prompt(
        `${decision === "APPROVED" ? "Approval" : "Rejection"} comment (optional):`,
      ) ?? undefined;
    const result = await reviewLeave(request.id, decision, comment);
    if (!result.success) setError(result.message);
    else await load();
  }
  async function cancel(request: LeaveRequest) {
    if (!window.confirm("Cancel this pending leave request?")) return;
    const result = await cancelLeave(request.id);
    if (!result.success) setError(result.message);
    else await load();
  }

  return (
    <section className="space-y-5">
      <div className="leave-hero animate-rise">
        <div>
          <span className="status-capsule">TIME OFF · {year}</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold">
            Time away, without losing momentum.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Plan leave, understand balances and keep team coverage visible.
          </p>
        </div>
        <button
          onClick={() => setShowApply(true)}
          className="flex items-center justify-center gap-2 rounded-full bg-violet-200 px-5 py-3 text-sm font-extrabold text-slate-950"
        >
          <Plus className="h-4 w-4" /> Apply for leave
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {workspace.balances.slice(0, 4).map((balance) => {
          const available = balance.allocated - balance.used - balance.pending;
          const percent = balance.allocated
            ? Math.min(
                100,
                ((balance.used + balance.pending) / balance.allocated) * 100,
              )
            : 0;
          return (
            <div key={balance.id} className="futuristic-card p-5">
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-[10px] font-extrabold"
                  style={{
                    background: `${balance.leaveType.color}20`,
                    color: balance.leaveType.color,
                  }}
                >
                  {balance.leaveType.code}
                </span>
                <span className="text-xs text-muted">
                  {balance.pending} pending
                </span>
              </div>
              <p className="mt-4 text-3xl font-black">{available}</p>
              <p className="text-xs font-bold text-muted">
                {balance.leaveType.name} available
              </p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percent}%`,
                    background: balance.leaveType.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          [Clock3, "Pending", workspace.summary.pending],
          [Check, "Approved", workspace.summary.approved],
          [XCircle, "Rejected", workspace.summary.rejected],
          [CalendarDays, "Total requests", workspace.requests.length],
        ].map(([Icon, label, value]) => {
          const Component = Icon as typeof Clock3;
          return (
            <div
              key={String(label)}
              className="flex items-center gap-3 rounded-3xl border bg-[hsl(var(--panel))] p-4"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-950/40">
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
        <label className="flex flex-1 items-center gap-3 rounded-full border bg-canvas px-4">
          <Search className="h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full bg-transparent py-3 text-sm outline-none"
            placeholder="Search employee or leave type…"
          />
        </label>
        <span className="hidden items-center text-muted lg:flex">
          <Filter className="h-4 w-4" />
        </span>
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
            <option key={item}>{item}</option>
          ))}
        </select>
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
            <table className="w-full min-w-[940px] text-left">
              <thead>
                <tr className="border-b text-[10px] font-extrabold uppercase tracking-wider text-muted">
                  {[
                    "Employee",
                    "Leave type",
                    "Dates",
                    "Days",
                    "Reason",
                    "Status",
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
                      colSpan={7}
                      className="p-12 text-center text-sm text-muted"
                    >
                      Syncing leave requests…
                    </td>
                  </tr>
                ) : (
                  visible.map((request) => (
                    <tr
                      key={request.id}
                      className="border-b last:border-0 hover:bg-canvas/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <EmployeeAvatar
                            size="sm"
                            employee={request.employee}
                          />
                          <div>
                            <p className="text-sm font-extrabold">
                              {request.employee.firstName}{" "}
                              {request.employee.lastName}
                            </p>
                            <p className="text-[10px] text-muted">
                              {request.employee.department.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="rounded-full px-3 py-1 text-[10px] font-extrabold"
                          style={{
                            background: `${request.leaveType.color}20`,
                            color: request.leaveType.color,
                          }}
                        >
                          {request.leaveType.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">
                        {shortDate(request.startDate)}
                        {request.startDate !== request.endDate
                          ? ` – ${shortDate(request.endDate)}`
                          : ""}
                      </td>
                      <td className="px-4 py-3 text-sm font-black">
                        {request.days}
                      </td>
                      <td className="max-w-56 px-4 py-3">
                        <p className="truncate text-sm">{request.reason}</p>
                        {request.attachmentName && (
                          <p className="mt-1 flex items-center gap-1 text-[10px] text-brand">
                            <FileText className="h-3 w-3" />{" "}
                            {request.attachmentName}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-extrabold ${statusClass[request.status]}`}
                        >
                          {request.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {request.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => void review(request, "APPROVED")}
                                className="rounded-full bg-emerald-500 px-3 py-2 text-[10px] font-black text-white"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => void review(request, "REJECTED")}
                                className="rounded-full border px-3 py-2 text-[10px] font-black"
                              >
                                Reject
                              </button>
                              {request.employeeId ===
                                workspace.currentEmployeeId && (
                                <button
                                  onClick={() => void cancel(request)}
                                  className="rounded-full border p-2 text-red-600"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="rounded-[1.7rem] border bg-[hsl(var(--panel))] p-5 shadow-panel">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-violet-600" />
            <h3 className="font-extrabold">Team leave calendar</h3>
          </div>
          <p className="mt-1 text-xs text-muted">Upcoming approved time off</p>
          <div className="mt-5 space-y-3">
            {calendar.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border bg-canvas p-3"
              >
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xs font-black text-white"
                  style={{ background: item.leaveType.color }}
                >
                  {new Date(item.startDate).getUTCDate()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold">
                    {item.employee.firstName} {item.employee.lastName}
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    {item.leaveType.name} · {item.days} day
                  </p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {showApply && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/65 p-3 backdrop-blur-sm">
          <form
            onSubmit={(event) => void submit(event)}
            className="max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border bg-[hsl(var(--panel))] p-6 shadow-2xl"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                  Plan time away
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">
                  Apply for leave
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowApply(false)}
                className="rounded-full border p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="mt-6 block text-sm font-bold">
              Leave type
              <select
                required
                name="leaveTypeId"
                className="field-control mt-2"
              >
                <option value="">Select leave type</option>
                {workspace.leaveTypes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                Start date
                <input
                  required
                  name="startDate"
                  type="date"
                  className="field-control mt-2"
                />
              </label>
              <label className="text-sm font-bold">
                End date
                <input
                  required
                  name="endDate"
                  type="date"
                  className="field-control mt-2"
                />
              </label>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm font-bold">
              <input
                name="isHalfDay"
                type="checkbox"
                className="h-4 w-4 accent-emerald-500"
              />{" "}
              Half-day leave
            </label>
            <label className="mt-4 block text-sm font-bold">
              Reason
              <textarea
                required
                minLength={5}
                name="reason"
                className="field-control mt-2 min-h-28 resize-none"
              />
            </label>
            <label className="mt-4 block text-sm font-bold">
              Attachment{" "}
              <span className="font-normal text-muted">
                (optional, max 600 KB)
              </span>
              <input
                name="attachment"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="mt-2 block w-full rounded-2xl border bg-canvas p-3 text-sm"
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowApply(false)}
                className="rounded-full border px-5 py-3 text-sm font-extrabold"
              >
                Cancel
              </button>
              <button className="rounded-full bg-violet-600 px-6 py-3 text-sm font-extrabold text-white">
                Submit request
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function shortDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}
function fileData(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
