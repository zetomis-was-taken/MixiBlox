import { cn } from "../../lib/cn";
import type { AuthAlertProps } from "../../types/auth";

export function AuthAlert({ tone, message }: AuthAlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "border p-3 font-mono text-xs",
        tone === "danger"
          ? "border-vh-danger bg-vh-danger-tint text-vh-danger"
          : "border-vh-success bg-vh-success-tint text-vh-success",
      )}
    >
      {message}
    </div>
  );
}
