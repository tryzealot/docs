import type { ReactNode } from "react";
import Translate from "@docusaurus/Translate";

import styles from "./styles.module.css";

const ITEMS = [
  {
    titleId: "homepage.dev.rest.title",
    bodyId: "homepage.dev.rest.body",
    enTitle: "REST API",
    enBody:
      "Upload builds and query releases from your own scripts and internal tools.",
  },
  {
    titleId: "homepage.dev.channelKey.title",
    bodyId: "homepage.dev.channelKey.body",
    enTitle: "Channel Key",
    enBody:
      "A scoped credential for CI uploads and channel reads, without a user API token.",
  },
  {
    titleId: "homepage.dev.sdk.title",
    bodyId: "homepage.dev.sdk.body",
    enTitle: "SDK & fastlane",
    enBody:
      "iOS and Android SDKs plus a fastlane plugin for automated release builds.",
  },
  {
    titleId: "homepage.dev.webhook.title",
    bodyId: "homepage.dev.webhook.body",
    enTitle: "Webhooks",
    enBody:
      "Send upload and download events to any service with a JSON POST request.",
  },
];

export default function DeveloperSection(): ReactNode {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <div className={styles.kicker}>
            <Translate id="homepage.dev.kicker">Developer friendly</Translate>
          </div>
          <h2 className={styles.title}>
            <Translate id="homepage.dev.title">
              Automate releases from the tools you already use.
            </Translate>
          </h2>
        </div>

        <div className={styles.grid}>
          {ITEMS.map((item, i) => (
            <div className={styles.feature} key={item.titleId}>
              <span className={styles.number}>0{i + 1}</span>
              <h3 className={styles.featureTitle}>
                <Translate id={item.titleId}>{item.enTitle}</Translate>
              </h3>
              <p className={styles.featureBody}>
                <Translate id={item.bodyId}>{item.enBody}</Translate>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
