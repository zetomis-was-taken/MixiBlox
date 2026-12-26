import { cn } from "../../lib/cn";
import type { AuthAlertProps } from "../../types/auth";

export function AuthAlert({ tone, message }: AuthAlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "border-l-2 border px-3.5 py-2.5 font-mono text-xs",
        tone === "danger"
          ? "border-vh-danger bg-vh-danger-tint text-vh-danger"
          : "border-vh-success bg-vh-success-tint text-vh-success",
      )}
    >
      {message}
    </div>
  );
}
