import { Link } from "react-router";
import { Badge, Heading, Panel } from "../components/ui";
import { buttonClassName } from "../lib/buttonStyles";

export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-vh-canvas flex items-center justify-center p-6">
      <Panel
        variant="strong"
        code="SYS // 404"
        headerRight={<Badge variant="amber">NOT FOUND</Badge>}
        className="w-full max-w-md"
      >
        <div className="flex flex-col gap-4">
          <Heading as="h1" variant="display">
            404
          </Heading>
          <p className="text-sm text-vh-ink-secondary">
            The page you are looking for does not exist.
          </p>
          <div>
            <Link to="/" className={buttonClassName()}>
              Back to Home
            </Link>
          </div>
        </div>
      </Panel>
    </main>
  );
}
