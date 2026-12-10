import type { ReactNode } from "react";

export type BadgeTone = "ok" | "warn" | "err" | "accent" | "neutral";

interface StatusBadgeProps {
  tone: BadgeTone;
  children: ReactNode;
  dot?: boolean;
}

export function StatusBadge({ tone, children, dot = false }: StatusBadgeProps): ReactNode {
  return (
    <span className={`badge badge--${tone}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
