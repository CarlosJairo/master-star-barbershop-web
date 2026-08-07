import type { FormEvent } from "react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/features/auth/api";
import { useAuth } from "@/features/auth/useAuth";
import { MESSAGES } from "@/shared/constants/messages";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input } from "@/shared/ui";
import { clientApi } from "./api";

interface BarbershopFormProps {
  onRegistered: () => void;
}

export function BarbershopForm({ onRegistered }: BarbershopFormProps) {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [weekSchedule, setWeekSchedule] = useState("");
  const [weekendSchedule, setWeekendSchedule] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await clientApi.createBarbershop({
        name,
        address,
        weekSchedule,
        weekendSchedule,
        ...(profilePhoto ? { profilePhoto } : {}),
      });
      const freshUser = await authApi.me();
      setUser(freshUser);
      await queryClient.invalidateQueries({ queryKey: ["barbershops"] });
      onRegistered();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="form" onSubmit={(event) => void handleSubmit(event)}>
      <h2 className="form__title">{MESSAGES.BARBERSHOP_FORM.TITLE}</h2>
      {error ? <Alert variant="error">{error}</Alert> : null}
      <Input
        label={MESSAGES.BARBERSHOP_FORM.NAME_LABEL}
        name="name"
        placeholder={MESSAGES.BARBERSHOP_FORM.NAME_PLACEHOLDER}
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.BARBERSHOP_FORM.ADDRESS_LABEL}
        name="address"
        placeholder={MESSAGES.BARBERSHOP_FORM.ADDRESS_PLACEHOLDER}
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.BARBERSHOP_FORM.WEEK_LABEL}
        name="weekSchedule"
        placeholder={MESSAGES.BARBERSHOP_FORM.WEEK_PLACEHOLDER}
        value={weekSchedule}
        onChange={(event) => setWeekSchedule(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.BARBERSHOP_FORM.WEEKEND_LABEL}
        name="weekendSchedule"
        placeholder={MESSAGES.BARBERSHOP_FORM.WEEKEND_PLACEHOLDER}
        value={weekendSchedule}
        onChange={(event) => setWeekendSchedule(event.target.value)}
        required
      />
      <Input
        label={MESSAGES.BARBERSHOP_FORM.PHOTO_LABEL}
        name="profilePhoto"
        type="url"
        placeholder={MESSAGES.BARBERSHOP_FORM.PHOTO_PLACEHOLDER}
        value={profilePhoto}
        onChange={(event) => setProfilePhoto(event.target.value)}
      />
      <Button type="submit" fullWidth loading={loading}>
        {MESSAGES.BARBERSHOP_FORM.SUBMIT_BUTTON}
      </Button>
    </form>
  );
}
