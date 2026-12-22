import { cn } from "../../lib/cn";
import type { ErrorStateProps } from "../../types/ui";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Panel } from "./Panel";

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <Panel
      variant="strong"
      code="SYS // ERROR"
      headerRight={<Badge variant="danger">ERROR</Badge>}
      role="alert"
      className={cn("w-full max-w-lg mx-auto", className)}
      {...props}
    >
      <div className="flex flex-col gap-3">
        <Heading as="h2" variant="section">
          {title}
        </Heading>
        <p className="text-sm text-vh-ink-secondary">{message}</p>
        {onRetry && (
          <div className="pt-1">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
