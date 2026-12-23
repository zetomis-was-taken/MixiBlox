import { cn } from "../../lib/cn";
import type { ErrorStateProps } from "../../types/ui";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Panel } from "./Panel";

export function ErrorState({
  code = "SYS // ERROR",
  headingAs = "h2",
  title = "Something went wrong",
  message,
  actionLabel = "Retry",
  onRetry,
  className,
  children,
  ...props
}: ErrorStateProps) {
  return (
    <Panel
      variant="strong"
      code={code}
      headerRight={<Badge variant="danger">ERROR</Badge>}
      role="alert"
      className={cn("w-full max-w-lg mx-auto", className)}
      {...props}
    >
      <div className="flex flex-col gap-3">
        <Heading as={headingAs} variant="section">
          {title}
        </Heading>
        <p className="text-sm text-vh-ink-secondary">{message}</p>
        {children}
        {onRetry && (
          <div className="pt-1">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {actionLabel}
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
