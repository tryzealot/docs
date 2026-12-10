import { useCallback, useRef } from "react";
import Translate, { translate } from "@docusaurus/Translate";

import { useNarrow } from "../useNarrow";
import { useTimeline } from "../useTimeline";
import styles from "./styles.module.css";

const DURATION = 10300;

const IX0 = 162;
const IX1 = 988;
const BASE = 126;
const TOP = 56;
const CX = (IX0 + IX1) / 2;
const MY = 150;

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

const random = rng(7);
const APPS = Array.from({ length: 11 }, (_, i) => ({
  x: IX0 + (0.08 + (i % 6) * 0.166 + (random() - 0.5) * 0.03) * (IX1 - IX0),
  y: BASE - (0.18 + Math.floor(i / 6) * 0.34 + random() * 0.28) * (BASE - TOP),
}));

const CHANNELS = [
  { en: "Beta", y: 212 },
  { en: "Internal", y: 212 },
  { en: "Stable", y: 212 },
];

const PLATFORMS = ["Android", "iOS", "macOS", "Windows", "Linux", "HarmonyOS"];

const U = (u: number) => IX0 + u * (IX1 - IX0);
const V = (v: number) => BASE - v * (BASE - TOP);
const curve = (c: number[]) =>
  `M${c[0].toFixed(1)} ${c[1].toFixed(1)}C${c[2].toFixed(1)} ${c[3].toFixed(1)} ${c[4].toFixed(1)} ${c[5].toFixed(1)} ${c[6].toFixed(1)} ${c[7].toFixed(1)}`;

const APP_WIRES = APPS.map((app) => {
  const y0 = app.y + 5;
  const dd = MY - y0;
  return curve([app.x, y0, app.x, y0 + 0.6 * dd, CX, MY - 0.5 * dd, CX, MY]);
});

const CHANNEL_X = [U(0.24), U(0.5), U(0.76)];
const BRANCHES = CHANNEL_X.map((x, i) =>
  curve([CX, MY, CX, MY + 24, x, MY + 24, x, CHANNELS[i].y - 20]),
);

const LEGS = PLATFORMS.map((_, i) => {
  const x1 = U(0.08 + i * 0.168);
  const from = CHANNEL_X[i % 3];
  return `M${from.toFixed(1)} ${CHANNELS[i % 3].y + 20}C${from.toFixed(1)} 258 ${x1.toFixed(1)} 262 ${x1.toFixed(1)} 290`;
});

// Narrow layout: the same story stacked vertically inside a 360-wide viewBox.
const NARROW_HUB = { x: 180, y: 370 };
const NARROW_APPS = Array.from({ length: 11 }, (_, i) => ({
  x: 44 + (i % 4) * 76 + ((i * 13) % 16),
  y: 262 + Math.floor(i / 4) * 30,
}));
const NARROW_CHANNEL_X = [80, 180, 280];
const NARROW_PLATFORM_POS = [
  [100, 560],
  [260, 560],
  [100, 630],
  [260, 630],
  [100, 700],
  [260, 700],
];

const NARROW_WIRES = NARROW_APPS.map((app) =>
  `M${app.x} ${app.y}C${app.x} ${app.y + 24} ${NARROW_HUB.x} ${NARROW_HUB.y - 24} ${NARROW_HUB.x} ${NARROW_HUB.y}`,
);
const NARROW_BRANCHES = NARROW_CHANNEL_X.map((x) =>
  `M${NARROW_HUB.x} ${NARROW_HUB.y}C${NARROW_HUB.x} ${NARROW_HUB.y + 22} ${x} ${NARROW_HUB.y + 26} ${x} 410`,
);
const NARROW_LEGS = NARROW_PLATFORM_POS.map(([px, py], i) => {
  const from = NARROW_CHANNEL_X[i % 3];
  return `M${from} 450C${from} 500 ${px} ${py - 40} ${px} ${py - 20}`;
});

const CAPTIONS = [
  {
    id: "homepage.coverage.caption.0",
    message: "Simple distribution starts with one app and one channel.",
  },
  {
    id: "homepage.coverage.caption.1",
    message: "Zealot runs many apps on one shared instance.",
  },
  {
    id: "homepage.coverage.caption.2",
    message: "Each app's channels fan out to the platforms testers use.",
  },
  {
    id: "homepage.coverage.caption.3",
    message: "Every install reaches the right build for its platform.",
  },
];

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (p: number) => 1 - Math.pow(1 - p, 3);

/**
 * A small-panel / distributed-panel figure in the same grammar as Shopify's
 * "A different shape of rewrite": scattered app dots, wires into one routing
 * point, then split into channels and out to platforms. Wide and narrow share
 * the timeline and swap coordinate sets, so the animation also runs on phones.
 */
export default function CoverageGraph() {
  const host = useRef<HTMLDivElement>(null);
  const miniRows = useRef<(SVGGElement | null)[]>([]);
  const miniLinks = useRef<(SVGPathElement | null)[]>([]);
  const miniRunner = useRef<SVGCircleElement>(null);
  const appDots = useRef<(SVGCircleElement | null)[]>([]);
  const wires = useRef<(SVGPathElement | null)[]>([]);
  const branches = useRef<(SVGPathElement | null)[]>([]);
  const legs = useRef<(SVGPathElement | null)[]>([]);
  const flowDots = useRef<(SVGCircleElement | null)[]>([]);
  const captions = useRef<(HTMLSpanElement | null)[]>([]);
  const narrow = useNarrow(host);

  const render = useCallback((t: number) => {
    miniRows.current.forEach((node, i) => {
      if (!node) return;
      node.setAttribute(
        "opacity",
        out(seg(t, 300 + i * 200, 500 + i * 200)).toFixed(3),
      );
    });
    miniLinks.current.forEach((node, i) =>
      node?.setAttribute(
        "stroke-dashoffset",
        String(1 - seg(t, 800 + i * 180, 1050 + i * 180)),
      ),
    );
    const runnerP = seg(t, 950, 1450);
    if (miniRunner.current) {
      const wire = miniLinks.current[0];
      const len = wire ? wire.getTotalLength() : 1;
      const point = wire
        ? wire.getPointAtLength(runnerP * len)
        : { x: 0, y: 0 };
      miniRunner.current.setAttribute("cx", String(point.x));
      miniRunner.current.setAttribute("cy", String(point.y));
      miniRunner.current.setAttribute(
        "opacity",
        runnerP > 0 && runnerP < 1 ? "1" : "0",
      );
    }

    const world = out(seg(t, 2250, 2600));
    appDots.current.forEach((node, i) =>
      node?.setAttribute(
        "opacity",
        out(seg(t, 2600 + i * 90, 2800 + i * 90)).toFixed(3),
      ),
    );
    wires.current.forEach((node, i) =>
      node?.setAttribute(
        "stroke-dashoffset",
        String(1 - seg(t, 3600 + i * 70, 3900 + i * 70)),
      ),
    );

    branches.current.forEach((node, i) =>
      node?.setAttribute(
        "stroke-dashoffset",
        String(1 - seg(t, 5650 + i * 200, 5900 + i * 200)),
      ),
    );
    legs.current.forEach((node, i) =>
      node?.setAttribute(
        "stroke-dashoffset",
        String(1 - seg(t, 6400 + i * 160, 6700 + i * 160)),
      ),
    );

    const allPaths = [...wires.current, ...branches.current, ...legs.current];
    flowDots.current.forEach((dot, i) => {
      const path = allPaths[i];
      if (!dot || !path) return;
      const start = 3900 + (i % 11) * 180;
      const p = seg(t, start, start + 900);
      const len = path.getTotalLength();
      const point = path.getPointAtLength(p * len);
      dot.setAttribute("cx", point.x.toFixed(1));
      dot.setAttribute("cy", point.y.toFixed(1));
      dot.setAttribute("opacity", p > 0 && p < 1 ? "1" : "0");
    });

    const active = t < 2500 ? 0 : t < 5300 ? 1 : t < 8300 ? 2 : 3;
    captions.current.forEach((node, i) => {
      if (!node) return;
      node.style.opacity = i === active ? "1" : "0";
      node.setAttribute("aria-hidden", String(i !== active));
    });
    host.current?.style.setProperty("--world-out", world.toFixed(3));
  }, []);

  const { playing, toggle } = useTimeline({ duration: DURATION, render }, host);

  const apps = narrow ? NARROW_APPS : APPS;
  const appWires = narrow ? NARROW_WIRES : APP_WIRES;
  const channelX = narrow ? NARROW_CHANNEL_X : CHANNEL_X;
  const branchesPaths = narrow ? NARROW_BRANCHES : BRANCHES;
  const legsPaths = narrow ? NARROW_LEGS : LEGS;
  const hub = narrow ? NARROW_HUB : { x: CX, y: MY };

  return (
    <figure className={styles.figure} ref={host}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>
            <Translate id="homepage.coverage.kicker">
              Scenario coverage
            </Translate>
          </div>
          <h2 className={styles.title}>
            <Translate id="homepage.coverage.title">
              Many apps, many channels, every platform.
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
                  id: "homepage.coverage.pause",
                  message: "Pause the animation",
                })
              : translate({
                  id: "homepage.coverage.play",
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
          viewBox={narrow ? "0 0 360 800" : "0 0 1000 360"}
          role="img"
          className={styles.svg}
          aria-label={translate({
            id: "homepage.coverage.aria",
            message:
              "Many apps run on one Zealot instance. Their requests flow into channels and out to Android, iOS, macOS, Windows, Linux and HarmonyOS testers.",
          })}
        >
          <text className={styles.head} x={narrow ? 16 : 0} y={narrow ? 30 : 22}>
            <Translate id="homepage.coverage.intro">
              Simple distribution
            </Translate>
          </text>
          <text className={styles.sub} x={narrow ? 16 : 0} y={narrow ? 48 : 42}>
            <Translate id="homepage.coverage.introSub">
              one app · one channel
            </Translate>
          </text>
          <rect
            className={styles.mini}
            x={narrow ? 16 : 0.5}
            y={narrow ? 58 : 54.5}
            width={narrow ? 328 : 131}
            height={narrow ? 104 : 110}
            rx="8"
          />
          {[
            "homepage.coverage.row.0",
            "homepage.coverage.row.1",
            "homepage.coverage.row.2",
          ].map((id, i) => (
            <g
              key={id}
              ref={(node) => {
                miniRows.current[i] = node;
              }}
              opacity="1"
            >
              <text
                className={styles.row}
                x={narrow ? 32 : 12}
                y={narrow ? 86 + i * 30 : 77 + i * 28}
              >
                <Translate id={id}>
                  {["One app", "One channel", "One platform"][i]}
                </Translate>
              </text>
            </g>
          ))}
          {[0, 1].map((i) => (
            <path
              key={i}
              ref={(node) => {
                miniLinks.current[i] = node;
              }}
              className={styles.miniLink}
              d={
                narrow
                  ? `M40 ${94 + i * 30}v14`
                  : `M20 ${87 + i * 28}v14`
              }
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset="0"
            />
          ))}
          <circle
            ref={miniRunner}
            className={styles.runner}
            r="3"
            cx={narrow ? 40 : 20}
            cy={narrow ? 94 : 87}
            opacity="0"
          />

          <g style={{ opacity: "var(--world-out, 1)" }}>
            <rect
              className={styles.panel}
              x={narrow ? 16 : 150.5}
              y={narrow ? 178 : 0.5}
              width={narrow ? 328 : 849}
              height={narrow ? 606 : 359}
              rx="10"
            />
            <text className={styles.head} x={narrow ? 32 : 162} y={narrow ? 206 : 24}>
              <Translate id="homepage.coverage.panelTitle">
                Zealot — scenario coverage
              </Translate>
            </text>
            <text className={styles.tag} x={narrow ? 32 : 162} y={narrow ? 228 : 45}>
              <Translate id="homepage.coverage.tag.apps">Many apps</Translate>
            </text>
            <text
              className={styles.tag}
              x={narrow ? 130 : 270}
              y={narrow ? 228 : 45}
            >
              <Translate id="homepage.coverage.tag.channels">
                Many channels
              </Translate>
            </text>

            {!narrow && (
              <>
                <path
                  className={styles.dome}
                  d={`M${IX0} ${BASE}A${(IX1 - IX0) / 2} ${BASE - TOP} 0 0 1 ${IX1} ${BASE}Z`}
                />
                {[0.2, 0.44, 0.58, 0.8].map((u, i) => (
                  <ellipse
                    key={i}
                    className={styles.land}
                    cx={U(u)}
                    cy={V(0.18 + (i % 2) * 0.2)}
                    rx="46"
                    ry="15"
                  />
                ))}
              </>
            )}
            {narrow && (
              <ellipse
                className={styles.dome}
                cx="180"
                cy="292"
                rx="150"
                ry="52"
              />
            )}

            {appWires.map((d, i) => (
              <path
                key={d}
                ref={(node) => {
                  wires.current[i] = node;
                }}
                className={styles.wire}
                d={d}
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="0"
              />
            ))}
            {branchesPaths.map((d, i) => (
              <path
                key={d}
                ref={(node) => {
                  branches.current[i] = node;
                }}
                className={styles.wire}
                d={d}
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="0"
              />
            ))}
            {legsPaths.map((d, i) => (
              <path
                key={i}
                ref={(node) => {
                  legs.current[i] = node;
                }}
                className={styles.wire}
                d={d}
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="0"
              />
            ))}

            {apps.map((app, i) => (
              <circle
                key={i}
                ref={(node) => {
                  appDots.current[i] = node;
                }}
                className={styles.appDot}
                cx={app.x}
                cy={app.y}
                r="3.5"
                opacity="1"
              />
            ))}
            <circle className={styles.hub} cx={hub.x} cy={hub.y} r="5" />

            {CHANNELS.map((channel, i) => (
              <g key={channel.en}>
                <rect
                  className={styles.node}
                  x={channelX[i] - (narrow ? 44 : 42)}
                  y={narrow ? 410 : channel.y - 20}
                  width={narrow ? 88 : 84}
                  height="40"
                  rx="7"
                />
                <text
                  className={styles.nodeText}
                  x={channelX[i]}
                  y={narrow ? 435 : channel.y + 5}
                  textAnchor="middle"
                >
                  <Translate id={`homepage.coverage.node.${i}`}>
                    {channel.en}
                  </Translate>
                </text>
              </g>
            ))}

            {PLATFORMS.map((name, i) => {
              const x = narrow ? NARROW_PLATFORM_POS[i][0] : U(0.08 + i * 0.168);
              const y = narrow ? NARROW_PLATFORM_POS[i][1] : 290;
              return (
                <g key={name}>
                  <rect
                    className={styles.node}
                    x={x - (narrow ? 50 : 48)}
                    y={narrow ? y - 20 : 290}
                    width={narrow ? 100 : 96}
                    height="42"
                    rx="7"
                  />
                  <text
                    className={styles.nodeText}
                    x={x}
                    y={narrow ? y + 6 : 316}
                    textAnchor="middle"
                  >
                    {name}
                  </text>
                </g>
              );
            })}

            {Array.from({ length: 20 }, (_, i) => (
              <circle
                key={i}
                ref={(node) => {
                  flowDots.current[i] = node;
                }}
                className={styles.flowDot}
                r="2.6"
                cx={hub.x}
                cy={hub.y}
                opacity="0"
              />
            ))}
          </g>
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
