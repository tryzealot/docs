import type { JSX } from "react";
import Link from "@docusaurus/Link";
import { translate } from "@docusaurus/Translate";
import { cn } from "@site/src/lib/utils";

export interface ProBadgeProps {
  /** Badge text. Defaults to "Pro". */
  label?: string;
  /** Visual size of the badge. Defaults to "sm". */
  size?: "sm" | "md";
  /** Optional tooltip text. */
  title?: string;
  /** Target link path. Defaults to "/pro". */
  to?: string;
  /** Additional CSS classes. */
  className?: string;
}

const sizeClasses: Record<"sm" | "md", string> = {
  sm: "px-2 py-0.5 text-[0.7rem] leading-none",
  md: "px-2.5 py-1 text-xs leading-none",
};

/**
 * Reusable inline badge marking Zealot Pro-only pages, sections, or features.
 * Links to the Pro overview page and adapts cleanly across light and dark themes.
 */
export default function ProBadge({
  label = "Pro",
  size = "sm",
  title,
  to = "/pro",
  className,
}: ProBadgeProps): JSX.Element {
  const resolvedTitle =
    title ??
    translate({
      id: "proBadge.title",
      message: "Zealot Pro feature",
      description: "Tooltip for the inline Pro feature badge",
    });

  return (
    <Link
      to={to}
      title={resolvedTitle}
      aria-label={resolvedTitle}
      className={cn(
        "inline-flex items-center align-middle rounded-full border border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] font-semibold uppercase tracking-wide text-[var(--ifm-color-primary)] no-underline hover:text-[var(--ifm-color-primary)] hover:no-underline hover:opacity-85 transition-opacity select-none",
        sizeClasses[size],
        className,
      )}
    >
      {label}
    </Link>
  );
}
