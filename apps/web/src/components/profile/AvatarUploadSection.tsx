import { useRef, useState, type ChangeEvent } from "react";
import {
  AVATAR_ACCEPT,
  getProfileInitials,
  uploadMyAvatar,
  validateAvatarFile,
} from "../../lib/profileValidation";
import type {
  AvatarUploadSectionProps,
  ProfileActionFeedback,
} from "../../types/profile";
import { AuthAlert } from "../auth/AuthAlert";
import { Button, Panel } from "../ui";

export function AvatarUploadSection({
  profile,
  onUpdated,
}: AvatarUploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<ProfileActionFeedback>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setFeedback(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const error = validateAvatarFile(file);
    if (error) {
      setSelectedFile(null);
      setFeedback({ type: "error", message: error });
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) return;

    const validationError = validateAvatarFile(selectedFile);
    if (validationError) {
      setFeedback({ type: "error", message: validationError });
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const updated = await uploadMyAvatar(selectedFile);
      onUpdated(updated);
      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      setFeedback({ type: "success", message: "Avatar updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to upload avatar.",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <Panel code="PROFILE // AVATAR" bodyClassName="p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="h-16 w-16 shrink-0 border-2 border-vh-border-strong bg-vh-ink-surface text-vh-ink-inverse flex items-center justify-center overflow-hidden">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={`${profile.username} avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display text-2xl font-extrabold">
              {getProfileInitials(profile.username)}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_ACCEPT}
            disabled={uploading}
            onChange={handleFileChange}
            aria-label="Choose avatar image"
            className="font-mono text-xs text-vh-ink-secondary file:mr-3 file:border file:border-vh-border-strong file:bg-vh-surface file:px-3 file:py-1.5 file:font-hud file:text-[11px] file:font-bold file:uppercase file:text-vh-ink file:cursor-pointer"
          />
          <p className="font-mono text-[11px] text-vh-ink-muted">
            PNG, JPEG, or WEBP up to 2 MB.
            {selectedFile ? ` Selected: ${selectedFile.name}` : ""}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={!selectedFile || uploading}
          onClick={() => void handleUpload()}
        >
          {uploading ? "Uploading..." : "Upload"}
        </Button>
      </div>

      {feedback && (
        <AuthAlert
          tone={feedback.type === "error" ? "danger" : "success"}
          message={feedback.message}
        />
      )}
    </Panel>
  );
}
