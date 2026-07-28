"use client";

import { X } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  Employee,
  EmployeeOptions,
  EmployeeStatus,
  EmploymentType,
} from "@/types/api";
import type { EmployeePayload } from "./employee-api";
import { AvatarSelector } from "./employee-avatar";

const empty: EmployeePayload = {
  employeeCode: "",
  firstName: "",
  lastName: "",
  workEmail: "",
  phone: "",
  departmentId: "",
  designationId: "",
  managerId: null,
  joiningDate: new Date().toISOString().slice(0, 10),
  employmentType: "FULL_TIME",
  status: "ACTIVE",
  location: "",
  avatarType: "INITIALS",
  avatarUrl: null,
  avatarKey: null,
  avatarColor: "#10b981",
};

export function EmployeeForm({
  employee,
  options,
  busy,
  onClose,
  onSubmit,
}: {
  employee?: Employee | null;
  options: EmployeeOptions;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: EmployeePayload) => Promise<void>;
}) {
  const [form, setForm] = useState<EmployeePayload>(
    employee
      ? {
          employeeCode: employee.employeeCode,
          firstName: employee.firstName,
          lastName: employee.lastName,
          workEmail: employee.workEmail,
          phone: employee.phone,
          departmentId: employee.department.id,
          designationId: employee.designation.id,
          managerId: employee.manager?.id ?? null,
          joiningDate: employee.joiningDate.slice(0, 10),
          employmentType: employee.employmentType,
          status: employee.status,
          location: employee.location,
          avatarType: employee.avatarType,
          avatarUrl: employee.avatarUrl,
          avatarKey: employee.avatarKey,
          avatarColor: employee.avatarColor,
        }
      : empty,
  );
  const [error, setError] = useState("");
  const designations = useMemo(
    () =>
      options.designations.filter(
        (item) => item.departmentId === form.departmentId,
      ),
    [options.designations, form.departmentId],
  );
  const field = (key: keyof EmployeePayload, value: string | null) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.departmentId || !form.designationId)
      return setError("Department and designation are required.");
    setError("");
    await onSubmit(form);
  }
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/65 p-3 backdrop-blur-sm">
      <form
        onSubmit={(event) => void submit(event)}
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border bg-[hsl(var(--panel))] p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-brand">
              {employee ? "Update record" : "New teammate"}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              {employee ? "Edit employee" : "Add employee"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["employeeCode", "Employee ID"],
              ["firstName", "First name"],
              ["lastName", "Last name"],
              ["workEmail", "Work email"],
              ["phone", "Phone"],
              ["location", "Location"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-sm font-bold">
              {label}
              <input
                required={[
                  "employeeCode",
                  "firstName",
                  "lastName",
                  "workEmail",
                ].includes(key)}
                type={key === "workEmail" ? "email" : "text"}
                value={form[key] ?? ""}
                onChange={(event) => field(key, event.target.value)}
                className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal outline-none focus:border-emerald-500"
              />
            </label>
          ))}
          <label className="text-sm font-bold">
            Department
            <select
              required
              value={form.departmentId}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  departmentId: event.target.value,
                  designationId: "",
                }))
              }
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            >
              <option value="">Select department</option>
              {options.departments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Designation
            <select
              required
              value={form.designationId}
              onChange={(event) => field("designationId", event.target.value)}
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            >
              <option value="">Select designation</option>
              {designations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Manager
            <select
              value={form.managerId ?? ""}
              onChange={(event) =>
                field("managerId", event.target.value || null)
              }
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            >
              <option value="">No manager</option>
              {options.managers
                .filter((item) => item.id !== employee?.id)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.firstName} {item.lastName}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Joining date
            <input
              required
              type="date"
              value={form.joiningDate}
              onChange={(event) => field("joiningDate", event.target.value)}
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            />
          </label>
          <label className="text-sm font-bold">
            Employment type
            <select
              value={form.employmentType}
              onChange={(event) =>
                field("employmentType", event.target.value as EmploymentType)
              }
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            >
              {["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"].map((item) => (
                <option key={item} value={item}>
                  {item.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Status
            <select
              value={form.status}
              onChange={(event) =>
                field("status", event.target.value as EmployeeStatus)
              }
              className="mt-2 w-full rounded-2xl border bg-canvas px-4 py-3 font-normal"
            >
              {["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5">
          <AvatarSelector
            firstName={form.firstName}
            lastName={form.lastName}
            value={{
              avatarType: form.avatarType,
              avatarUrl: form.avatarUrl ?? null,
              avatarKey: form.avatarKey ?? null,
              avatarColor: form.avatarColor,
            }}
            onChange={(avatar) =>
              setForm((current) => ({ ...current, ...avatar }))
            }
          />
        </div>
        {error && (
          <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border px-5 py-3 text-sm font-extrabold"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            className="rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60"
          >
            {busy ? "Saving…" : employee ? "Save changes" : "Create employee"}
          </button>
        </div>
      </form>
    </div>
  );
}
