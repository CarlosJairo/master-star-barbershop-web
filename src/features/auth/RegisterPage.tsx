import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input, PasswordInput } from "@/shared/ui";
import { useAuth } from "./useAuth";
import { registerSchema, type RegisterFormValues } from "./validation";

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { birthDate: "" },
    mode: "onTouched",
  });

  async function submitForm(values: RegisterFormValues): Promise<void> {
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        ...(values.birthDate ? { birthDate: values.birthDate } : {}),
      });
      void navigate(getDefaultRouteForUser(loggedUser), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page auth-page--register">
      <div className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo.png" alt={MESSAGES.APP_TITLE} className="auth-card__logo" />
          <h1 className="auth-card__title">{MESSAGES.AUTH.REGISTER_TITLE}</h1>
          <p className="auth-card__subtitle">{MESSAGES.AUTH.REGISTER_SUBTITLE}</p>
        </div>

        <form
          className="auth-form"
          onSubmit={(event) => void handleSubmit((values) => void submitForm(values))(event)}
        >
          {error ? <Alert variant="error">{error}</Alert> : null}
          <Input
            {...register("name")}
            label={MESSAGES.AUTH.NAME_LABEL}
            placeholder={MESSAGES.AUTH.NAME_PLACEHOLDER}
            autoComplete="name"
            error={errors.name?.message}
          />
          <Input
            {...register("email")}
            label={MESSAGES.AUTH.EMAIL_LABEL}
            type="email"
            placeholder={MESSAGES.AUTH.EMAIL_PLACEHOLDER}
            autoComplete="email"
            error={errors.email?.message}
          />
          <Input
            {...register("phone")}
            label={MESSAGES.AUTH.PHONE_LABEL}
            type="tel"
            placeholder={MESSAGES.AUTH.PHONE_PLACEHOLDER}
            autoComplete="tel"
            error={errors.phone?.message}
          />
          <Input
            {...register("birthDate")}
            label={MESSAGES.AUTH.BIRTH_DATE_LABEL}
            type="date"
            error={errors.birthDate?.message}
          />
          <PasswordInput
            {...register("password")}
            label={MESSAGES.AUTH.PASSWORD_LABEL}
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            autoComplete="new-password"
            error={errors.password?.message}
          />
          <PasswordInput
            {...register("confirmPassword")}
            label={MESSAGES.AUTH.CONFIRM_PASSWORD_LABEL}
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
          />
          <Button type="submit" fullWidth loading={loading}>
            {MESSAGES.AUTH.REGISTER_BUTTON}
          </Button>
        </form>

        <p className="auth-card__footer">
          {MESSAGES.AUTH.HAVE_ACCOUNT}{" "}
          <Link to={ROUTES.LOGIN} className="auth-card__link">
            {MESSAGES.AUTH.LOGIN_LINK}
          </Link>
        </p>
      </div>
    </main>
  );
}
