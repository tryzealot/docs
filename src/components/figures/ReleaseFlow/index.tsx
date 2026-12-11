import { useCallback, useRef } from "react";
import Translate, { translate } from "@docusaurus/Translate";

import { useNarrow } from "../useNarrow";
import { useTimeline } from "../useTimeline";
import styles from "./styles.module.css";

const DURATION = 9800;

// One line from CI to the App, one line from the App to the channel container.
// The three builds live inside that container; the feedback leg closes the loop.
const WIDE_PATHS = [
  "M204 180 C230 180, 235 180, 260 180",
  "M500 200 C550 200, 580 200, 610 200",
  "M760 330 L760 430",
  "M114 430 L114 238",
];

// The narrow figure stacks the same four stops vertically and runs the feedback
// leg up the left edge, so the diagram stays readable on a phone.
const NARROW_PATHS = [
  "M180 104 L180 140",
  "M180 350 L180 386",
  "M180 586 L180 622",
  "M16 660 C0 660, 0 58, 16 58",
];

const WINDOWS = [
  [900, 2100],
  [2600, 4000],
  [6200, 7600],
  [7600, 8800],
] as const;

const CHECKS = [
  [4400, 4800],
  [4700, 5100],
  [5000, 5400],
] as const;

const CHANNELS = [
  { id: "homepage.flow.channel.0", en: "Android · Beta", y: 150 },
  { id: "homepage.flow.channel.1", en: "iOS · Internal", y: 212 },
  { id: "homepage.flow.channel.2", en: "macOS · Stable", y: 274 },
];

const NARROW_ROWS = [446, 496, 546];

const CAPTIONS = [
  {
    id: "homepage.flow.caption.0",
    message: "One App holds every scheme, channel and release.",
  },
  {
    id: "homepage.flow.caption.1",
    message: "One upload reaches the channel container with its own key.",
  },
  {
    id: "homepage.flow.caption.2",
    message: "Testers get the build uploaded to their channel.",
  },
  {
    id: "homepage.flow.caption.3",
    message:
      "Feedback goes to the developer, then back into CI for the next build.",
  },
];

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (p: number) => 1 - Math.pow(1 - p, 3);

/**
 * One App, a container of channels, and a feedback loop. A pure function of
 * time: the server-rendered markup is the finished picture. Wide screens get
 * the horizontal flow; narrow screens get a stacked version of the same
 * animation instead of a static card list.
 */
export default function ReleaseFlow() {
  const host = useRef<HTMLDivElement>(null);
  const cards = useRef<(SVGGElement | null)[]>([]);
  const tracks = useRef<(SVGPathElement | null)[]>([]);
  const pulses = useRef<(SVGPathElement | null)[]>([]);
  const checks = useRef<(SVGPathElement | null)[]>([]);
  const captions = useRef<(HTMLSpanElement | null)[]>([]);
  const narrow = useNarrow(host);

  const render = useCallback((t: number) => {
    const cardsIn = out(seg(t, 0, 800));
    cards.current.forEach((node) => {
      if (!node) return;
      node.setAttribute("opacity", cardsIn.toFixed(3));
      node.setAttribute(
        "transform",
        `translate(0 ${((1 - cardsIn) * 14).toFixed(2)})`,
      );
    });

    WINDOWS.forEach(([start, end], i) => {
      const p = seg(t, start, end);
      const fade = Math.min(
        seg(t, start, start + 220),
        1 - seg(t, end - 220, end),
      );
      tracks.current[i]?.setAttribute("stroke-dashoffset", String(1 - p));
      const pulse = pulses.current[i];
      if (pulse) {
        pulse.setAttribute("stroke-dashoffset", String(-0.9 * p));
        pulse.setAttribute("opacity", p > 0 && p < 1 ? fade.toFixed(3) : "0");
      }
    });

    CHECKS.forEach(([start, end], i) => {
      checks.current[i]?.setAttribute(
        "opacity",
        out(seg(t, start, end)).toFixed(3),
      );
    });

    const active = t < 2600 ? 0 : t < 4600 ? 1 : t < 6600 ? 2 : 3;
    captions.current.forEach((node, i) => {
      if (!node) return;
      node.style.opacity = i === active ? "1" : "0";
      node.setAttribute("aria-hidden", String(i !== active));
    });
  }, []);

  const { playing, toggle } = useTimeline({ duration: DURATION, render }, host);

  const paths = narrow ? NARROW_PATHS : WIDE_PATHS;

  return (
    <figure className={styles.figure} ref={host}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>
            <Translate id="homepage.flow.kicker">How it works</Translate>
          </div>
          <h2 className={styles.title}>
            <Translate id="homepage.flow.title">
              One App. Many channels. One closed loop.
            </Translate>
          </h2>
        </div>
        <button
          type="button"
          className={styles.control}
          aria-pressed={!playing}
          aria-label={
            playing
              ? translate({
                  id: "homepage.flow.pause",
                  message: "Pause the animation",
                })
              : translate({
                  id: "homepage.flow.play",
                  message: "Play the animation",
                })
          }
          onClick={toggle}
        >
          <span aria-hidden="true">{playing ? "❙❙" : "▶"}</span>
        </button>
      </div>

      <div className={styles.stage}>
        <svg
          viewBox={narrow ? "0 0 360 720" : "0 0 1000 510"}
          role="img"
          className={styles.svg}
          aria-label={translate({
            id: "homepage.flow.aria",
            message:
              "Builds move from CI into one App, then into a container of channels for testers. Feedback travels from testers to the developer and back to CI.",
          })}
        >
          {paths.map((d, i) => (
            <g key={d}>
              <path
                ref={(node) => {
                  tracks.current[i] = node;
                }}
                className={styles.track}
                d={d}
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="0"
              />
              <path
                ref={(node) => {
                  pulses.current[i] = node;
                }}
                className={styles.pulse}
                d={d}
                pathLength="1"
                strokeDasharray="0.1 0.9"
                strokeDashoffset="0"
                opacity="0"
              />
            </g>
          ))}

          {narrow ? (
            <>
              <g
                ref={(node) => {
                  cards.current[0] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="16"
                  y="12"
                  width="328"
                  height="92"
                  rx="12"
                />
                <text className={styles.cardKicker} x="32" y="40">
                  <Translate id="homepage.flow.ci.kicker">CI / BUILD</Translate>
                </text>
                <text className={styles.cardTitle} x="32" y="66">
                  <Translate id="homepage.flow.ci.title">
                    Your pipeline
                  </Translate>
                </text>
                <text className={styles.cardMono} x="32" y="88">
                  <Translate id="homepage.flow.artifact">
                    release build
                  </Translate>
                </text>
              </g>

              <g
                ref={(node) => {
                  cards.current[1] = node;
                }}
              >
                <rect
                  className={styles.cardMain}
                  x="16"
                  y="140"
                  width="328"
                  height="210"
                  rx="14"
                />
                <text className={styles.cardKickerMain} x="32" y="168">
                  <Translate id="homepage.flow.app.kicker">ZEALOT · APP</Translate>
                </text>
                <text className={styles.cardTitleMain} x="32" y="198">
                  <Translate id="homepage.flow.app.title">One App</Translate>
                </text>
                <rect
                  className={styles.chip}
                  x="32"
                  y="214"
                  width="296"
                  height="40"
                  rx="8"
                />
                <text className={styles.chipText} x="44" y="239">
                  <Translate id="homepage.flow.app.chip">
                    schemes · channels · releases
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="32" y="284">
                  <Translate id="homepage.flow.app.meta">
                    channel key · retained builds
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="32" y="310">
                  <Translate id="homepage.flow.app.install">
                    install link · QR code
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="32" y="336">
                  <Translate id="homepage.flow.app.hooks">
                    webhook · debug files
                  </Translate>
                </text>
              </g>

              <g
                ref={(node) => {
                  cards.current[2] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="16"
                  y="386"
                  width="328"
                  height="200"
                  rx="14"
                />
                <text className={styles.cardKicker} x="32" y="414">
                  <Translate id="homepage.flow.builds.kicker">CHANNELS</Translate>
                </text>
                {CHANNELS.map((channel, index) => {
                  const y = NARROW_ROWS[index];
                  return (
                    <g key={channel.id}>
                      <rect
                        className={styles.inner}
                        x="32"
                        y={y - 26}
                        width="296"
                        height="48"
                        rx="8"
                      />
                      <text className={styles.cardTitle} x="46" y={y + 2}>
                        <Translate id={channel.id}>{channel.en}</Translate>
                      </text>
                      <path
                        ref={(node) => {
                          checks.current[index] = node;
                        }}
                        className={styles.check}
                        d={`M300 ${y - 2} l3 3 l7 -8`}
                        opacity="1"
                      />
                    </g>
                  );
                })}
              </g>

              <g
                ref={(node) => {
                  cards.current[3] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="16"
                  y="622"
                  width="328"
                  height="76"
                  rx="10"
                />
                <text className={styles.cardKicker} x="32" y="650">
                  <Translate id="homepage.flow.dev.kicker">DEVELOPER</Translate>
                </text>
                <text className={styles.cardMono} x="32" y="676">
                  <Translate id="homepage.flow.dev.body">
                    reads feedback · changes code
                  </Translate>
                </text>
              </g>
            </>
          ) : (
            <>
              <g
                ref={(node) => {
                  cards.current[0] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="24"
                  y="122"
                  width="180"
                  height="116"
                  rx="12"
                />
                <text className={styles.cardKicker} x="42" y="154">
                  <Translate id="homepage.flow.ci.kicker">CI / BUILD</Translate>
                </text>
                <text className={styles.cardTitle} x="42" y="184">
                  <Translate id="homepage.flow.ci.title">
                    Your pipeline
                  </Translate>
                </text>
                <text className={styles.cardMono} x="42" y="216">
                  <Translate id="homepage.flow.artifact">
                    release build
                  </Translate>
                </text>
              </g>

              <g
                ref={(node) => {
                  cards.current[1] = node;
                }}
              >
                <rect
                  className={styles.cardMain}
                  x="260"
                  y="70"
                  width="240"
                  height="268"
                  rx="14"
                />
                <text className={styles.cardKickerMain} x="282" y="104">
                  <Translate id="homepage.flow.app.kicker">ZEALOT · APP</Translate>
                </text>
                <text className={styles.cardTitleMain} x="282" y="138">
                  <Translate id="homepage.flow.app.title">One App</Translate>
                </text>
                <rect
                  className={styles.chip}
                  x="282"
                  y="156"
                  width="196"
                  height="44"
                  rx="8"
                />
                <text className={styles.chipText} x="294" y="184">
                  <Translate id="homepage.flow.app.chip">
                    schemes · channels · releases
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="282" y="244">
                  <Translate id="homepage.flow.app.meta">
                    channel key · retained builds
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="282" y="270">
                  <Translate id="homepage.flow.app.install">
                    install link · QR code
                  </Translate>
                </text>
                <text className={styles.cardMonoMain} x="282" y="296">
                  <Translate id="homepage.flow.app.hooks">
                    webhook · debug files
                  </Translate>
                </text>
              </g>

              <g
                ref={(node) => {
                  cards.current[2] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="610"
                  y="70"
                  width="300"
                  height="260"
                  rx="14"
                />
                <text className={styles.cardKicker} x="628" y="104">
                  <Translate id="homepage.flow.builds.kicker">CHANNELS</Translate>
                </text>
                {CHANNELS.map((channel, index) => (
                  <g key={channel.id}>
                    <rect
                      className={styles.inner}
                      x="628"
                      y={channel.y - 26}
                      width="264"
                      height="52"
                      rx="8"
                    />
                    <text className={styles.cardTitle} x="642" y={channel.y + 2}>
                      <Translate id={channel.id}>{channel.en}</Translate>
                    </text>
                    <path
                      ref={(node) => {
                        checks.current[index] = node;
                      }}
                      className={styles.check}
                      d={`M860 ${channel.y - 2} l3 3 l7 -8`}
                      opacity="1"
                    />
                  </g>
                ))}
              </g>

              <g
                ref={(node) => {
                  cards.current[3] = node;
                }}
              >
                <rect
                  className={styles.card}
                  x="24"
                  y="430"
                  width="892"
                  height="64"
                  rx="10"
                />
                <text className={styles.cardKicker} x="42" y="466">
                  <Translate id="homepage.flow.dev.kicker">DEVELOPER</Translate>
                </text>
                <text className={styles.cardMono} x="170" y="466">
                  <Translate id="homepage.flow.dev.body">
                    reads feedback · changes code
                  </Translate>
                </text>
              </g>
            </>
          )}
        </svg>
      </div>

      <figcaption className={styles.caption}>
        {CAPTIONS.map((item, i) => (
          <span
            key={item.id}
            ref={(node) => {
              captions.current[i] = node;
            }}
            style={{ opacity: i === CAPTIONS.length - 1 ? 1 : 0 }}
            aria-hidden={i !== CAPTIONS.length - 1}
          >
            <Translate id={item.id}>{item.message}</Translate>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
