import type { FormEvent } from "react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input } from "@/shared/ui";
import type { Service, User } from "@/shared/types/api";
import { adminApi } from "./api";

interface EmployeeFormProps {
  barbershopId: string;
  client: User;
  services: Service[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function EmployeeForm({
  barbershopId,
  client,
  services,
  onSuccess,
  onCancel,
}: EmployeeFormProps) {
  const queryClient = useQueryClient();
  const [specialty, setSpecialty] = useState("");
  const [description, setDescription] = useState("");
  const [hireDate, setHireDate] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [baseSalary, setBaseSalary] = useState("");
  const [address, setAddress] = useState("");
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleService(serviceId: string): void {
    setServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await adminApi.registerEmployee(barbershopId, {
        userId: client.id,
        specialty,
        ...(description ? { description } : {}),
        hireDate: hireDate ? new Date(hireDate).toISOString() : new Date().toISOString(),
        nationalId,
        ...(emergencyContact ? { emergencyContact } : {}),
        baseSalary: String(Number(baseSalary)),
        ...(address ? { address } : {}),
        serviceIds,
      });
      await queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form employee-form" onSubmit={(event) => void handleSubmit(event)}>
      <div className="employee-form__client">
        {MESSAGES.APPOINTMENTS.CLIENT_LABEL}: <strong>{client.name}</strong> · {client.email}
      </div>
      {error ? <Alert variant="error">{error}</Alert> : null}

      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.SPECIALTY_LABEL}
        name="specialty"
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.SPECIALTY_PLACEHOLDER}
        value={specialty}
        onChange={(event) => setSpecialty(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.DESCRIPTION_LABEL}
        name="description"
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.DESCRIPTION_PLACEHOLDER}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.HIRE_DATE_LABEL}
        name="hireDate"
        type="date"
        value={hireDate}
        onChange={(event) => setHireDate(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.NATIONAL_ID_LABEL}
        name="nationalId"
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.NATIONAL_ID_PLACEHOLDER}
        value={nationalId}
        onChange={(event) => setNationalId(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.EMERGENCY_LABEL}
        name="emergencyContact"
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.EMERGENCY_PLACEHOLDER}
        value={emergencyContact}
        onChange={(event) => setEmergencyContact(event.target.value)}
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.BASE_SALARY_LABEL}
        name="baseSalary"
        type="number"
        min={1}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.BASE_SALARY_PLACEHOLDER}
        value={baseSalary}
        onChange={(event) => setBaseSalary(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.ADDRESS_LABEL}
        name="address"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />

      <div className="employee-form__services">
        <p className="field__label">{MESSAGES.ADMIN.EMPLOYEE_FORM.SERVICES_LABEL}</p>
        <div className="schedule__services">
          {services.map((service) => {
            const selected = serviceIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                className={["schedule__service", selected ? "schedule__service--selected" : ""]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => toggleService(service.id)}
              >
                <span className="schedule__service-name">{service.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="employee-form__actions">
        <Button type="submit" loading={loading}>
          {MESSAGES.ADMIN.EMPLOYEE_FORM.SUBMIT_BUTTON}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {MESSAGES.BACK}
        </Button>
      </div>
    </form>
  );
}
