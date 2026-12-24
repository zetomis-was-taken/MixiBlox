import { useState, type FormEvent } from "react";
import {
  updateMyPassword,
  validatePasswordChange,
} from "../../lib/profileValidation";
import type {
  PasswordFormErrors,
  PasswordFormProps,
  ProfileActionFeedback,
} from "../../types/profile";
import { AuthAlert } from "../auth/AuthAlert";
import { Button, Input, Panel } from "../ui";

export function PasswordForm({ email }: PasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<PasswordFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ProfileActionFeedback>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const validationErrors = validatePasswordChange(
      currentPassword,
      newPassword,
      confirmPassword,
    );
    if (
      validationErrors.currentPassword ||
      validationErrors.newPassword ||
      validationErrors.confirmPassword
    ) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await updateMyPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({ type: "success", message: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel code="PROFILE // PASSWORD" bodyClassName="p-4 sm:p-5">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="flex flex-col gap-4"
        noValidate
      >
        {!email && (
          <p className="font-mono text-xs text-vh-ink-muted">
            Password changes require an email-based account.
          </p>
        )}

        <Input
          label="Current Password"
          name="currentPassword"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
          disabled={saving || !email}
          autoComplete="current-password"
        />

        <Input
          label="New Password"
          name="newPassword"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={errors.newPassword}
          disabled={saving || !email}
          autoComplete="new-password"
        />

        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          disabled={saving || !email}
          autoComplete="new-password"
        />

        {feedback && (
          <AuthAlert
            tone={feedback.type === "error" ? "danger" : "success"}
            message={feedback.message}
          />
        )}

        <div>
          <Button type="submit" size="sm" disabled={saving || !email}>
            {saving ? "Updating..." : "Update Password"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
