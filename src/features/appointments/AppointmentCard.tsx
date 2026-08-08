import type { ReactNode } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import { formatDateTime, formatPrice } from "@/shared/lib/format";
import { Badge } from "@/shared/ui";
import type { Appointment, User } from "@/shared/types/api";
import { appointmentTotal, APPOINTMENT_STATUS_LABELS } from "./api";

interface AppointmentCardProps {
  appointment: Appointment;
  actions?: ReactNode;
  showClient?: boolean | undefined;
  renderClientName?: ((client: User) => ReactNode) | undefined;
  renderEmployeeName?: ((employee: Appointment["employee"], name: string) => ReactNode) | undefined;
}

export function AppointmentCard({
  appointment,
  actions,
  showClient = false,
  renderClientName = (client) => <>{client.name}</>,
  renderEmployeeName = (_employee, name) => <>{name}</>,
}: AppointmentCardProps) {
  return (
    <article className="appointment-card">
      <header className="appointment-card__header">
        <div className="appointment-card__headings">
          <h3 className="appointment-card__barbershop">{appointment.barbershop.name}</h3>
          <p className="appointment-card__employee">
            {MESSAGES.APPOINTMENTS.EMPLOYEE_LABEL}:{" "}
            {renderEmployeeName(appointment.employee, appointment.employee.user.name)}
          </p>
          {showClient ? (
            <p className="appointment-card__client">
              {MESSAGES.APPOINTMENTS.CLIENT_LABEL}: {renderClientName(appointment.client)}
            </p>
          ) : null}
        </div>
        <div className="appointment-card__badges">
          <Badge variant={appointment.status}>
            {APPOINTMENT_STATUS_LABELS[appointment.status]}
          </Badge>
          <Badge variant={appointment.paid ? "paid" : "unpaid"}>
            {appointment.paid ? MESSAGES.APPOINTMENTS.PAID : MESSAGES.APPOINTMENTS.UNPAID}
          </Badge>
        </div>
      </header>

      <p className="appointment-card__date">
        {MESSAGES.APPOINTMENTS.DATE_LABEL}: {formatDateTime(appointment.scheduledFor)}
      </p>

      <div className="appointment-card__services">
        <p className="appointment-card__label">{MESSAGES.APPOINTMENTS.SERVICES_LABEL}:</p>
        <ul className="appointment-card__service-list">
          {appointment.services.map((service) => (
            <li key={service.id} className="appointment-card__service">
              <span>{service.name}</span>
              <span>{formatPrice(service.price)}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer className="appointment-card__footer">
        <strong className="appointment-card__total">
          {MESSAGES.SCHEDULE.TOTAL}: {formatPrice(appointmentTotal(appointment))}
        </strong>
        <div className="appointment-card__actions">{actions}</div>
      </footer>
    </article>
  );
}
