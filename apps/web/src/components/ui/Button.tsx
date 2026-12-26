import { Button as BaseButton } from "@base-ui/react/button";
import { buttonClassName } from "../../lib/buttonStyles";
import type { ButtonProps } from "../../types/ui";

export function Button({
  variant = "primary",
  size = "md",
  tone = "light",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={buttonClassName({ variant, size, tone, className })}
      {...props}
    >
      {children}
    </BaseButton>
  );
}
