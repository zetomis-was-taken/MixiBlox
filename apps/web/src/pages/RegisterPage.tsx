import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { AuthAlert } from "../components/auth/AuthAlert";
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
    if (submitting) return;

    setError(null);
    setConfirmationSent(false);
    const errors = validateRegisterForm(email, password, confirmPassword);
    if (errors.email || errors.password || errors.confirmPassword) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        navigate(getRedirectPath(location.state), { replace: true });
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setConfirmationSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPageShell
      title="Create Account"
      subtitle="Create an account with your email and password."
      footerText="Already have an account?"
      footerLinkText="Sign In"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && <AuthAlert tone="danger" message={error} />}
        {confirmationSent && (
          <AuthAlert
            tone="success"
            message="Check your email to confirm your account."
          />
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
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthPageShell>
  );
}
