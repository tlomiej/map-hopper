// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { activeLocale, MESSAGES, t } from "../src/i18n";

const setHostLang = (lang: string): void => {
  document.documentElement.lang = lang;
};

afterEach(() => {
  setHostLang("");
});

describe("live locale", () => {
  it("resolves the locale on every access, not once at module load", () => {
    // A phone whose browser language is Polish, but whose host app later
    // initializes its i18n to English: the host sets <html lang> after the
    // plugin module has already been imported.
    setHostLang("");
    expect(activeLocale()).toBe("en");

    setHostLang("pl");
    expect(activeLocale()).toBe("pl");
    expect(t.apps).toBe(MESSAGES.pl.apps);

    setHostLang("en");
    expect(activeLocale()).toBe("en");
    expect(t.apps).toBe(MESSAGES.en.apps);
  });

  it("prefers the host page lang over the browser language", () => {
    setHostLang("en");
    expect(activeLocale()).toBe("en");
    expect(t.apps).toBe(MESSAGES.en.apps);
  });
});
