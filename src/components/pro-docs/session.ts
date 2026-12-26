import type { ProDocsLocale } from "@site/src/types";

export const PRO_DOCS_SESSION_STORAGE_KEY = "zealot_pro_docs_session";
const PRO_DOCS_LAST_SLUG_STORAGE_KEY = "zealot_pro_docs_last_slug";

export interface ProDocsSession {
  token: string;
  expiresAt: string;
  email: string;
}

export function normalizeProDocsLocale(locale: string): ProDocsLocale {
  if (locale === "zh-Hans" || locale === "ja") {
    return locale;
  }
  return "en";
}

export function readProDocsSession(): ProDocsSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(PRO_DOCS_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<ProDocsSession>;
    if (
      typeof parsed.token !== "string" ||
      !parsed.token.startsWith("ZPD1.") ||
      typeof parsed.expiresAt !== "string" ||
      typeof parsed.email !== "string" ||
      !parsed.email
    ) {
      clearProDocsSession();
      return null;
    }

    const expiresAtMs = Date.parse(parsed.expiresAt);
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now()) {
      clearProDocsSession();
      return null;
    }

    return {
      token: parsed.token,
      expiresAt: parsed.expiresAt,
      email: parsed.email,
    };
  } catch {
    clearProDocsSession();
    return null;
  }
}

export function writeProDocsSession(session: ProDocsSession): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      PRO_DOCS_SESSION_STORAGE_KEY,
      JSON.stringify(session),
    );
  } catch {
    // Ignore storage quota or private-mode errors; in-memory state still works.
  }
}

export function clearProDocsSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(PRO_DOCS_SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(PRO_DOCS_LAST_SLUG_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function readLastProDocSlug(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const slug = window.sessionStorage.getItem(PRO_DOCS_LAST_SLUG_STORAGE_KEY);
    return slug && slug.trim() ? slug.trim() : null;
  } catch {
    return null;
  }
}

export function writeLastProDocSlug(slug: string): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(PRO_DOCS_LAST_SLUG_STORAGE_KEY, slug);
  } catch {
    // Ignore storage errors.
  }
}
