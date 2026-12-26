import type { ReactElement, ReactNode } from "react";
import { Children, isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "@docusaurus/Link";
import CodeBlock from "@theme/CodeBlock";
import Heading from "@theme/Heading";

export interface ProDocTocItem {
  readonly id: string;
  readonly value: string;
  readonly level: number;
}

function sanitizeHref(raw: string | undefined): string | null {
  if (!raw) {
    return null;
  }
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

function createSlugger() {
  const counts = new Map<string, number>();
  return (rawText: string): string => {
    const base = slugifyHeading(rawText) || "section";
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return "";
}

/**
 * Extracts h2/h3 headings outside fenced code blocks into Docusaurus's TOCItem
 * shape, using the same slugifier as MarkdownRenderer so anchor links match.
 */
export function extractToc(markdown: string): ProDocTocItem[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const slugify = createSlugger();
  const items: ProDocTocItem[] = [];
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!match) {
      continue;
    }
    const level = match[1].length;
    const plainValue = match[2].replace(/[`*_~]/g, "").trim();
    const id = slugify(plainValue);
    if (level === 2 || level === 3) {
      items.push({ id, value: plainValue, level });
    }
  }

  return items;
}

function extractCodeBlockProps(
  children: ReactNode,
): { language?: string; code: string } | null {
  const childArray = Children.toArray(children);
  if (childArray.length !== 1) {
    return null;
  }
  const onlyChild = childArray[0];
  if (!isValidElement<{ className?: string; children?: ReactNode }>(onlyChild)) {
    return null;
  }
  const element = onlyChild as ReactElement<{
    className?: string;
    children?: ReactNode;
  }>;
  const className = element.props.className ?? "";
  const langMatch = className.match(/language-([\w.+-]+)/);
  const rawCode = extractNodeText(element.props.children).replace(/\n$/, "");
  return {
    language: langMatch?.[1],
    code: rawCode,
  };
}

export default function MarkdownRenderer({
  content,
}: {
  content: string;
}): ReactNode {
  const slugify = createSlugger();

  const renderHeading =
    (as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") =>
    ({ children }: { children?: ReactNode }) => {
      const id = slugify(extractNodeText(children));
      return (
        <Heading as={as} id={id}>
          {children}
        </Heading>
      );
    };

  const components: Components = {
    h1: renderHeading("h1"),
    h2: renderHeading("h2"),
    h3: renderHeading("h3"),
    h4: renderHeading("h4"),
    h5: renderHeading("h5"),
    h6: renderHeading("h6"),
    pre({ children }) {
      const block = extractCodeBlockProps(children);
      if (block) {
        return <CodeBlock language={block.language}>{block.code}</CodeBlock>;
      }
      return <pre>{children}</pre>;
    },
    a({ href, children }) {
      const safeHref = sanitizeHref(href);
      if (!safeHref) {
        return <>{children}</>;
      }
      if (isExternalHref(safeHref)) {
        return (
          <a href={safeHref} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      if (safeHref.startsWith("/")) {
        return <Link to={safeHref}>{children}</Link>;
      }
      return <a href={safeHref}>{children}</a>;
    },
    img({ src, alt }) {
      const safeSrc = sanitizeHref(src);
      if (!safeSrc || safeSrc.startsWith("mailto:") || safeSrc.startsWith("#")) {
        return null;
      }
      return <img src={safeSrc} alt={alt ?? ""} loading="lazy" />;
    },
  };

  return (
    <div className="theme-doc-markdown markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
