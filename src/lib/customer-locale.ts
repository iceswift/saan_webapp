import { AREAS, SHRINE_KINDS, type AreaCode, type ShrineKind } from "./constants";
import { formatBaht } from "./format";
import { formatDistance } from "./geo";

export type CustomerLocale = "th" | "en";
export const CUSTOMER_LOCALE_COOKIE = "saan_customer_locale";
export const CUSTOMER_LOCALE_PATH = "x-saan-customer-path";

export function isCustomerLocalePath(path: string | null): boolean {
  return path === "/browse" || path === "/login" || path === "/request/new"
    || /^\/(?:products|requests)\/[^/]+\/?$/.test(path ?? "");
}

export function customerLocale(value?: string): CustomerLocale {
  return value === "en" ? "en" : "th";
}

export function customerText<T, U>(locale: CustomerLocale, thai: T, english: U): T | U {
  return locale === "en" ? english : thai;
}

export function customerMoney(locale: CustomerLocale, amountMajor: number): string {
  return locale === "th" ? formatBaht(amountMajor) : `THB ${amountMajor.toLocaleString("en-GB")}`;
}

export function customerDistance(locale: CustomerLocale, km: number): string {
  return locale === "th" ? formatDistance(km) : km < 1 ? "Less than 1 km" : `About ${Math.round(km)} km`;
}

export function customerDate(locale: CustomerLocale, value: Date | string, options: Intl.DateTimeFormatOptions = {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
}): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "th-TH", {
    timeZone: "Asia/Bangkok",
    ...options,
  }).format(new Date(value));
}

const englishAreas: Record<AreaCode, string> = {
  BKK: "Bangkok", NBI: "Nonthaburi", PTE: "Pathum Thani", SPK: "Samut Prakan",
};

const englishKinds: Record<ShrineKind, string> = {
  PHRA_PHUM: "Phra Phum shrine",
  CHAO_THI: "Chao Thi shrine",
  PAIR: "Phra Phum and Chao Thi pair",
  PHRA_PHROM: "Phra Phrom shrine",
  MODERN: "Modern shrine",
};

export function customerArea(locale: CustomerLocale, code: AreaCode): string {
  return customerText(locale, AREAS[code], englishAreas[code]);
}

export function customerShrineKind(locale: CustomerLocale, code: ShrineKind): string {
  return customerText(locale, SHRINE_KINDS[code], englishKinds[code]);
}
