import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";

import GitHubStars from "./GitHubStars";
import styles from "./styles.module.css";

type Line = { id: string; message: string };

type Step = {
  id: string;
  label: string;
  commandTitle: string;
  outputTitle: string;
  command: Line[];
  output: Line[];
};

// The steps are the objects a Zealot user actually works with. Each window
// shows the fields and channels of that object, not an invented API call.
const STEPS: Step[] = [
  {
    id: "homepage.hero.step.0",
    label: "App",
    commandTitle: "app",
    outputTitle: "created",
    command: [
      { id: "homepage.hero.app.line.0", message: "name: Zealot Demo" },
      {
        id: "homepage.hero.app.line.1",
        message: "identifier: com.zealot.demo",
      },
      { id: "homepage.hero.app.line.2", message: "schemes: Debug · Release" },
    ],
    output: [
      { id: "homepage.hero.app.out.0", message: "App ready · presets created" },
    ],
  },
  {
    id: "homepage.hero.step.1",
    label: "Channel",
    commandTitle: "channels",
    outputTitle: "keys",
    command: [
      {
        id: "homepage.hero.channel.line.0",
        message: "Android Production · key 1XmpC",
      },
      { id: "homepage.hero.channel.line.1", message: "iOS AdHoc · key 7Kq2B" },
      {
        id: "homepage.hero.channel.line.2",
        message: "macOS Stable · key 3Rt9A",
      },
    ],
    output: [
      {
        id: "homepage.hero.channel.out.0",
        message: "3 channels · one App · independent keys",
      },
    ],
  },
  {
    id: "homepage.hero.step.2",
    label: "Release",
    commandTitle: "release",
    outputTitle: "detail",
    command: [
      { id: "homepage.hero.release.line.0", message: "Release v1.4.2 (128)" },
      {
        id: "homepage.hero.release.line.1",
        message: "to Android Production · iOS AdHoc",
      },
      {
        id: "homepage.hero.release.line.2",
        message: "link /channels/1XmpC/releases/42",
      },
    ],
    output: [
      {
        id: "homepage.hero.release.out.0",
        message: "Testers open the release detail",
      },
      {
        id: "homepage.hero.release.out.1",
        message: "QR code · install link · webhook",
      },
    ],
  },
];

function Lines({
  lines,
  prefix,
}: {
  lines: Line[];
  prefix?: ReactNode;
}): ReactNode {
  return (
    <code>
      {lines.map((line, index) => (
        <span key={line.id}>
          {index > 0 ? "\n" : ""}
          {prefix}
          <Translate id={line.id}>{line.message}</Translate>
        </span>
      ))}
    </code>
  );
}

export default function HomepageHeader() {
  const [active, setActive] = useState(0);

  // Verdaccio-style demo: the step advances on a timer, and clicking a step
  // selects it and restarts the timer. Reduced-motion readers keep control
  // by clicking without the automatic rotation.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % STEPS.length),
      4200,
    );
    return () => window.clearInterval(timer);
  }, [active]);

  const step = STEPS[active];

  return (
    <header className={styles.banner}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.intro}>
            <div className={styles.kickers}>
              <span className={clsx(styles.kicker, styles.kickerStrong)}>
                <Translate id="homepage.hero.kicker.open">
                  Open source
                </Translate>
              </span>
              <span className={styles.kicker}>
                <Translate id="homepage.hero.kicker.selfHosted">
                  Self-hosted
                </Translate>
              </span>
              <span className={styles.kicker}>
                <Translate id="homepage.hero.kicker.platforms">
                  6 platforms
                </Translate>
              </span>
            </div>

            <h1 className={styles.title}>
              <Translate id="homepage.hero.title.1">
                Continuous everything.
              </Translate>
              <span className={styles.accent}>
                <Translate id="homepage.hero.title.2">
                  Automate the lifecycle of your apps.
                </Translate>
              </span>
            </h1>

            <p className={styles.lead}>
              <Translate id="homepage.hero.lead">
                A self-hosted app distribution service for Android, iOS, macOS,
                Windows, Linux and HarmonyOS. Upload builds, organize test
                channels, share install links, and connect releases to CI and
                notifications.
              </Translate>
            </p>

            <div className={styles.actions}>
              <Link
                className={clsx(
                  "button button--primary button--lg",
                  styles.primary,
                )}
                to="/docs/user-guide/"
              >
                <Translate id="homepage.button.getStarted">
                  Get Started
                </Translate>
              </Link>
              <GitHubStars />
            </div>

            <div className={styles.facts}>
              <span>
                <Translate id="homepage.hero.fact.deploy">
                  Docker · Kubernetes · Nomad
                </Translate>
              </span>
              <span className={styles.factDot} aria-hidden="true">
                ·
              </span>
              <span>
                <Translate id="homepage.hero.fact.unlimited">
                  Unlimited users, apps &amp; installs
                </Translate>
              </span>
            </div>
          </div>

          <div className={styles.demo}>
            <div className={styles.steps}>
              {STEPS.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  className={clsx(
                    styles.step,
                    index === active && styles.stepActive,
                  )}
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                >
                  <span className={styles.stepNumber}>0{index + 1}</span>
                  <span className={styles.stepLabel}>
                    <Translate id={item.id}>{item.label}</Translate>
                  </span>
                </button>
              ))}
            </div>

            <div className={styles.window}>
              <div className={styles.windowBar}>
                <span className={styles.dots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.windowTitle}>{step.commandTitle}</span>
              </div>
              <pre className={styles.code} key={`cmd-${active}`}>
                <Lines
                  lines={step.command}
                  prefix={<span className={styles.prompt}>› </span>}
                />
              </pre>
            </div>

            <div className={styles.window}>
              <div className={styles.windowBar}>
                <span className={styles.dots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={styles.windowTitle}>{step.outputTitle}</span>
              </div>
              <pre
                className={clsx(styles.code, styles.log)}
                key={`out-${active}`}
              >
                <Lines
                  lines={step.output}
                  prefix={<span className={styles.status}>✓ </span>}
                />
              </pre>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
