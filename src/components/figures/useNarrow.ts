import { useEffect, useState, type RefObject } from "react";

/**
 * True when the host element is narrower than the breakpoint. The figures draw
 * two coordinate sets (wide and narrow) and pick one from this flag, the same
 * way the Shopify reference implementation switches on `ctx.narrow`.
 *
 * Starts false so server-rendered markup matches the first client render; the
 * ResizeObserver flips it after mount when the viewport is actually narrow.
 */
export function useNarrow(
  host: RefObject<HTMLElement | null>,
  breakpoint = 640,
): boolean {
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;

    const measure = () => {
      const width = node.getBoundingClientRect().width;
      if (width > 0) setNarrow(width < breakpoint);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [host, breakpoint]);

  return narrow;
}
