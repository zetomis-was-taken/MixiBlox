import { Button } from "@base-ui/react/button";
import { Link } from "react-router";
import { cn } from "../../lib/cn";
import type { BrandMarkProps } from "../../types/ui";
import { Logo } from "./Logo";

export function BrandMark({
  to = "/",
  tone = "light",
  onClick,
  className,
  logoHeight = 16,
}: BrandMarkProps) {
  const logoWidth = Math.round(logoHeight * 1.5);
  const baseClassName = cn(
    "inline-flex items-center gap-2.5 font-editorial text-2xl font-bold tracking-wider",
    tone === "dark" ? "text-vh-ink-inverse" : "text-vh-ink",
  );
  const interactiveClassName = cn(
    baseClassName,
    "transition-colors duration-100 ease-vh focus-visible:outline-2 focus-visible:outline-offset-2",
    tone === "dark"
      ? "hover:text-vh-amber focus-visible:outline-vh-amber"
      : "hover:text-vh-teal-text focus-visible:outline-vh-teal",
  );
  const content = (
    <>
      <Logo width={logoWidth} height={logoHeight} />
      <span>MixiBlox</span>
    </>
  );

  if (typeof to === "string") {
    return (
      <Link to={to} onClick={onClick} className={cn(interactiveClassName, className)}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <Button
        type="button"
        onClick={onClick}
        className={cn(interactiveClassName, "cursor-pointer", className)}
      >
        {content}
      </Button>
    );
  }

  return <span className={cn(baseClassName, className)}>{content}</span>;
}
