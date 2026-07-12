"use client";

import { useMemo, useState } from "react";
import type { Task } from "@/lib/types";
import { parseDate, sameDay } from "@/lib/format";
import { IconChevron, PriorityDot } from "./ui";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export default function CalendarView({
  tasks,
  onEdit,
}: {
  tasks: Task[];
  onEdit: (t: Task) => void;
}) {
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const { days, undated } = useMemo(() => {
    // Monday-first grid
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // 0 = Monday
    const start = new Date(year, month, 1 - startOffset);

    const cells: Date[] = [];
    for (let i = 0; i < 42; i++) {
      cells.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    }
    const undated = tasks.filter((t) => !t.deadline);
    return { days: cells, undated };
  }, [year, month, tasks]);

  const tasksOn = (day: Date) =>
    tasks.filter((t) => {
      const d = parseDate(t.deadline);
      return d && sameDay(d, day);
    });

  const today = new Date();

  return (
    <div className="space-y-4">
      <div
        className="overflow-hidden rounded-xl border"
        style={{ borderColor: "var(--border)", background: "var(--surface)", boxShadow: "var(--shadow)" }}
      >
        {/* toolbar */}
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <h2 className="text-base font-semibold">
            {MONTHS[month]} {year}
          </h2>
          <div className="ml-auto flex items-center gap-1">
            <NavBtn onClick={() => setCursor(new Date(year, month - 1, 1))} rotate={90} label="Mes anterior" />
            <button
              onClick={() => {
                const n = new Date();
                setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
              }}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-2)]"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              Hoy
            </button>
            <NavBtn onClick={() => setCursor(new Date(year, month + 1, 1))} rotate={-90} label="Mes siguiente" />
          </div>
        </div>

        {/* weekday header */}
        <div
          className="grid grid-cols-7 border-b text-center text-xs font-medium uppercase tracking-wide"
          style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
        >
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-2">
              {w}
            </div>
          ))}
        </div>

        {/* grid */}
        <div className="grid grid-cols-7">
          {days.map((day, i) => {
            const inMonth = day.getMonth() === month;
            const isToday = sameDay(day, today);
            const dayTasks = tasksOn(day);
            return (
              <div
                key={i}
                className="min-h-[104px] border-b border-r p-1.5"
                style={{
                  borderColor: "var(--border)",
                  background: inMonth ? "transparent" : "var(--surface-2)",
                  opacity: inMonth ? 1 : 0.55,
                }}
              >
                <div className="mb-1 flex items-center justify-between px-0.5">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium"
                    style={{
                      background: isToday ? "var(--color-brand-600)" : "transparent",
                      color: isToday ? "#fff" : "var(--text)",
                    }}
                  >
                    {day.getDate()}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayTasks.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onEdit(t)}
                      className="flex w-full items-center gap-1.5 truncate rounded-md px-1.5 py-1 text-left text-xs transition hover:brightness-95"
                      style={{
                        background: "var(--surface-2)",
                        color: "var(--text)",
                        textDecoration:
                          t.status === "done" ? "line-through" : undefined,
                        opacity: t.status === "done" ? 0.6 : 1,
                      }}
                    >
                      <PriorityDot priority={t.priority} />
                      <span className="truncate">{t.title}</span>
                    </button>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="px-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                      +{dayTasks.length - 3} más
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {undated.length > 0 && (
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <h3 className="mb-2 text-sm font-semibold" style={{ color: "var(--text-muted)" }}>
            Sin fecha ({undated.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {undated.map((t) => (
              <button
                key={t.id}
                onClick={() => onEdit(t)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:bg-[var(--surface-2)]"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                <PriorityDot priority={t.priority} />
                {t.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NavBtn({
  onClick,
  rotate,
  label,
}: {
  onClick: () => void;
  rotate: number;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg border transition hover:bg-[var(--surface-2)]"
      style={{ borderColor: "var(--border)", color: "var(--text)" }}
    >
      <span style={{ transform: `rotate(${rotate}deg)`, display: "inline-flex" }}>
        <IconChevron size={16} />
      </span>
    </button>
  );
}
