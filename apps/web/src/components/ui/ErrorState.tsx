import { cn } from "../../lib/cn";
import type { ErrorStateProps } from "../../types/ui";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Panel } from "./Panel";

export function ErrorState({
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
      role="alert"
      className={cn("w-full max-w-lg mx-auto", className)}
      bodyClassName="p-6 flex flex-col gap-3"
      {...props}
    >
      <Badge variant="danger">Error</Badge>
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
    </Panel>
  );
}
