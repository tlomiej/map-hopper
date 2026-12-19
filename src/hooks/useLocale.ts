import { useEffect, useState } from "react";

import { activeLocale, type Locale } from "../i18n";

/**
 * The active locale, re-rendering the component whenever the host page
 * changes `<html lang>`. GeoLibre sets that attribute after its i18n
 * initializes, which can race this plugin's mount (typically on mobile,
 * where the plugin bundle evaluates before the host's locale settles);
 * `t` resolves live, and this hook makes sure already-rendered DOM
 * re-renders once the real host language lands.
 */
export const useLocale = (): Locale => {
  const [locale, setLocale] = useState<Locale>(activeLocale);

  useEffect(() => {
    setLocale(activeLocale());

    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => setLocale(activeLocale()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    return () => observer.disconnect();
  }, []);

  return locale;
};
