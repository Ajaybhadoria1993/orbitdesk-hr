"use client";

import {
  Building2,
  ChevronDown,
  Layers3,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  createDepartment,
  createDesignation,
  deleteDepartment,
  deleteDesignation,
  getOrganization,
  updateDepartment,
  updateDesignation,
  type DepartmentPayload,
  type DesignationPayload,
} from "@/features/organization/organization-api";
import type {
  OrganizationDepartment,
  OrganizationDesignation,
} from "@/types/api";

type DepartmentDraft = DepartmentPayload & { id?: string };
type DesignationDraft = DesignationPayload & { id?: string };

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<OrganizationDepartment[]>([]);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [departmentDraft, setDepartmentDraft] =
    useState<DepartmentDraft | null>(null);
  const [designationDraft, setDesignationDraft] =
    useState<DesignationDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const result = await getOrganization();
    if (result.success) {
      setDepartments(result.data.departments);
      setError("");
    } else setError(result.message);
    setLoading(false);
  }
  useEffect(() => {
    void load();
  }, []);

  const visible = useMemo(() => {
    const value = search.toLowerCase();
    return departments.filter(
      (department) =>
        department.name.toLowerCase().includes(value) ||
        department.code.toLowerCase().includes(value) ||
        department.designations.some((item) =>
          item.name.toLowerCase().includes(value),
        ),
    );
  }, [departments, search]);
  const totals = useMemo(
    () => ({
      employees: departments.reduce(
        (sum, department) => sum + department._count.employees,
        0,
      ),
      designations: departments.reduce(
        (sum, department) => sum + department._count.designations,
        0,
      ),
    }),
    [departments],
  );

  async function saveDepartment(event: React.FormEvent) {
    event.preventDefault();
    if (!departmentDraft) return;
    setBusy(true);
    const payload = {
      name: departmentDraft.name,
      code: departmentDraft.code,
      description: departmentDraft.description,
    };
    const result = departmentDraft.id
      ? await updateDepartment(departmentDraft.id, payload)
      : await createDepartment(payload);
    setBusy(false);
    if (!result.success) return setError(result.message);
    setDepartmentDraft(null);
    await load();
  }
  async function saveDesignation(event: React.FormEvent) {
    event.preventDefault();
    if (!designationDraft) return;
    setBusy(true);
    const payload = {
      name: designationDraft.name,
      departmentId: designationDraft.departmentId,
      level: Number(designationDraft.level),
    };
    const result = designationDraft.id
      ? await updateDesignation(designationDraft.id, payload)
      : await createDesignation(payload);
    setBusy(false);
    if (!result.success) return setError(result.message);
    setDesignationDraft(null);
    await load();
  }
  async function removeDepartment(department: OrganizationDepartment) {
    if (!window.confirm(`Delete ${department.name}?`)) return;
    const result = await deleteDepartment(department.id);
    if (!result.success) setError(result.message);
    else await load();
  }
  async function removeDesignation(designation: OrganizationDesignation) {
    if (!window.confirm(`Delete ${designation.name}?`)) return;
    const result = await deleteDesignation(designation.id);
    if (!result.success) setError(result.message);
    else await load();
  }

  return (
    <section className="space-y-5">
      <div className="organization-hero animate-rise">
        <div>
          <span className="status-capsule">ORGANIZATION MAP · LIVE</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
            Shape how your company works.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Build clear teams and career levels while keeping every employee
            connected to the right place.
          </p>
        </div>
        <button
          onClick={() =>
            setDepartmentDraft({ name: "", code: "", description: "" })
          }
          className="flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-extrabold text-slate-950"
        >
          <Plus className="h-4 w-4" /> New department
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          [Building2, "Departments", departments.length],
          [Layers3, "Designations", totals.designations],
          [Users, "Assigned people", totals.employees],
        ].map(([Icon, label, value]) => {
          const Component = Icon as typeof Building2;
          return (
            <div
              key={String(label)}
              className="futuristic-card flex items-center gap-4 p-5"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40">
                <Component className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-black">{String(value)}</p>
                <p className="text-xs font-bold text-muted">{String(label)}</p>
              </div>
            </div>
          );
        })}
      </div>

      <label className="flex items-center gap-3 rounded-full border bg-[hsl(var(--panel))] px-5 shadow-sm">
        <Search className="h-4 w-4 text-muted" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full bg-transparent py-3.5 text-sm outline-none"
          placeholder="Search department, code, or designation…"
        />
      </label>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {loading ? (
          <p className="col-span-full p-12 text-center text-sm text-muted">
            Mapping organization structure…
          </p>
        ) : visible.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-dashed p-12 text-center">
            <Building2 className="mx-auto h-8 w-8 text-muted" />
            <p className="mt-3 font-extrabold">No departments found</p>
          </div>
        ) : (
          visible.map((department, index) => {
            const isExpanded = expanded === department.id;
            return (
              <article
                key={department.id}
                className="overflow-hidden rounded-[1.7rem] border bg-[hsl(var(--panel))] shadow-panel animate-rise"
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-black text-slate-950">
                      {department.code.slice(0, 3)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-extrabold">
                        {department.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                        {department.description || "No description added yet."}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          setDepartmentDraft({
                            id: department.id,
                            name: department.name,
                            code: department.code,
                            description: department.description,
                          })
                        }
                        className="rounded-full border p-2 text-muted"
                        aria-label="Edit department"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => void removeDepartment(department)}
                        className="rounded-full border p-2 text-red-600"
                        aria-label="Delete department"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="rounded-2xl bg-canvas p-3">
                      <p className="text-lg font-black">
                        {department._count.employees}
                      </p>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">
                        People
                      </p>
                    </div>
                    <div className="rounded-2xl bg-canvas p-3">
                      <p className="text-lg font-black">
                        {department._count.designations}
                      </p>
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">
                        Roles
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setExpanded(isExpanded ? null : department.id)}
                  className="flex w-full items-center justify-between border-t px-5 py-3 text-xs font-extrabold text-muted hover:bg-canvas"
                >
                  Designation structure
                  <ChevronDown
                    className={`h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>
                {isExpanded && (
                  <div className="border-t bg-canvas/50 p-4">
                    <div className="space-y-2">
                      {department.designations.map((designation) => (
                        <div
                          key={designation.id}
                          className="flex items-center gap-3 rounded-2xl border bg-[hsl(var(--panel))] p-3"
                        >
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-900 text-[10px] font-black text-white">
                            L{designation.level}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold">
                              {designation.name}
                            </p>
                            <p className="text-[10px] text-muted">
                              {designation._count.employees} assigned
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              setDesignationDraft({
                                id: designation.id,
                                name: designation.name,
                                level: designation.level,
                                departmentId: department.id,
                              })
                            }
                            className="rounded-full p-2 text-muted"
                            aria-label="Edit designation"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => void removeDesignation(designation)}
                            className="rounded-full p-2 text-red-600"
                            aria-label="Delete designation"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() =>
                        setDesignationDraft({
                          name: "",
                          level: 1,
                          departmentId: department.id,
                        })
                      }
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-dashed py-2.5 text-xs font-extrabold text-brand"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add designation
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {departmentDraft && (
        <EditorModal
          title={departmentDraft.id ? "Edit department" : "New department"}
          onClose={() => setDepartmentDraft(null)}
        >
          <form onSubmit={(event) => void saveDepartment(event)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Department name">
                <input
                  required
                  value={departmentDraft.name}
                  onChange={(event) =>
                    setDepartmentDraft({
                      ...departmentDraft,
                      name: event.target.value,
                    })
                  }
                  className="field-control"
                />
              </Field>
              <Field label="Short code">
                <input
                  required
                  value={departmentDraft.code}
                  onChange={(event) =>
                    setDepartmentDraft({
                      ...departmentDraft,
                      code: event.target.value.toUpperCase(),
                    })
                  }
                  className="field-control"
                  maxLength={12}
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                value={departmentDraft.description ?? ""}
                onChange={(event) =>
                  setDepartmentDraft({
                    ...departmentDraft,
                    description: event.target.value,
                  })
                }
                className="field-control min-h-28 resize-none"
              />
            </Field>
            <ModalActions
              busy={busy}
              onClose={() => setDepartmentDraft(null)}
            />
          </form>
        </EditorModal>
      )}

      {designationDraft && (
        <EditorModal
          title={designationDraft.id ? "Edit designation" : "New designation"}
          onClose={() => setDesignationDraft(null)}
        >
          <form onSubmit={(event) => void saveDesignation(event)}>
            <Field label="Designation name">
              <input
                required
                value={designationDraft.name}
                onChange={(event) =>
                  setDesignationDraft({
                    ...designationDraft,
                    name: event.target.value,
                  })
                }
                className="field-control"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Department">
                <select
                  value={designationDraft.departmentId}
                  onChange={(event) =>
                    setDesignationDraft({
                      ...designationDraft,
                      departmentId: event.target.value,
                    })
                  }
                  className="field-control"
                >
                  {departments.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Career level">
                <input
                  required
                  type="number"
                  min={1}
                  max={20}
                  value={designationDraft.level}
                  onChange={(event) =>
                    setDesignationDraft({
                      ...designationDraft,
                      level: Number(event.target.value),
                    })
                  }
                  className="field-control"
                />
              </Field>
            </div>
            <ModalActions
              busy={busy}
              onClose={() => setDesignationDraft(null)}
            />
          </form>
        </EditorModal>
      )}
    </section>
  );
}

function EditorModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/65 p-3 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[2rem] border bg-[hsl(var(--panel))] p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-brand">
              Organization design
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              {title}
            </h2>
          </div>
          <button onClick={onClose} className="rounded-full border p-2">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="mb-4 block text-sm font-bold">
      {label}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function ModalActions({
  busy,
  onClose,
}: {
  busy: boolean;
  onClose: () => void;
}) {
  return (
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
        {busy ? "Saving…" : "Save"}
      </button>
    </div>
  );
}
