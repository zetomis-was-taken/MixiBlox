import { Component } from "react";
import type { ErrorBoundaryProps, ErrorBoundaryState } from "../types/ui";
import { Badge, Button, Heading, Panel } from "./ui";

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    const { error } = this.state;

    if (!error) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen bg-vh-canvas flex items-center justify-center p-6">
        <Panel
          variant="strong"
          code="SYS // RUNTIME_ERROR"
          headerRight={<Badge variant="danger">ERROR</Badge>}
          className="w-full max-w-lg"
        >
          <div className="flex flex-col gap-3">
            <Heading as="h1" variant="section">
              Something went wrong
            </Heading>
            <p className="text-sm text-vh-ink-secondary">
              An unexpected error occurred while rendering this page.
            </p>
            {import.meta.env.DEV && error.message && (
              <pre className="border border-vh-danger bg-vh-danger-tint p-3 font-mono text-xs text-vh-danger whitespace-pre-wrap break-words">
                {error.message}
              </pre>
            )}
            <div className="pt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.location.reload()}
              >
                Reload
              </Button>
            </div>
          </div>
        </Panel>
      </main>
    );
  }
}
