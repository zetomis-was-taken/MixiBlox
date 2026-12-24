import { cn } from "../../lib/cn";

export function AuthAlert({
  tone,
  message,
}: {
  tone: "danger" | "success";
  message: string;
}) {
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
