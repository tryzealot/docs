import { useEffect, useState } from "react";
import { translate } from "@docusaurus/Translate";

import styles from "./styles.module.css";

/**
 * A small, non-navigating badge. The docs site is statically exported, so the
 * number is fetched in the browser; while it loads (or if GitHub is rate
 * limited) the badge keeps its size and shows a placeholder instead of
 * collapsing the hero.
 */
export default function GitHubStars() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("https://api.github.com/repos/tryzealot/zealot", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (mounted && typeof data?.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      })
      .catch(() => {
        // The badge stays useful as a plain GitHub mark when the API is down.
      });
    return () => {
      mounted = false;
    };
  }, []);

  const label = translate({
    id: "homepage.hero.stars.label",
    message: "GitHub stars",
  });

  return (
    <span
      className={styles.stars}
      role="status"
      aria-label={`${label}: ${stars === null ? "…" : stars.toLocaleString("en-US")}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.09.682-.217.682-.482 0-.237-.009-.866-.014-1.7-2.782.605-3.369-1.34-3.369-1.34-.454-1.157-1.11-1.465-1.11-1.465-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.53 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10Z" />
      </svg>
      <span aria-hidden="true">
        {stars === null ? "···" : stars.toLocaleString("en-US")}
      </span>
    </span>
  );
}
