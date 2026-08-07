import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { authApi } from "@/features/auth/api";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { locateCity } from "@/shared/lib/geo";
import { Alert, Button, Input, IconMapPin } from "@/shared/ui";
import { clientApi } from "./api";
import { barbershopSchema, type BarbershopFormValues } from "./validation";

interface BarbershopFormProps {
  onRegistered: () => void;
}

export function BarbershopForm({ onRegistered }: BarbershopFormProps) {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BarbershopFormValues>({
    resolver: zodResolver(barbershopSchema),
    defaultValues: { profilePhoto: "" },
  });

  async function submitForm(values: BarbershopFormValues): Promise<void> {
    setError(null);
    try {
      await clientApi.createBarbershop({
        name: values.name,
        address: values.address,
        city: values.city,
        weekSchedule: values.weekSchedule,
        weekendSchedule: values.weekendSchedule,
        ...(values.profilePhoto ? { profilePhoto: values.profilePhoto } : {}),
      });
      const freshUser = await authApi.me();
      setUser(freshUser);
      await queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      onRegistered();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleLocateCity(): Promise<void> {
    setError(null);
    setLocating(true);
    try {
      const city = await locateCity();
      setValue("city", city, { shouldValidate: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLocating(false);
    }
  }

  return (
    <form
      className="form"
      onSubmit={(event) => void handleSubmit((values) => void submitForm(values))(event)}
    >
      <h2 className="form__title">{MESSAGES.BARBERSHOP_FORM.TITLE}</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        {...register("name")}
        label={MESSAGES.BARBERSHOP_FORM.NAME_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.NAME_PLACEHOLDER}
        error={errors.name?.message}
      />
      <Input
        {...register("address")}
        label={MESSAGES.BARBERSHOP_FORM.ADDRESS_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.ADDRESS_PLACEHOLDER}
        error={errors.address?.message}
      />
      <Input
        {...register("city")}
        label={MESSAGES.BARBERSHOP_FORM.CITY_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.CITY_PLACEHOLDER}
        autoComplete="address-level2"
        error={errors.city?.message}
        trailing={
          <button
            type="button"
            className="field__trailing"
            onClick={() => void handleLocateCity()}
            disabled={locating}
            aria-label={MESSAGES.BARBERSHOP_FORM.CITY_LOCATE_BUTTON}
            title={MESSAGES.BARBERSHOP_FORM.CITY_LOCATE_BUTTON}
          >
            <IconMapPin size={18} />
          </button>
        }
      />
      <Input
        {...register("weekSchedule")}
        label={MESSAGES.BARBERSHOP_FORM.WEEK_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.WEEK_PLACEHOLDER}
        error={errors.weekSchedule?.message}
      />
      <Input
        {...register("weekendSchedule")}
        label={MESSAGES.BARBERSHOP_FORM.WEEKEND_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.WEEKEND_PLACEHOLDER}
        error={errors.weekendSchedule?.message}
      />
      <Input
        {...register("profilePhoto")}
        label={MESSAGES.BARBERSHOP_FORM.PHOTO_LABEL}
        type="url"
        placeholder={MESSAGES.BARBERSHOP_FORM.PHOTO_PLACEHOLDER}
        error={errors.profilePhoto?.message}
      />
      <Button type="submit" fullWidth loading={isSubmitting}>
        {MESSAGES.BARBERSHOP_FORM.SUBMIT_BUTTON}
      </Button>
    </form>
  );
}
