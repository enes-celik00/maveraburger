import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: "narrow" | "default" | "wide";
  children: ReactNode;
}

const SIZE_CLASSES: Record<NonNullable<ContainerProps["size"]>, string> = {
  narrow: "max-w-3xl",
  default: "max-w-[var(--container-max)]",
  wide: "max-w-7xl",
};

/**
 * Responsive layout container with mobile-first horizontal padding.
 */
export function Container({
  as: Component = "div",
  size = "default",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
