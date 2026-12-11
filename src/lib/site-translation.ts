import type { CustomerLocale } from "./customer-locale";
import messages from "./site-messages.en.json";

const english: Readonly<Partial<Record<string, string>>> = messages;

export function createSiteTranslation(locale: CustomerLocale) {
  const translate = (message: string, ...values: readonly unknown[]) => {
    const key = message.trim();
    const translated = locale === "en" && Object.hasOwn(english, key)
      ? message.replace(key, () => english[key] ?? key)
      : message;
    return values.length === 0
      ? translated
      : translated.replace(/\{(\d+)\}/g, (marker, index: string) =>
          Number(index) < values.length ? String(values[Number(index)]) : marker);
  };
  return Object.assign(translate, {
    locale,
    text<T>(value: T): T {
      return typeof value === "string" ? translate(value) as T : value;
    },
  });
}
