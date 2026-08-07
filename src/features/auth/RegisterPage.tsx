import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MESSAGES } from "@/shared/constants/messages";
import { ROUTES } from "@/shared/constants/routes";
import { getDefaultRouteForUser } from "@/shared/lib/auth";
import { getErrorMessage } from "@/shared/lib/apiClient";
import { Alert, Button, Input } from "@/shared/ui";
import { useAuth } from "./useAuth";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError(MESSAGES.AUTH.PASSWORD_MISMATCH);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await register({
        name,
        email,
        password,
        phone,
        ...(birthDate ? { birthDate } : {}),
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

        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)}>
          {error ? <Alert variant="error">{error}</Alert> : null}
          <Input
            label={MESSAGES.AUTH.NAME_LABEL}
            name="name"
            placeholder={MESSAGES.AUTH.NAME_PLACEHOLDER}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            autoComplete="name"
          />
          <Input
            label={MESSAGES.AUTH.EMAIL_LABEL}
            name="email"
            type="email"
            placeholder={MESSAGES.AUTH.EMAIL_PLACEHOLDER}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label={MESSAGES.AUTH.PHONE_LABEL}
            name="phone"
            type="tel"
            placeholder={MESSAGES.AUTH.PHONE_PLACEHOLDER}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
            autoComplete="tel"
          />
          <Input
            label={MESSAGES.AUTH.BIRTH_DATE_LABEL}
            name="birthDate"
            type="date"
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
          />
          <Input
            label={MESSAGES.AUTH.PASSWORD_LABEL}
            name="password"
            type="password"
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="new-password"
          />
          <Input
            label={MESSAGES.AUTH.CONFIRM_PASSWORD_LABEL}
            name="confirmPassword"
            type="password"
            placeholder={MESSAGES.AUTH.PASSWORD_PLACEHOLDER}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            autoComplete="new-password"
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
