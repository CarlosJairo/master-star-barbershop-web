import type { ReactNode } from "react";
import { MESSAGES } from "@/shared/constants/messages";
import type { Employee } from "@/shared/types/api";
import { IconUser } from "./icons";

interface EmployeeCardProps {
  employee: Employee;
  footer?: ReactNode;
}

export function EmployeeCard({ employee, footer }: EmployeeCardProps) {
  return (
    <article className="employee-card">
      <div className="employee-card__avatar" aria-hidden="true">
        <IconUser size={32} />
      </div>
      <h3 className="employee-card__name">{employee.user.name}</h3>
      <p className="employee-card__specialty">
        {MESSAGES.EMPLOYEES.SPECIALTY}: {employee.specialty}
      </p>
      {employee.description ? (
        <p className="employee-card__description">{employee.description}</p>
      ) : null}
      {footer}
    </article>
  );
}
