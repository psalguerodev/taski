"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { NewTask, Priority, Status, Task } from "@/lib/types";
import { PRIORITY_ORDER } from "@/lib/types";
import {
  IconCalendar,
  IconKanban,
  IconPlus,
  IconSearch,
  IconTable,
} from "./ui";
import TableView from "./TableView";
import KanbanView from "./KanbanView";
import CalendarView from "./CalendarView";
import TaskModal from "./TaskModal";

type ViewKey = "table" | "kanban" | "calendar";
type SortKey = "deadline" | "priority" | "created";

const VIEWS: { key: ViewKey; label: string; Icon: typeof IconTable }[] = [
  { key: "table", label: "Tabla", Icon: IconTable },
  { key: "kanban", label: "Kanban", Icon: IconKanban },
  { key: "calendar", label: "Calendario", Icon: IconCalendar },
];

export default function Taski() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<ViewKey>("table");
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [sort, setSort] = useState<SortKey>("deadline");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<Status>("todo");

  /* ---------- Data ---------- */
  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      setError(error.message);
    } else {
      setTasks((data as Task[]) ?? []);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const channel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        () => load()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  /* ---------- Mutations (optimistic) ---------- */
  const createTask = useCallback(
    async (input: NewTask) => {
      const maxPos = tasks
        .filter((t) => t.status === (input.status ?? "todo"))
        .reduce((m, t) => Math.max(m, t.position), 0);
      const { error } = await supabase.from("tasks").insert({
        title: input.title,
        description: input.description ?? "",
        status: input.status ?? "todo",
        priority: input.priority ?? "medium",
        deadline: input.deadline ?? null,
        tags: input.tags ?? [],
        position: maxPos + 1,
      });
      if (error) setError(error.message);
      await load();
    },
    [tasks, load]
  );

  const updateTask = useCallback(
    async (id: string, patch: Partial<Task>) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
      const { error } = await supabase.from("tasks").update(patch).eq("id", id);
      if (error) {
        setError(error.message);
        load();
      }
    },
    [load]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) {
        setError(error.message);
        load();
      }
    },
    [load]
  );

  /* ---------- Derived list ---------- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = tasks.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter)
        return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (!q) return true;
      const hay =
        t.title.toLowerCase().includes(q) ||
        (t.description ?? "").toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return hay;
    });

    list = [...list].sort((a, b) => {
      if (sort === "priority")
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sort === "created")
        return a.created_at.localeCompare(b.created_at);
      // deadline: nulls last, earliest first
      const da = a.deadline ? new Date(a.deadline).getTime() : Infinity;
      const db = b.deadline ? new Date(b.deadline).getTime() : Infinity;
      return da - db;
    });
    return list;
  }, [tasks, query, priorityFilter, statusFilter, sort]);

  /* ---------- Modal helpers ---------- */
  const openNew = (status: Status = "todo") => {
    setEditing(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };
  const openEdit = (task: Task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "done").length;
    const overdue = tasks.filter(
      (t) =>
        t.deadline &&
        t.status !== "done" &&
        new Date(t.deadline).getTime() < Date.now()
    ).length;
    return { total, done, overdue };
  }, [tasks]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur"
        style={{
          borderColor: "var(--border)",
          background: "color-mix(in srgb, var(--bg) 82%, transparent)",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-brand-500), var(--color-brand-700))",
              }}
            >
              <IconKanban size={20} />
            </div>
            <div className="leading-tight">
              <h1 className="text-lg font-semibold tracking-tight">taski</h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {stats.total} tareas · {stats.done} hechas
                {stats.overdue > 0 ? ` · ${stats.overdue} vencidas` : ""}
              </p>
            </div>
          </div>

          <div className="ml-auto flex w-full items-center gap-2 sm:w-auto">
            {/* Search */}
            <div
              className="relative flex-1 sm:w-72 sm:flex-none"
              style={{ color: "var(--text-muted)" }}
            >
              <IconSearch
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar tareas, etiquetas…"
                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none transition focus:ring-2"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                  // @ts-expect-error css var for ring
                  "--tw-ring-color": "var(--color-brand-300)",
                }}
              />
            </div>
            <button
              onClick={() => openNew()}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              style={{ background: "var(--color-brand-600)" }}
            >
              <IconPlus size={16} />
              <span className="hidden sm:inline">Nueva tarea</span>
            </button>
          </div>
        </div>

        {/* Controls row */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pb-3 sm:px-6">
          {/* View switcher */}
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {VIEWS.map(({ key, label, Icon }) => {
              const active = view === key;
              return (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition"
                  style={{
                    background: active ? "var(--color-brand-600)" : "transparent",
                    color: active ? "#fff" : "var(--text-muted)",
                  }}
                >
                  <Icon size={16} />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <FilterSelect
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as Status | "all")}
              options={[
                ["all", "Todos los estados"],
                ["todo", "Por hacer"],
                ["in_progress", "En progreso"],
                ["done", "Completado"],
              ]}
            />
            <FilterSelect
              value={priorityFilter}
              onChange={(v) => setPriorityFilter(v as Priority | "all")}
              options={[
                ["all", "Toda prioridad"],
                ["urgent", "Urgente"],
                ["high", "Alta"],
                ["medium", "Media"],
                ["low", "Baja"],
              ]}
            />
            <FilterSelect
              value={sort}
              onChange={(v) => setSort(v as SortKey)}
              options={[
                ["deadline", "Ordenar: deadline"],
                ["priority", "Ordenar: prioridad"],
                ["created", "Ordenar: creación"],
              ]}
            />
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {error && (
          <div
            className="mb-4 rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "color-mix(in srgb, #ef4444 40%, var(--border))",
              background: "color-mix(in srgb, #ef4444 8%, transparent)",
              color: "#ef4444",
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <Skeleton />
        ) : (
          <div className="animate-in">
            {view === "table" && (
              <TableView
                tasks={filtered}
                onEdit={openEdit}
                onUpdate={updateTask}
                onDelete={deleteTask}
              />
            )}
            {view === "kanban" && (
              <KanbanView
                tasks={filtered}
                onEdit={openEdit}
                onUpdate={updateTask}
                onDelete={deleteTask}
                onNew={openNew}
              />
            )}
            {view === "calendar" && (
              <CalendarView tasks={filtered} onEdit={openEdit} />
            )}
          </div>
        )}
      </main>

      {modalOpen && (
        <TaskModal
          task={editing}
          defaultStatus={defaultStatus}
          onClose={() => setModalOpen(false)}
          onCreate={createTask}
          onUpdate={updateTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border px-2.5 py-1.5 text-sm outline-none transition focus:ring-2"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        color: "var(--text)",
      }}
    >
      {options.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  );
}

function Skeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-14 w-full animate-pulse rounded-xl"
          style={{ background: "var(--surface)" }}
        />
      ))}
    </div>
  );
}
