import { Link } from "react-router";
import { Badge, Heading, Panel } from "../components/ui";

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
            <Link
              to="/"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-none bg-vh-teal px-5 font-hud text-xs font-bold uppercase tracking-[0.1em] text-vh-ink-inverse transition-colors duration-100 ease-vh hover:bg-vh-teal-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </Panel>
    </main>
  );
}
