import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { AuthPageShell } from "../components/auth/AuthPageShell";
import { Button, Input } from "../components/ui";
import { getRedirectPath, validateRegisterForm } from "../lib/authValidation";
import { supabase } from "../lib/supabase";
import type { RegisterFieldErrors } from "../types/auth";

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errors = validateRegisterForm(email, password, confirmPassword);
    if (errors.email || errors.password || errors.confirmPassword) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setError(null);
    setConfirmationSent(false);
    setSubmitting(true);

    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    setSubmitting(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    if (data.session) {
      navigate(getRedirectPath(location.state), { replace: true });
      return;
    }

    setConfirmationSent(true);
  }

  return (
    <AuthPageShell
      code="AUTH // REGISTER"
      badge="NEW USER"
      title="REGISTER"
      subtitle="Create an account with your email and password."
      footerText="Already have an account?"
      footerLinkText="Login"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="border border-vh-danger bg-vh-danger-tint p-3 font-mono text-xs text-vh-danger"
          >
            {error}
          </div>
        )}
        {confirmationSent && (
          <div
            role="status"
            className="border border-vh-success bg-vh-success-tint p-3 font-mono text-xs text-vh-success"
          >
            Check your email to confirm your account.
          </div>
        )}
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          disabled={submitting}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          disabled={submitting}
        />
        <Input
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          disabled={submitting}
        />
        <Button type="submit" chevron className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthPageShell>
  );
}
