import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import { translate } from "@docusaurus/Translate";

import { comparisons } from "@site/src/data/compare";
import { CompareIndex } from "@site/src/components/Compare/CompareIndex";

export default function CompareIndexPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "compare.index.seo.title",
        message: "Zealot compared with alternatives",
      })}
      description={translate({
        id: "compare.index.seo.description",
        message:
          "Compare self-hosted Zealot with hosted app distribution services, platform beta channels and enterprise app stores.",
      })}
    >
      <main className="mx-auto flex w-full max-w-5xl flex-col px-4 py-12 sm:px-6 lg:py-16">
        <CompareIndex comparisons={comparisons} />
      </main>
    </Layout>
  );
}
