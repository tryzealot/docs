import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import { cn } from "@site/src/lib/utils";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
} from "@site/src/components/ui/Icons";

export type BadgeTone =
  | "success"
  | "danger"
  | "warning"
  | "neutral"
  | "primary";

const badgeToneClasses: Record<BadgeTone, string> = {
  success:
    "bg-[rgba(var(--ifm-color-success-rgb),0.14)] text-[var(--ifm-color-success-dark)] dark:text-[var(--ifm-color-success-light)] border-[rgba(var(--ifm-color-success-rgb),0.3)]",
  danger:
    "bg-[rgba(var(--ifm-color-danger-rgb),0.14)] text-[var(--ifm-color-danger-dark)] dark:text-[var(--ifm-color-danger-light)] border-[rgba(var(--ifm-color-danger-rgb),0.3)]",
  warning:
    "bg-[rgba(var(--ifm-color-warning-rgb),0.16)] text-[var(--ifm-color-warning-darkest)] dark:text-[var(--ifm-color-warning-light)] border-[rgba(var(--ifm-color-warning-rgb),0.35)]",
  primary:
    "bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)] border-[var(--zealot-primary-border)]",
  neutral:
    "bg-[var(--zealot-surface-subtle)] text-[var(--zealot-text-muted)] border-[var(--zealot-border)]",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  children,
  className,
}: StatusBadgeProps): JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        badgeToneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

interface LicenseTokenBoxProps {
  token: string;
  reminder?: ReactNode;
  showDocsLink?: boolean;
}

export function LicenseTokenBox({
  token,
  reminder,
  showDocsLink = true,
}: LicenseTokenBoxProps): JSX.Element {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy License Token:", err);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-lg border border-[var(--zealot-border-strong)] bg-[var(--zealot-surface-subtle)] p-4">
        <code className="block break-all pr-24 font-mono text-xs leading-relaxed text-[var(--ifm-font-color-base)] bg-transparent border-0 p-0">
          {token}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--zealot-border-strong)] bg-[var(--ifm-background-color)] px-2.5 py-1.5 text-xs font-medium text-[var(--ifm-font-color-base)] transition-colors hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)] cursor-pointer"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-[var(--ifm-color-success)]" />
              {translate({
                id: "license.token.copied",
                message: "Copied",
              })}
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              {translate({
                id: "license.token.copy",
                message: "Copy",
              })}
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--zealot-text-muted)]">
        <span>
          {reminder ?? (
            <Translate id="license.token.saveReminder">
              Keep your License Token in a secure secret store or environment
              configuration.
            </Translate>
          )}
        </span>
        {showDocsLink && (
          <Link
            to="/docs/self-hosted/configuration/license"
            className="inline-flex items-center gap-1 font-medium text-[var(--ifm-color-primary)] hover:underline"
          >
            <BookOpenIcon className="h-3.5 w-3.5" />
            <Translate id="license.token.setupGuideLink">
              How to configure License Token
            </Translate>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function ActivationStepsCard(): JSX.Element {
  return (
    <section className="w-full rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
          <Translate id="license.activation.title">
            Next Steps: Activate Zealot Pro
          </Translate>
        </h2>
        <Link
          to="/docs/self-hosted/configuration/license"
          className="inline-flex items-center gap-1 text-sm font-medium text-[var(--ifm-color-primary)] hover:underline"
        >
          <Translate id="license.activation.fullGuide">
            Read full configuration guide
          </Translate>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ol className="m-0 list-none space-y-3 p-0 text-sm text-[var(--ifm-font-color-base)]">
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
            1
          </span>
          <div className="space-y-1.5 flex-1 min-w-0">
            <p className="m-0">
              <Translate id="license.activation.step1">
                Add your License Token to your self-hosted Zealot environment
                variables:
              </Translate>
            </p>
            <pre className="m-0 overflow-x-auto rounded-lg border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--ifm-font-color-base)]">
              <code>ZEALOT_PRO_LICENSE=your_license_token</code>
            </pre>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
            2
          </span>
          <p className="m-0">
            <Translate id="license.activation.step2">
              Restart your Zealot container or service. Zealot will
              automatically verify and bind the License Token to your instance.
            </Translate>
          </p>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
            3
          </span>
          <p className="m-0">
            <Translate id="license.activation.step3">
              A confirmation email with a direct access link has also been sent
              to your inbox so you can view your License Token and orders
              anytime.
            </Translate>
          </p>
        </li>
      </ol>
    </section>
  );
}
