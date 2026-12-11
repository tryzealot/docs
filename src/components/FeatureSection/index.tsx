import type { ReactNode } from "react";
import Translate from "@docusaurus/Translate";

import styles from "./styles.module.css";

const FEATURES = [
  {
    id: "homepage.feature.deployment.title",
    body: "homepage.feature.deployment.description",
    enTitle: "Easy Deployment",
    enBody:
      "Deploy with Docker in minutes. Self-hosted solution with complete control over your data.",
  },
  {
    id: "homepage.feature.multiPlatform.title",
    body: "homepage.feature.multiPlatform.description",
    enTitle: "Multi-Platform",
    enBody:
      "Support for Android, iOS, macOS, Windows, Linux and HarmonyOS apps. One solution for all platforms.",
  },
  {
    id: "homepage.feature.cicd.title",
    body: "homepage.feature.cicd.description",
    enTitle: "CI/CD Integration",
    enBody:
      "Seamlessly integrate with your existing CI/CD pipeline for automated app distribution.",
  },
  {
    id: "homepage.feature.teamManagement.title",
    body: "homepage.feature.teamManagement.description",
    enTitle: "Team Management",
    enBody:
      "Manage team members and control access permissions. Organize apps by channels and manage user roles effectively.",
  },
  {
    id: "homepage.feature.developerFriendly.title",
    body: "homepage.feature.developerFriendly.description",
    enTitle: "Developer Friendly",
    enBody:
      "Rich SDKs and RESTful APIs for seamless integration. Support for multiple programming languages and platforms.",
  },
  {
    id: "homepage.feature.security.title",
    body: "homepage.feature.security.description",
    enTitle: "Secure & Private",
    enBody:
      "Keep your apps and data secure with enterprise-grade security and privacy controls.",
  },
];

export default function FeatureSection(): ReactNode {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <div className={styles.kicker}>
            <Translate id="homepage.features.kicker">Features</Translate>
          </div>
          <h2 className={styles.title}>
            <Translate id="homepage.features.title">
              Everything a release needs, in one place.
            </Translate>
          </h2>
        </div>

        <div className={styles.grid}>
          {FEATURES.map((feature, i) => (
            <div className={styles.feature} key={feature.id}>
              <span className={styles.number}>0{i + 1}</span>
              <h3 className={styles.featureTitle}>
                <Translate id={feature.id}>{feature.enTitle}</Translate>
              </h3>
              <p className={styles.featureBody}>
                <Translate id={feature.body}>{feature.enBody}</Translate>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
