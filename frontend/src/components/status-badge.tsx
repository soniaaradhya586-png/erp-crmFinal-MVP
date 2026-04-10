import { PropsWithChildren } from "react";

import { Tone } from "@/lib/retail/types";

const toneClassNames: Record<Tone, string> = {
  neutral: "badge badge-muted",
  success: "badge badge-success",
  warning: "badge badge-warning",
  danger: "badge badge-danger"
};

type StatusBadgeProps = PropsWithChildren<{
  tone?: Tone;
}>;

export function StatusBadge({ tone = "neutral", children }: StatusBadgeProps) {
  return <span className={toneClassNames[tone]}>{children}</span>;
}
