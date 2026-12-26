import { Link } from "react-router";
import { Badge, BrandMark, Heading, Panel } from "../components/ui";
import { buttonClassName } from "../lib/buttonStyles";

export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-vh-canvas flex flex-col items-center justify-center p-6 gap-6">
      <BrandMark tone="light" to="/" />
      <Panel
        variant="strong"
        title="Page Not Found"
        headerRight={<Badge variant="amber">404</Badge>}
        className="w-full max-w-md"
        bodyClassName="p-6 flex flex-col gap-4"
      >
        <Heading as="h1" variant="display">
          404
        </Heading>
        <p className="text-sm text-vh-ink-secondary">
          The page you are looking for does not exist.
        </p>
        <div className="pt-1">
          <Link to="/" className={buttonClassName()}>
            Back to Home
          </Link>
        </div>
      </Panel>
    </main>
  );
}
