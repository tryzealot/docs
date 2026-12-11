import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import { translate } from "@docusaurus/Translate";

import { comparisons } from "@site/src/data/compare";
import { ComparisonContent } from "@site/src/components/Compare/ComparisonContent";

export function ComparisonRoute({ slug }: { slug: string }): ReactNode {
  const comparison = comparisons.find((item) => item.slug === slug);
  if (!comparison) {
    throw new Error(`Unknown comparison: ${slug}`);
  }

  return (
    <Layout
      title={translate({
        id: `compare.${slug}.seo.title`,
        message: `Zealot vs ${comparison.name}`,
      })}
      description={translate({
        id: `compare.${slug}.seo.description`,
        message: comparison.tagline,
      })}
    >
      <main className="mx-auto flex w-full max-w-5xl flex-col px-4 py-12 sm:px-6 lg:py-16">
        <ComparisonContent comparison={comparison} />
      </main>
    </Layout>
  );
}
