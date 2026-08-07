import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { DEMO_ACCOUNT } from "@/shared/constants/demo";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input, PasswordInput } from "@/shared/ui";
import { useAuth } from "./useAuth";
import { loginSchema, type LoginFormValues } from "./validation";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  async function handleLogin(values: LoginFormValues): Promise<void> {
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await login(values);
      void navigate(getDefaultRouteForUser(loggedUser), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleDemoLogin(): void {
    void handleLogin({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo.png" alt={MESSAGES.APP_TITLE} className="auth-card__logo" />
          <h1 className="auth-card__title">{MESSAGES.AUTH.LOGIN_TITLE}</h1>
          <p className="auth-card__subtitle">{MESSAGES.AUTH.LOGIN_SUBTITLE}</p>
        </div>

        <form
          className="auth-form"
          onSubmit={(event) => void handleSubmit((values) => void handleLogin(values))(event)}
        >
          {error ? <Alert variant="error">{error}</Alert> : null}
          <Input
            {...register("email")}
            label={MESSAGES.AUTH.EMAIL_LABEL}
            type="email"
            placeholder={MESSAGES.AUTH.EMAIL_PLACEHOLDER}
            autoComplete="email"
            error={errors.email?.message}
          />
          <PasswordInput
            {...register("password")}
            label={MESSAGES.AUTH.PASSWORD_LABEL}
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            autoComplete="current-password"
            error={errors.password?.message}
          />
          <Button type="submit" fullWidth loading={loading}>
            {MESSAGES.AUTH.LOGIN_BUTTON}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={loading}
            onClick={handleDemoLogin}
          >
            {MESSAGES.AUTH.DEMO_BUTTON}
          </Button>
          <p className="auth-card__hint">{MESSAGES.AUTH.DEMO_HINT}</p>
        </form>

        <p className="auth-card__footer">
          {MESSAGES.AUTH.NO_ACCOUNT}{" "}
          <Link to={ROUTES.REGISTER} className="auth-card__link">
            {MESSAGES.AUTH.REGISTER_LINK}
          </Link>
        </p>
      </div>
    </main>
  );
}
