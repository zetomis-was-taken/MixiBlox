export const REQUIRED_PROD_ENV_VARS = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "CORS_ORIGINS",
  "QSTASH_URL",
  "QSTASH_TOKEN",
  "QSTASH_CURRENT_SIGNING_KEY",
  "QSTASH_NEXT_SIGNING_KEY",
  "CORE_API_PUBLIC_URL",
  "JUDGE_WORKER_URL",
] as const;

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development";
}

export function getMissingRequiredEnvVars(): string[] {
  return REQUIRED_PROD_ENV_VARS.filter((key) => {
    const value = process.env[key]?.trim();
    if (!value) {
      return true;
    }
    if (key === "CORS_ORIGINS") {
      return (
        value
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean).length === 0
      );
    }
    return false;
  });
}

export function assertRequiredEnv(): void {
  if (isDevelopment()) {
    return;
  }

  const missing = getMissingRequiredEnvVars();
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
}
