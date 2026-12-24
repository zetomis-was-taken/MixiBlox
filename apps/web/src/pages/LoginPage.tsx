import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { AuthPageShell } from "../components/auth/AuthPageShell";
import { Button, Input } from "../components/ui";
import { getRedirectPath, validateLoginForm } from "../lib/authValidation";
import { supabase } from "../lib/supabase";
import type { LoginFieldErrors } from "../types/auth";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errors = validateLoginForm(email, password);
    if (errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setError(null);
    setSubmitting(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setSubmitting(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    navigate(getRedirectPath(location.state), { replace: true });
  }

  return (
    <AuthPageShell
      code="AUTH // LOGIN"
      badge="SIGN IN"
      title="LOGIN"
      subtitle="Sign in with your email and password."
      footerText="No account yet?"
      footerLinkText="Register"
      footerLinkTo="/register"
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
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          disabled={submitting}
        />
        <Button type="submit" chevron className="w-full" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </AuthPageShell>
  );
}
