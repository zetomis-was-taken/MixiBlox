import { useEffect, useState, type FormEvent } from "react";
import { updateMyUsername, validateUsername } from "../../lib/profileValidation";
import type {
  ProfileActionFeedback,
  UsernameFormErrors,
  UsernameFormProps,
} from "../../types/profile";
import { AuthAlert } from "../auth/AuthAlert";
import { Button, Input, Panel } from "../ui";

export function UsernameForm({ profile, onUpdated }: UsernameFormProps) {
  const [username, setUsername] = useState(profile.username);
  const [errors, setErrors] = useState<UsernameFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<ProfileActionFeedback>(null);

  useEffect(() => {
    setUsername(profile.username);
  }, [profile.username]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const usernameError = validateUsername(username);
    if (usernameError) {
      setErrors({ username: usernameError });
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const updated = await updateMyUsername(username);
      onUpdated(updated);
      setFeedback({ type: "success", message: "Username updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to update username.",
      });
    } finally {
      setSaving(false);
    }
  }

  const unchanged = username.trim() === profile.username;

  return (
    <Panel title="Username" bodyClassName="p-5">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="flex flex-col gap-4"
        noValidate
      >
        <Input
          label="Username"
          name="username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (errors.username) setErrors({});
          }}
          error={errors.username}
          disabled={saving}
          autoComplete="username"
        />

        {feedback && (
          <AuthAlert
            tone={feedback.type === "error" ? "danger" : "success"}
            message={feedback.message}
          />
        )}

        <div>
          <Button type="submit" size="sm" disabled={saving || unchanged}>
            {saving ? "Saving..." : "Save Username"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
