import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input, PasswordInput } from "@/shared/ui";
import { IconCalendar, IconCheck, IconScissors } from "@/shared/ui/icons";
import { useAuth } from "./useAuth";
import { registerSchema, type RegisterFormValues } from "./validation";

const REGISTER_PERK_ICONS = [IconCalendar, IconScissors, IconCheck] as const;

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
      <div className="register-shell">
        <aside className="register-brand">
          <div className="register-brand__logo-badge">
            <img src="/logo.png" alt="" aria-hidden="true" className="register-brand__logo" />
          </div>
          <div>
            <h1 className="register-brand__title">{MESSAGES.APP_TITLE}</h1>
            <p className="register-brand__tagline">{MESSAGES.APP_TAGLINE}</p>
          </div>
          <ul className="register-brand__perks">
            {MESSAGES.AUTH.REGISTER_PERKS.map((perk, index) => {
              const Icon = REGISTER_PERK_ICONS[index];
              return (
                <li key={perk} className="register-brand__perk">
                  <span className="register-brand__perk-icon" aria-hidden="true">
                    {Icon ? <Icon size={18} /> : null}
                  </span>
                  <span>{perk}</span>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="register-panel">
          <header className="register-panel__header">
            <h2 className="register-panel__title">{MESSAGES.AUTH.REGISTER_TITLE}</h2>
            <p className="register-panel__subtitle">{MESSAGES.AUTH.REGISTER_SUBTITLE}</p>
          </header>

          <form
            className="register-form"
            noValidate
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
              inputMode="email"
              error={errors.email?.message}
            />
            <div className="register-form__grid">
              <Input
                {...register("phone")}
                label={MESSAGES.AUTH.PHONE_LABEL}
                type="tel"
                placeholder={MESSAGES.AUTH.PHONE_PLACEHOLDER}
                autoComplete="tel"
                inputMode="tel"
                error={errors.phone?.message}
              />
              <Input
                {...register("birthDate")}
                label={MESSAGES.AUTH.BIRTH_DATE_LABEL}
                type="date"
                error={errors.birthDate?.message}
              />
            </div>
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

          <p className="register-panel__footer">
            {MESSAGES.AUTH.HAVE_ACCOUNT}{" "}
            <Link to={ROUTES.LOGIN} className="register-panel__link">
              {MESSAGES.AUTH.LOGIN_LINK}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
