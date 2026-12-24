import { Link, useLocation } from "react-router";
import type { AuthPageShellProps } from "../../types/auth";
import { Badge, BrandMark, Heading, Panel } from "../ui";

export function AuthPageShell({
  code,
  badge,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}: AuthPageShellProps) {
  const location = useLocation();

  return (
    <main className="min-h-screen bg-vh-canvas flex flex-col items-center justify-center p-6 gap-6">
      <BrandMark tone="light" to="/" />

      <Panel
        variant="strong"
        code={code}
        headerRight={<Badge variant="teal">{badge}</Badge>}
        className="w-full max-w-md"
        bodyClassName="p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <Heading as="h1" variant="display">
            {title}
          </Heading>
          <p className="text-sm text-vh-ink-secondary">{subtitle}</p>
        </div>

        {children}

        <div className="border-t border-vh-border pt-4 text-sm text-vh-ink-secondary flex items-center justify-center gap-1.5">
          <span>{footerText}</span>
          <Link
            to={footerLinkTo}
            state={location.state}
            className="text-vh-teal hover:text-vh-teal-deep font-semibold underline underline-offset-4 transition-colors duration-100 ease-vh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
          >
            {footerLinkText}
          </Link>
        </div>
      </Panel>
    </main>
  );
}
