import type { AppointmentStatus } from "@/shared/types/api";

type BadgeVariant = AppointmentStatus | "paid" | "unpaid" | "default";

interface BadgeProps {
  variant: BadgeVariant;
  children: string;
}

export function Badge({ variant, children }: BadgeProps) {
  return <span className={`badge badge--${variant}`}>{children}</span>;
}
