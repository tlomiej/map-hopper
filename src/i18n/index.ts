/**
 * UI translations. English (`./en`) is the default and the source of truth for
 * the {@link Messages} shape; Polish lives in `./pl`. This barrel picks the
 * active locale from the host page / browser language and exposes `t`.
 *
 * To add a locale: create `./xx.ts` typed as `Messages`, add it to `MESSAGES`,
 * and extend {@link Locale}.
 */

import { en, type Messages } from "./en";
import { pl } from "./pl";

export type { Messages };
export type Locale = "en" | "pl";

export const MESSAGES: Record<Locale, Messages> = { en, pl };

/**
 * Pick the UI locale from language tags in priority order (e.g. the host
 * page's `<html lang>`, then `navigator.languages`). The first tag we support
 * wins; anything else falls back to English.
 */
export const detectLocale = (languages: readonly (string | null | undefined)[]): Locale => {
  for (const tag of languages) {
    const base = tag?.trim().toLowerCase().split(/[-_]/)[0];
    if (base === "pl" || base === "en") return base;
  }
  return "en";
};

const environmentLanguages = (): string[] => {
  const tags: string[] = [];
  if (typeof document !== "undefined") tags.push(document.documentElement.lang);
  if (typeof navigator !== "undefined") {
    tags.push(...(navigator.languages ?? []), navigator.language);
  }
  return tags;
};

/**
 * Active locale, re-read from the environment on every call. GeoLibre sets
 * `<html lang>` only after its i18n initializes, which can happen after this
 * plugin's module evaluates — so the locale must never be snapshotted at
 * import time (a phone whose system language is Polish would otherwise stick
 * with Polish even when the host UI is English).
 */
export const activeLocale = (): Locale => detectLocale(environmentLanguages());

/**
 * Messages for the active locale, resolved live on every property access so
 * the plugin follows the host page's language even when it settles or changes
 * after this module loaded. Components re-render through {@link useLocale}
 * when `<html lang>` changes.
 */
export const t: Messages = new Proxy({} as Messages, {
  get: (_target, key) =>
    (MESSAGES[activeLocale()] as Record<string | symbol, unknown>)[key],
});
