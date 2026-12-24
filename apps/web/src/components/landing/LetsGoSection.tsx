import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import { DoNotRunArt } from "./art/DoNotRunArt";

export function LetsGoSection() {
  return (
    <section
      aria-label="Let's go"
      className="relative flex h-full min-h-[420px] w-full items-center justify-center overflow-hidden bg-vh-canvas p-8 sm:p-14"
    >
      <h1 className="sr-only">MixiBlox</h1>
      <DoNotRunArt className="pointer-events-none absolute h-[min(92vw,720px)] w-[min(92vw,720px)] select-none text-vh-ink opacity-10" />

      <div className="relative z-10 flex w-full max-w-md flex-col gap-5 sm:flex-row sm:items-center sm:justify-center">
        <Link
          to="/login"
          className={buttonClassName({
            variant: "secondary",
            size: "lg",
            tone: "light",
            className: "flex-1",
          })}
        >
          Login
        </Link>

        <Link
          to="/register"
          className={buttonClassName({
            variant: "primary",
            size: "lg",
            tone: "light",
            className: "flex-1",
          })}
        >
          Register
        </Link>
      </div>
    </section>
  );
}
