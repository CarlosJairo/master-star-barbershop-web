import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { authApi } from "@/features/auth/api";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { findCityMatch } from "@/shared/lib/cities";
import { locateCity } from "@/shared/lib/geo";
import {
  Alert,
  Button,
  CityCombobox,
  ImageUpload,
  Input,
  IconMapPin,
  ScheduleEditor,
} from "@/shared/ui";
import type { Barbershop } from "@/shared/types/api";
import { clientApi } from "./api";
import { barbershopSchema, type BarbershopFormValues } from "./validation";

interface BarbershopFormProps {
  barbershop?: Barbershop;
  onSuccess: () => void;
}

export function BarbershopForm({ barbershop, onSuccess }: BarbershopFormProps) {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const isEditing = barbershop !== undefined;
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BarbershopFormValues>({
    resolver: zodResolver(barbershopSchema),
    defaultValues: barbershop
      ? {
          name: barbershop.name,
          address: barbershop.address,
          city: barbershop.city,
          schedule: barbershop.schedule,
          profilePhoto: barbershop.profilePhoto ?? "",
        }
      : { city: "", profilePhoto: "", schedule: [] },
  });

  const schedule = watch("schedule");
  const profilePhoto = watch("profilePhoto");
  const city = watch("city");

  async function submitForm(values: BarbershopFormValues): Promise<void> {
    setError(null);
    try {
      const input = {
        name: values.name,
        address: values.address,
        city: values.city,
        schedule: values.schedule,
        ...(values.profilePhoto ? { profilePhoto: values.profilePhoto } : {}),
      };
      if (isEditing && barbershop) {
        await clientApi.updateBarbershop(barbershop.id, input);
      } else {
        await clientApi.createBarbershop(input);
        const freshUser = await authApi.me();
        setUser(freshUser);
      }
      await queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      await queryClient.invalidateQueries({ queryKey: ["my-barbershop"] });
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleLocateCity(): Promise<void> {
    setError(null);
    setLocating(true);
    try {
      const locatedCity = await locateCity();
      const match = findCityMatch(locatedCity);
      if (!match) {
        setError(MESSAGES.VALIDATION.CITY_LOCATE_NOT_FOUND);
        return;
      }
      setValue("city", match, { shouldValidate: true });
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
      <h2 className="form__title">
        {isEditing ? MESSAGES.BARBERSHOP_FORM.EDIT_TITLE : MESSAGES.BARBERSHOP_FORM.TITLE}
      </h2>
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
      <CityCombobox
        value={city}
        onChange={(next) => setValue("city", next, { shouldValidate: true })}
        label={MESSAGES.BARBERSHOP_FORM.CITY_LABEL}
        placeholder={MESSAGES.BARBERSHOP_FORM.CITY_PLACEHOLDER}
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
      <ScheduleEditor
        value={schedule}
        onChange={(next) => setValue("schedule", next, { shouldValidate: true })}
        error={errors.schedule?.message}
      />
      <ImageUpload
        label={MESSAGES.BARBERSHOP_FORM.PHOTO_LABEL}
        value={profilePhoto}
        onChange={(next) => setValue("profilePhoto", next, { shouldValidate: true })}
        error={errors.profilePhoto?.message}
        previewAlt={MESSAGES.BARBERSHOP_FORM.PHOTO_LABEL}
      />
      <Button type="submit" fullWidth loading={isSubmitting}>
        {isEditing ? MESSAGES.BARBERSHOP_FORM.EDIT_SUBMIT : MESSAGES.BARBERSHOP_FORM.SUBMIT_BUTTON}
      </Button>
    </form>
  );
}
