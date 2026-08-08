import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useState } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import { EmptyState, ErrorState, Loader } from "@/shared/ui";
import type { Appointment, AppointmentStatus, User } from "@/shared/types/api";
import { AppointmentCard } from "./AppointmentCard";

interface AppointmentsListProps {
  title: string;
  emptyMessage: string;
  buildQuery: (status: AppointmentStatus | undefined) => {
    queryKey: readonly unknown[];
    queryFn: () => Promise<Appointment[]>;
  };
  notice?: ReactNode;
  renderActions: (appointment: Appointment) => ReactNode;
  showClient?: boolean | undefined;
  renderClientName?: ((client: User) => ReactNode) | undefined;
  renderEmployeeName?: ((employee: Appointment["employee"], name: string) => ReactNode) | undefined;
}

interface FilterOption {
  value?: AppointmentStatus;
  label: string;
}

const FILTERS: FilterOption[] = [
  { label: MESSAGES.APPOINTMENTS.FILTER_ALL },
  { value: "PENDING", label: MESSAGES.APPOINTMENTS.STATUS_PENDING },
  { value: "COMPLETED", label: MESSAGES.APPOINTMENTS.STATUS_COMPLETED },
  { value: "CANCELLED", label: MESSAGES.APPOINTMENTS.STATUS_CANCELLED },
];

export function AppointmentsList({
  title,
  emptyMessage,
  buildQuery,
  notice,
  renderActions,
  showClient = false,
  renderClientName,
  renderEmployeeName,
}: AppointmentsListProps) {
  const [filter, setFilter] = useState<AppointmentStatus | undefined>(undefined);
  const query = useQuery(buildQuery(filter));

  if (query.isLoading) return <Loader />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;

  const appointments = query.data ?? [];

  return (
    <section className="page">
      <h1 className="page__title">{title}</h1>

      <div className="filters">
        {FILTERS.map((option) => (
          <button
            key={option.label}
            type="button"
            className={["filters__button", filter === option.value ? "filters__button--active" : ""]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {notice}

      {appointments.length === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <div className="cards-list">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              actions={renderActions(appointment)}
              showClient={showClient}
              renderClientName={renderClientName}
              renderEmployeeName={renderEmployeeName}
            />
          ))}
        </div>
      )}
    </section>
  );
}
