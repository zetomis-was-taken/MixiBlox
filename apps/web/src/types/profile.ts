import type { Profile } from "@mixiblox/shared";

export type ProfileActionFeedback = {
  type: "success" | "error";
  message: string;
} | null;

export interface UsernameFormErrors {
  username?: string;
}

export interface PasswordFormErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export interface UseProfileResult {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  setProfile: (profile: Profile) => void;
  signOut: () => Promise<void>;
}

export interface AvatarUploadSectionProps {
  profile: Profile;
  onUpdated: (profile: Profile) => void;
}

export interface UsernameFormProps {
  profile: Profile;
  onUpdated: (profile: Profile) => void;
}

export interface PasswordFormProps {
  email?: string;
}
