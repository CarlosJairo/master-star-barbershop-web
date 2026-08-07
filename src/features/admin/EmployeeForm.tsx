import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input } from "@/shared/ui";
import type { Service, User } from "@/shared/types/api";
import { adminApi } from "./api";
import { employeeSchema, type EmployeeFormValues } from "./validation";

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
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      description: "",
      hireDate: "",
      emergencyContact: "",
      address: "",
      serviceIds: [],
    },
    mode: "onTouched",
  });

  const selectedServiceIds = watch("serviceIds");

  function toggleService(serviceId: string): void {
    const next = selectedServiceIds.includes(serviceId)
      ? selectedServiceIds.filter((id) => id !== serviceId)
      : [...selectedServiceIds, serviceId];
    setValue("serviceIds", next, { shouldValidate: true });
  }

  async function submitForm(values: EmployeeFormValues): Promise<void> {
    setError(null);
    try {
      await adminApi.registerEmployee(barbershopId, {
        userId: client.id,
        specialty: values.specialty,
        ...(values.description ? { description: values.description } : {}),
        hireDate: values.hireDate
          ? new Date(values.hireDate).toISOString()
          : new Date().toISOString(),
        nationalId: values.nationalId,
        ...(values.emergencyContact ? { emergencyContact: values.emergencyContact } : {}),
        baseSalary: String(Number(values.baseSalary)),
        ...(values.address ? { address: values.address } : {}),
        serviceIds: values.serviceIds,
      });
      await queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form
      className="form employee-form"
      onSubmit={(event) => void handleSubmit((values) => void submitForm(values))(event)}
    >
      <div className="employee-form__client">
        {MESSAGES.APPOINTMENTS.CLIENT_LABEL}: <strong>{client.name}</strong> · {client.email}
      </div>
      {error ? <Alert variant="error">{error}</Alert> : null}

      <Input
        {...register("specialty")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.SPECIALTY_LABEL}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.SPECIALTY_PLACEHOLDER}
        error={errors.specialty?.message}
      />
      <Input
        {...register("description")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.DESCRIPTION_LABEL}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.DESCRIPTION_PLACEHOLDER}
        error={errors.description?.message}
      />
      <Input
        {...register("hireDate")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.HIRE_DATE_LABEL}
        type="date"
        error={errors.hireDate?.message}
      />
      <Input
        {...register("nationalId")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.NATIONAL_ID_LABEL}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.NATIONAL_ID_PLACEHOLDER}
        error={errors.nationalId?.message}
      />
      <Input
        {...register("emergencyContact")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.EMERGENCY_LABEL}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.EMERGENCY_PLACEHOLDER}
        error={errors.emergencyContact?.message}
      />
      <Input
        {...register("baseSalary")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.BASE_SALARY_LABEL}
        type="number"
        min={1}
        placeholder={MESSAGES.ADMIN.EMPLOYEE_FORM.BASE_SALARY_PLACEHOLDER}
        error={errors.baseSalary?.message}
      />
      <Input
        {...register("address")}
        label={MESSAGES.ADMIN.EMPLOYEE_FORM.ADDRESS_LABEL}
        error={errors.address?.message}
      />

      <div className="employee-form__services">
        <p className="field__label">{MESSAGES.ADMIN.EMPLOYEE_FORM.SERVICES_LABEL}</p>
        <div className="schedule__services">
          {services.map((service) => {
            const selected = selectedServiceIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                className={["schedule__service", selected ? "schedule__service--selected" : ""]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => toggleService(service.id)}
                aria-pressed={selected}
              >
                <span className="schedule__service-name">{service.name}</span>
              </button>
            );
          })}
        </div>
        {errors.serviceIds?.message ? (
          <p className="field__error">{errors.serviceIds.message}</p>
        ) : null}
      </div>

      <div className="employee-form__actions">
        <Button type="submit" loading={isSubmitting}>
          {MESSAGES.ADMIN.EMPLOYEE_FORM.SUBMIT_BUTTON}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {MESSAGES.BACK}
        </Button>
      </div>
    </form>
  );
}
