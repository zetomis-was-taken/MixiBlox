import { Button, Heading, Panel } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export function HomePage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-vh-canvas flex flex-col items-center justify-center p-6">
      <Panel
        variant="strong"
        code="SYS // HOME"
        className="w-full max-w-md"
        bodyClassName="p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <Heading as="h1" variant="display">
            HOME
          </Heading>
          <p className="font-mono text-sm text-vh-ink-secondary">
            {user?.email}
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => void supabase.auth.signOut()}
        >
          Logout
        </Button>
      </Panel>
    </main>
  );
}
