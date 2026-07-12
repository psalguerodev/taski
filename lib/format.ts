import type { Priority, Status } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export function parseDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Human label for a deadline, plus whether it is overdue / due soon. */
export function deadlineInfo(iso: string | null): {
  label: string;
  tone: "none" | "overdue" | "soon" | "normal";
} {
  const d = parseDate(iso);
  if (!d) return { label: "Sin fecha", tone: "none" };

  const today = startOfDay(new Date());
  const target = startOfDay(d);
  const diffDays = Math.round((target.getTime() - today.getTime()) / DAY);

  const dateLabel = d.toLocaleDateString("es", {
    day: "numeric",
    month: "short",
  });

  if (diffDays < 0)
    return {
      label: `Venció ${Math.abs(diffDays)}d · ${dateLabel}`,
      tone: "overdue",
    };
  if (diffDays === 0) return { label: `Hoy · ${dateLabel}`, tone: "soon" };
  if (diffDays === 1) return { label: `Mañana · ${dateLabel}`, tone: "soon" };
  if (diffDays <= 3) return { label: `En ${diffDays}d · ${dateLabel}`, tone: "soon" };
  return { label: dateLabel, tone: "normal" };
}

/** Value for a <input type="datetime-local"> from an ISO string. */
export function toDatetimeLocal(iso: string | null): string {
  const d = parseDate(iso);
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function fromDatetimeLocal(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  urgent: "Urgente",
};

export const STATUS_LABEL: Record<Status, string> = {
  todo: "Por hacer",
  in_progress: "En progreso",
  done: "Completado",
};
