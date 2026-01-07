import Translate from "@docusaurus/Translate";
import Link from "@docusaurus/Link";
import { buttonClasses } from "@site/src/components/ui/Button";
import { SparklesIcon } from "@site/src/components/ui/Icons";

export function EnterpriseContact(): JSX.Element {
  return (
    <section
      id="enterprise"
      className="w-full max-w-4xl mx-auto rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-7 sm:p-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
            <SparklesIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
              <Translate id="pricing.enterprise.title">Enterprise</Translate>
            </h2>
            <p className="m-0 mt-2 max-w-2xl text-sm leading-relaxed text-[var(--zealot-text-muted)]">
              <Translate id="pricing.enterprise.desc">
                Need custom development, a tailored solution, or a service level
                agreement? Get in touch and we will build an offer around your
                team&apos;s needs.
              </Translate>
            </p>
          </div>
        </div>
        <Link
          className={buttonClasses({
            variant: "outline",
            size: "md",
            className: "shrink-0",
          })}
          to="/contact"
        >
          <Translate id="pricing.enterprise.button">Get in touch</Translate>
        </Link>
      </div>
    </section>
  );
}
