"use client";

import { useState } from "react";
import type { Status, Task } from "@/lib/types";
import { STATUSES } from "@/lib/types";
import { deadlineInfo } from "@/lib/format";
import {
  IconClock,
  IconPlus,
  IconTrash,
  PriorityDot,
  Tag,
} from "./ui";

const COLUMN_ACCENT: Record<Status, string> = {
  todo: "#94a3b8",
  in_progress: "#6366f1",
  done: "#22c55e",
};

export default function KanbanView({
  tasks,
  onEdit,
  onUpdate,
  onDelete,
  onNew,
}: {
  tasks: Task[];
  onEdit: (t: Task) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
  onNew: (status: Status) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<Status | null>(null);

  const drop = (status: Status) => {
    if (dragId) {
      const t = tasks.find((x) => x.id === dragId);
      if (t && t.status !== status) onUpdate(dragId, { status });
    }
    setDragId(null);
    setOverCol(null);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {STATUSES.map(({ key, label }) => {
        const col = tasks.filter((t) => t.status === key);
        const isOver = overCol === key;
        return (
          <section
            key={key}
            onDragOver={(e) => {
              e.preventDefault();
              setOverCol(key);
            }}
            onDragLeave={() => setOverCol((c) => (c === key ? null : c))}
            onDrop={() => drop(key)}
            className="flex flex-col rounded-xl border p-2 transition-colors"
            style={{
              borderColor: isOver
                ? COLUMN_ACCENT[key]
                : "var(--border)",
              background: isOver
                ? "color-mix(in srgb, var(--surface-2) 60%, transparent)"
                : "var(--surface)",
              boxShadow: "var(--shadow)",
              minHeight: 200,
            }}
          >
            <header className="flex items-center gap-2 px-2 py-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: COLUMN_ACCENT[key] }}
              />
              <h3 className="text-sm font-semibold">{label}</h3>
              <span
                className="rounded-full px-1.5 text-xs font-medium"
                style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
              >
                {col.length}
              </span>
              <button
                onClick={() => onNew(key)}
                className="ml-auto flex h-6 w-6 items-center justify-center rounded-md transition hover:bg-[var(--surface-2)]"
                style={{ color: "var(--text-muted)" }}
                aria-label={`Nueva tarea en ${label}`}
              >
                <IconPlus size={15} />
              </button>
            </header>

            <div className="flex flex-1 flex-col gap-2 p-1">
              {col.length === 0 && (
                <div
                  className="flex flex-1 items-center justify-center rounded-lg border border-dashed py-8 text-xs"
                  style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                >
                  Arrastra tareas aquí
                </div>
              )}
              {col.map((t) => {
                const dl = deadlineInfo(t.deadline);
                return (
                  <article
                    key={t.id}
                    draggable
                    onDragStart={() => setDragId(t.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverCol(null);
                    }}
                    onClick={() => onEdit(t)}
                    className="group cursor-grab rounded-lg border p-3 transition active:cursor-grabbing"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--surface-2)",
                      opacity: dragId === t.id ? 0.4 : 1,
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <PriorityDot priority={t.priority} />
                      <p className="flex-1 text-sm font-medium leading-snug">
                        {t.title}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(t.id);
                        }}
                        className="opacity-0 transition group-hover:opacity-100"
                        style={{ color: "var(--text-muted)" }}
                        aria-label="Eliminar"
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>

                    {t.description && (
                      <p
                        className="mt-1.5 line-clamp-2 text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {t.description}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {dl.tone !== "none" && (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-medium"
                          style={{
                            color:
                              dl.tone === "overdue"
                                ? "#ef4444"
                                : dl.tone === "soon"
                                ? "#f59e0b"
                                : "var(--text-muted)",
                          }}
                        >
                          <IconClock size={12} />
                          {dl.label}
                        </span>
                      )}
                      {t.tags.slice(0, 3).map((tag) => (
                        <Tag key={tag}>{tag}</Tag>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
