"use client";

import type { Status, Task } from "@/lib/types";
import { deadlineInfo } from "@/lib/format";
import {
  IconCheck,
  IconClock,
  IconEdit,
  IconTrash,
  PriorityBadge,
  StatusBadge,
  Tag,
} from "./ui";

export default function TableView({
  tasks,
  onEdit,
  onUpdate,
  onDelete,
}: {
  tasks: Task[];
  onEdit: (t: Task) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}) {
  if (tasks.length === 0) return <Empty />;

  const toggleDone = (t: Task) =>
    onUpdate(t.id, { status: t.status === "done" ? "todo" : "done" });

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ borderColor: "var(--border)", background: "var(--surface)", boxShadow: "var(--shadow)" }}
    >
      {/* head */}
      <div
        className="hidden grid-cols-[auto_1fr_130px_120px_150px_88px] items-center gap-3 border-b px-4 py-2.5 text-xs font-medium uppercase tracking-wide sm:grid"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <span className="w-5" />
        <span>Tarea</span>
        <span>Estado</span>
        <span>Prioridad</span>
        <span>Deadline</span>
        <span className="text-right">Acciones</span>
      </div>

      <ul>
        {tasks.map((t) => {
          const dl = deadlineInfo(t.deadline);
          const done = t.status === "done";
          return (
            <li
              key={t.id}
              className="grid grid-cols-[auto_1fr] items-start gap-3 border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-[var(--surface-2)] sm:grid-cols-[auto_1fr_130px_120px_150px_88px] sm:items-center"
              style={{ borderColor: "var(--border)" }}
            >
              {/* checkbox */}
              <button
                onClick={() => toggleDone(t)}
                aria-label={done ? "Marcar como pendiente" : "Marcar como hecha"}
                className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition sm:mt-0"
                style={{
                  borderColor: done ? "#16a34a" : "var(--border)",
                  background: done ? "#16a34a" : "transparent",
                  color: "#fff",
                }}
              >
                {done && <IconCheck size={13} />}
              </button>

              {/* title + tags */}
              <div className="min-w-0">
                <button
                  onClick={() => onEdit(t)}
                  className="block truncate text-left text-sm font-medium hover:underline"
                  style={{
                    color: "var(--text)",
                    textDecoration: done ? "line-through" : undefined,
                    opacity: done ? 0.6 : 1,
                  }}
                >
                  {t.title}
                </button>
                {(t.tags.length > 0 || t.description) && (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {t.description && (
                      <span
                        className="truncate text-xs"
                        style={{ color: "var(--text-muted)", maxWidth: 320 }}
                      >
                        {t.description}
                      </span>
                    )}
                    {t.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                )}
                {/* mobile meta */}
                <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                  <StatusBadge status={t.status} />
                  <PriorityBadge priority={t.priority} />
                  <DeadlinePill dl={dl} />
                </div>
              </div>

              {/* desktop cells */}
              <div className="hidden sm:block">
                <StatusSelect
                  value={t.status}
                  onChange={(s) => onUpdate(t.id, { status: s })}
                />
              </div>
              <div className="hidden sm:block">
                <PriorityBadge priority={t.priority} />
              </div>
              <div className="hidden sm:block">
                <DeadlinePill dl={dl} />
              </div>

              <div className="col-span-2 mt-2 flex items-center justify-end gap-1 sm:col-span-1 sm:mt-0">
                <IconBtn label="Editar" onClick={() => onEdit(t)}>
                  <IconEdit size={16} />
                </IconBtn>
                <IconBtn label="Eliminar" danger onClick={() => onDelete(t.id)}>
                  <IconTrash size={16} />
                </IconBtn>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StatusSelect({
  value,
  onChange,
}: {
  value: Status;
  onChange: (s: Status) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Status)}
      className="rounded-md border px-2 py-1 text-xs font-medium outline-none"
      style={{
        background: "var(--surface-2)",
        borderColor: "var(--border)",
        color: "var(--text)",
      }}
    >
      <option value="todo">Por hacer</option>
      <option value="in_progress">En progreso</option>
      <option value="done">Completado</option>
    </select>
  );
}

function DeadlinePill({
  dl,
}: {
  dl: { label: string; tone: "none" | "overdue" | "soon" | "normal" };
}) {
  const tone = dl.tone;
  const color =
    tone === "overdue"
      ? "#ef4444"
      : tone === "soon"
      ? "#f59e0b"
      : "var(--text-muted)";
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium"
      style={{ color }}
    >
      {tone !== "none" && <IconClock size={13} />}
      {dl.label}
    </span>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--surface-2)]"
      style={{ color: danger ? "#ef4444" : "var(--text-muted)" }}
    >
      {children}
    </button>
  );
}

function Empty() {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border py-16 text-center"
      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
    >
      <p className="text-sm font-medium">No hay tareas que coincidan</p>
      <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
        Ajusta los filtros o crea una nueva tarea.
      </p>
    </div>
  );
}
