"use client";

import type { Priority, Status } from "@/lib/types";
import { PRIORITY_LABEL, STATUS_LABEL } from "@/lib/format";

const PRIO_CLASS: Record<Priority, string> = {
  low: "prio-low",
  medium: "prio-medium",
  high: "prio-high",
  urgent: "prio-urgent",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`${PRIO_CLASS[priority]} inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium`}
      style={{
        color: "var(--prio)",
        background: "color-mix(in srgb, var(--prio) 12%, transparent)",
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: "var(--prio)" }}
      />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function PriorityDot({ priority }: { priority: Priority }) {
  return (
    <span
      className={PRIO_CLASS[priority]}
      title={PRIORITY_LABEL[priority]}
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: 9999,
        background: "var(--prio)",
      }}
    />
  );
}

const STATUS_STYLE: Record<Status, { bg: string; fg: string }> = {
  todo: { bg: "color-mix(in srgb, #94a3b8 14%, transparent)", fg: "#64748b" },
  in_progress: {
    bg: "color-mix(in srgb, #6366f1 15%, transparent)",
    fg: "#6366f1",
  },
  done: { bg: "color-mix(in srgb, #22c55e 15%, transparent)", fg: "#16a34a" },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ background: s.bg, color: s.fg }}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium"
      style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}
    >
      #{children}
    </span>
  );
}

/* ---------- Icons (inline, stroke = currentColor) ---------- */

type IconProps = { className?: string; size?: number };
const base = (size = 18) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const IconSearch = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
export const IconPlus = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconTable = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18M3 15h18M9 3v18" />
  </svg>
);
export const IconKanban = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M8 7v6M12 7v10M16 7v4" />
  </svg>
);
export const IconCalendar = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);
export const IconClock = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const IconTrash = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </svg>
);
export const IconX = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
export const IconCheck = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
export const IconChevron = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
export const IconEdit = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);
