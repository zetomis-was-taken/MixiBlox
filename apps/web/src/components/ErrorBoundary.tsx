import { Component } from "react";
import type { ErrorBoundaryProps, ErrorBoundaryState } from "../types/ui";
import { ErrorState } from "./ui";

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
        <ErrorState
          code="SYS // RUNTIME_ERROR"
          headingAs="h1"
          message="An unexpected error occurred while rendering this page."
          actionLabel="Reload"
          onRetry={() => window.location.reload()}
        >
          {import.meta.env.DEV && error.message && (
            <pre className="border border-vh-danger bg-vh-danger-tint p-3 font-mono text-xs text-vh-danger whitespace-pre-wrap break-words">
              {error.message}
            </pre>
          )}
        </ErrorState>
      </main>
    );
  }
}
