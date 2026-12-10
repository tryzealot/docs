import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * A small version of the driver described in `nexus/docs/research/shopify-rust-figures`.
 *
 * A figure is a pure function of time: `render(t)` gets the author's time in
 * milliseconds and must draw the same picture no matter what was drawn before.
 * The markup shipped from the server is the finished picture; the driver only
 * moves it back to time zero once the figure is actually on screen.
 */
export type TimelineOptions = {
  /** Length of the story in the author's time units. */
  duration: number;
  /** How long to rest on the finished picture, in real ms. */
  hold?: number;
  /** The author's clock runs this much faster than wall time. */
  speed?: number;
  render: (authorTime: number) => void;
};

export function useTimeline(
  { duration, hold = 2600, speed = 1.4, render }: TimelineOptions,
  host: RefObject<HTMLElement | null>,
) {
  const [playing, setPlaying] = useState(false);

  const options = useRef({ duration, hold, speed, render });
  options.current = { duration, hold, speed, render };

  // A ref, not state: changing state here would re-run the observer effect and
  // its cleanup would cancel the animation that play() had just started.
  const userPaused = useRef(false);
  const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const FADE = 420;

  const playLength = duration / speed;
  const total = playLength + hold;
  const clock = useRef({ t: playLength, last: 0, raf: 0 });
  const started = useRef(false);

  const frame = (timestamp: number) => {
    const c = clock.current;
    const o = options.current;
    if (c.last) c.t += Math.min(timestamp - c.last, 100);
    c.last = timestamp;
    if (c.t >= total) c.t = 0;
    // Fade the finished picture out before rewinding. Without this the loop
    // boundary jumps straight from "everything drawn" to "nothing drawn",
    // which reads as a flash.
    const out = c.t > total - FADE ? clamp((total - c.t) / FADE) : 1;
    host.current?.style.setProperty("--flow-out", out.toFixed(3));
    o.render(Math.min(c.t, playLength) * o.speed);
    c.raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    cancelAnimationFrame(clock.current.raf);
    clock.current.raf = 0;
    host.current?.style.setProperty("--flow-out", "1");
    setPlaying(false);
  };

  const play = () => {
    if (clock.current.raf) return;
    if (!started.current || clock.current.t >= total) clock.current.t = 0;
    started.current = true;
    clock.current.last = 0;
    setPlaying(true);
    clock.current.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            if (!userPaused.current) play();
          } else if (!entry.isIntersecting) {
            stop();
          }
        }
      },
      { threshold: [0, 0.3, 0.6] },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(clock.current.raf);
    };
  }, []);

  return {
    playing,
    toggle: () => {
      if (playing) {
        userPaused.current = true;
        stop();
      } else {
        userPaused.current = false;
        play();
      }
    },
  };
}
