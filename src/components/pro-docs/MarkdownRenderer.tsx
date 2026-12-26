import type { ReactNode } from "react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
import { translate } from "@docusaurus/Translate";
import { CheckIcon, CopyIcon } from "@site/src/components/ui/Icons";

function useDocumentColorMode(): "light" | "dark" {
  const [mode, setMode] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const readTheme = (): "light" | "dark" =>
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";

    setMode(readTheme());

    const observer = new MutationObserver(() => {
      setMode(readTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return mode;
}

type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "code"; language: string; code: string }
  | { type: "blockquote"; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("-")) {
    return false;
  }
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(trimmed);
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([\w.+-]*)/);
    if (fenceMatch) {
      const language = fenceMatch[1] || "text";
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        i += 1;
      }
      blocks.push({
        type: "code",
        language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i += 1;
      continue;
    }

    // GFM table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const itemLines = [lines[i].replace(/^\s*[-*+]\s+/, "")];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() &&
          !/^\s*[-*+]\s+/.test(lines[i]) &&
          !/^\s*\d+\.\s+/.test(lines[i]) &&
          !lines[i].trim().startsWith("```") &&
          !/^#{1,6}\s+/.test(lines[i])
        ) {
          itemLines.push(lines[i].trim());
          i += 1;
        }
        items.push(itemLines.join(" "));
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemLines = [lines[i].replace(/^\s*\d+\.\s+/, "")];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() &&
          !/^\s*\d+\.\s+/.test(lines[i]) &&
          !/^\s*[-*+]\s+/.test(lines[i]) &&
          !lines[i].trim().startsWith("```") &&
          !/^#{1,6}\s+/.test(lines[i])
        ) {
          itemLines.push(lines[i].trim());
          i += 1;
        }
        items.push(itemLines.join(" "));
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^#{1,6}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith(">") &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !(
        lines[i].includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      )
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    if (paragraphLines.length === 0) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
}

const INLINE_PATTERN_SOURCE =
  "(`[^`]+`|\\[([^\\]]+)\\]\\(([^)\\s]+)\\)|\\*\\*([^*]+)\\*\\*|__([^_]+)__|~~([^~]+)~~|\\*([^*]+)\\*|_([^_]+)_)";
const MAX_INLINE_DEPTH = 8;

function renderInline(
  text: string,
  keyPrefix: string,
  depth = 0,
): ReactNode[] {
  if (depth >= MAX_INLINE_DEPTH) {
    return [text];
  }

  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let matchIndex = 0;

  // Create a fresh RegExp per call so recursive invocations never reset
  // the outer loop's `lastIndex` and cause an infinite loop.
  const pattern = new RegExp(INLINE_PATTERN_SOURCE, "g");
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${matchIndex}`;
    matchIndex += 1;

    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--ifm-font-color-base)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const safeHref = sanitizeHref(match[3]);
      if (safeHref) {
        const external = isExternalHref(safeHref);
        nodes.push(
          <a
            key={key}
            href={safeHref}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="font-medium text-[var(--ifm-color-primary)] underline-offset-2 hover:underline"
          >
            {renderInline(match[2], key, depth + 1)}
          </a>,
        );
      } else {
        nodes.push(<Fragment key={key}>{match[2]}</Fragment>);
      }
    } else if (match[4] !== undefined || match[5] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold">
          {renderInline(match[4] ?? match[5], key, depth + 1)}
        </strong>,
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <del key={key} className="opacity-75">
          {renderInline(match[6], key, depth + 1)}
        </del>,
      );
    } else if (match[7] !== undefined || match[8] !== undefined) {
      nodes.push(
        <em key={key}>{renderInline(match[7] ?? match[8], key, depth + 1)}</em>,
      );
    }

    lastIndex = match.index + token.length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function CodeBlock({
  code,
  language,
}: {
  code: string;
  language: string;
}): JSX.Element {
  const colorMode = useDocumentColorMode();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const prismTheme =
    colorMode === "dark" ? themes.duotoneDark : themes.github;

  return (
    <div className="group relative my-4 overflow-hidden rounded-lg border border-[var(--zealot-border)]">
      <div className="flex items-center justify-between border-b border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-3 py-1.5 text-xs text-[var(--zealot-text-muted)]">
        <span className="font-mono uppercase tracking-wide">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded border border-transparent px-2 py-0.5 text-xs font-medium text-[var(--zealot-text-muted)] transition-colors hover:border-[var(--zealot-border-strong)] hover:text-[var(--ifm-font-color-base)] cursor-pointer bg-transparent"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-[var(--ifm-color-success)]" />
              {translate({
                id: "proDocs.code.copied",
                message: "Copied",
              })}
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              {translate({
                id: "proDocs.code.copy",
                message: "Copy",
              })}
            </>
          )}
        </button>
      </div>
      <Highlight theme={prismTheme} code={code} language={language}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} m-0 overflow-x-auto p-4 font-mono text-xs leading-relaxed`}
            style={style}
          >
            {tokens.map((line, lineIdx) => (
              <div key={lineIdx} {...getLineProps({ line })}>
                {line.map((token, tokenIdx) => (
                  <span key={tokenIdx} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}

export default function MarkdownRenderer({
  content,
}: {
  content: string;
}): JSX.Element {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-4 text-sm leading-7 text-[var(--ifm-font-color-base)] sm:text-base">
      {blocks.map((block, idx) => {
        const key = `md-block-${idx}`;

        switch (block.type) {
          case "heading": {
            const id = slugifyHeading(block.text);
            const children = renderInline(block.text, key);
            if (block.level === 1) {
              return (
                <h1
                  key={key}
                  id={id}
                  className="mt-2 mb-4 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)] sm:text-3xl"
                >
                  {children}
                </h1>
              );
            }
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={id}
                  className="mt-8 mb-3 border-b border-[var(--zealot-border)] pb-2 text-xl font-bold tracking-tight text-[var(--ifm-font-color-base)]"
                >
                  {children}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3
                  key={key}
                  id={id}
                  className="mt-6 mb-2 text-lg font-semibold text-[var(--ifm-font-color-base)]"
                >
                  {children}
                </h3>
              );
            }
            return (
              <h4
                key={key}
                id={id}
                className="mt-5 mb-2 text-base font-semibold text-[var(--ifm-font-color-base)]"
              >
                {children}
              </h4>
            );
          }

          case "code":
            return (
              <CodeBlock
                key={key}
                code={block.code}
                language={block.language}
              />
            );

          case "blockquote":
            return (
              <blockquote
                key={key}
                className="my-4 rounded-r-lg border-l-4 border-[var(--ifm-color-primary)] bg-[var(--zealot-surface-subtle)] px-4 py-3 text-sm text-[var(--zealot-text-muted)]"
              >
                {block.lines.map((line, lineIdx) => (
                  <p key={`${key}-q-${lineIdx}`} className="m-0">
                    {renderInline(line, `${key}-q-${lineIdx}`)}
                  </p>
                ))}
              </blockquote>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={key}
                className={`my-3 space-y-1.5 pl-6 ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>
                    {renderInline(item, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ListTag>
            );
          }

          case "table":
            return (
              <div
                key={key}
                className="my-4 overflow-x-auto rounded-lg border border-[var(--zealot-border)]"
              >
                <table className="m-0 w-full border-collapse text-left text-sm">
                  <thead className="bg-[var(--zealot-surface-subtle)]">
                    <tr>
                      {block.headers.map((header, cellIdx) => (
                        <th
                          key={`${key}-th-${cellIdx}`}
                          className="border-b border-[var(--zealot-border)] px-3 py-2 font-semibold text-[var(--ifm-font-color-base)]"
                        >
                          {renderInline(header, `${key}-th-${cellIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIdx) => (
                      <tr
                        key={`${key}-tr-${rowIdx}`}
                        className="border-b border-[var(--zealot-border)] last:border-b-0"
                      >
                        {row.map((cell, cellIdx) => (
                          <td
                            key={`${key}-td-${rowIdx}-${cellIdx}`}
                            className="px-3 py-2 align-top text-[var(--ifm-font-color-base)]"
                          >
                            {renderInline(
                              cell,
                              `${key}-td-${rowIdx}-${cellIdx}`,
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "hr":
            return (
              <hr
                key={key}
                className="my-6 border-0 border-t border-[var(--zealot-border)]"
              />
            );

          case "paragraph":
            return (
              <p key={key} className="m-0">
                {renderInline(block.text, key)}
              </p>
            );
        }
      })}
    </div>
  );
}
