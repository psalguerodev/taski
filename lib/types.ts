export type Status = "todo" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  deadline: string | null; // ISO timestamp
  tags: string[];
  position: number;
  created_at: string;
  updated_at: string;
}

export type NewTask = {
  title: string;
  description?: string;
  status?: Status;
  priority?: Priority;
  deadline?: string | null;
  tags?: string[];
};

export const STATUSES: { key: Status; label: string }[] = [
  { key: "todo", label: "Por hacer" },
  { key: "in_progress", label: "En progreso" },
  { key: "done", label: "Completado" },
];

export const PRIORITIES: { key: Priority; label: string }[] = [
  { key: "low", label: "Baja" },
  { key: "medium", label: "Media" },
  { key: "high", label: "Alta" },
  { key: "urgent", label: "Urgente" },
];

export const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};
