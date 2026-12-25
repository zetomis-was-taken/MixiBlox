import { Button as BaseButton } from "@base-ui/react/button";
import { buttonClassName } from "../../lib/buttonStyles";
import type { ButtonProps, ButtonStyleOptions } from "../../types/ui";

export function Button({
  variant = "primary",
  size = "md",
  tone = "light",
  chamfer = false,
  chevron = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const styleOptions: ButtonStyleOptions =
    variant === "secondary" || variant === "accent"
      ? { variant, size, tone, className }
      : { variant, size, tone, chamfer, className };

  return (
    <BaseButton
      type={type}
      className={buttonClassName(styleOptions)}
      {...props}
    >
      {children}
      {chevron && <span aria-hidden="true">&gt;&gt;</span>}
    </BaseButton>
  );
}
