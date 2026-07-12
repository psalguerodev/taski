"use client";

import { useEffect, useRef, useState } from "react";
import type { NewTask, Priority, Status, Task } from "@/lib/types";
import { PRIORITIES, STATUSES } from "@/lib/types";
import { fromDatetimeLocal, toDatetimeLocal } from "@/lib/format";
import { IconTrash, IconX } from "./ui";

export default function TaskModal({
  task,
  defaultStatus,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: {
  task: Task | null;
  defaultStatus: Status;
  onClose: () => void;
  onCreate: (input: NewTask) => Promise<void>;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}) {
  const editing = !!task;
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<Status>(task?.status ?? defaultStatus);
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [deadline, setDeadline] = useState(toDatetimeLocal(task?.deadline ?? null));
  const [tags, setTags] = useState(task?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const parsedTags = () =>
    tags
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      deadline: fromDatetimeLocal(deadline),
      tags: parsedTags(),
    };
    if (editing && task) {
      onUpdate(task.id, payload);
      onClose();
    } else {
      await onCreate(payload);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ background: "rgba(2,6,23,0.5)", animation: "overlayIn 0.15s ease-out" }}
      onClick={onClose}
    >
      <div
        className="animate-in w-full max-w-lg rounded-t-2xl border sm:rounded-2xl"
        style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: "var(--border)" }}
        >
          <h2 className="text-base font-semibold">
            {editing ? "Editar tarea" : "Nueva tarea"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--surface-2)]"
            style={{ color: "var(--text-muted)" }}
          >
            <IconX size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 px-5 py-4">
          <Field label="Título">
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="¿Qué necesitas hacer?"
              required
              className="input"
            />
          </Field>

          <Field label="Descripción">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles, contexto, notas…"
              rows={3}
              className="input resize-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Estado">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className="input"
              >
                {STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Prioridad">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="input"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Deadline">
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Etiquetas (separadas por coma)">
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="frontend, urgente"
                className="input"
              />
            </Field>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {editing && task && (
              <button
                type="button"
                onClick={() => {
                  onDelete(task.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-[var(--surface-2)]"
                style={{ color: "#ef4444" }}
              >
                <IconTrash size={16} />
                Eliminar
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-[var(--surface-2)]"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!title.trim() || saving}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-110 disabled:opacity-50"
                style={{ background: "var(--color-brand-600)" }}
              >
                {editing ? "Guardar" : "Crear tarea"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid var(--border);
          background: var(--surface-2);
          color: var(--text);
          padding: 0.5rem 0.625rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: var(--color-brand-400);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand-400) 25%, transparent);
        }
      `}</style>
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
    <label className="block">
      <span
        className="mb-1 block text-xs font-medium"
        style={{ color: "var(--text-muted)" }}
      >
        {label}
      </span>
      {children}
    </label>
  );
}
