import React from "react";
import { cn } from "@site/src/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 cursor-pointer no-underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifm-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ifm-background-color)]";

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--ifm-color-primary)] text-[var(--zealot-primary-contrast)] border border-transparent hover:bg-[var(--ifm-color-primary-dark)] hover:text-[var(--zealot-primary-contrast)] shadow-xs",
  secondary:
    "bg-[var(--zealot-surface-subtle)] text-[var(--ifm-font-color-base)] border border-[var(--zealot-border-strong)] hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)]",
  outline:
    "bg-transparent text-[var(--ifm-font-color-base)] border border-[var(--zealot-border-strong)] hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)] hover:bg-[var(--zealot-primary-soft)]",
  ghost:
    "bg-transparent text-[var(--zealot-text-muted)] border border-transparent hover:text-[var(--ifm-font-color-base)] hover:bg-[var(--zealot-surface-subtle)]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  className = "",
}: ButtonStyleOptions = {}): string {
  return cn(
    baseStyles,
    sizeStyles[size],
    variantStyles[variant],
    fullWidth && "w-full",
    disabled && "opacity-50 pointer-events-none cursor-not-allowed",
    className,
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: ButtonProps): JSX.Element {
  return (
    <button
      className={buttonClasses({
        variant,
        size,
        fullWidth,
        disabled: Boolean(disabled || isLoading),
        className,
      })}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="inline-flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
}

type VariantButtonProps = Omit<ButtonProps, "variant">;

export function PrimaryButton(props: VariantButtonProps): JSX.Element {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props: VariantButtonProps): JSX.Element {
  return <Button variant="secondary" {...props} />;
}

export function OutlineButton(props: VariantButtonProps): JSX.Element {
  return <Button variant="outline" {...props} />;
}

export function GhostButton(props: VariantButtonProps): JSX.Element {
  return <Button variant="ghost" {...props} />;
}
