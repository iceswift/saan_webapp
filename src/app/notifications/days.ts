import type { CustomerLocale } from "@/lib/customer-locale";
import { createSiteTranslation } from "@/lib/site-translation";
// ตัวช่วยคำนวณวันตามเวลาไทย ใช้ร่วมกันในหน้าศาล สมุดบน และการแจ้งเตือน
// ทุกฟังก์ชันรับและคืนวันที่รูปแบบ YYYY-MM-DD (วันตามเวลา Asia/Bangkok) เพื่อไม่ให้เลื่อนวันตามเขตเวลา
import { formatCalendarDate, parseYMD } from "@/components/thai-date";

const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" });

/** วันที่ตามเวลาไทยของช่วงเวลาที่ให้มา เช่น "2026-10-08" */
export function bangkokDay(value: Date | string): string {
  return dayFmt.format(new Date(value));
}

/** จำนวนวันจาก from ถึง to (to - from) ค่าติดลบแปลว่า to มาก่อน */
export function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** "วันนี้" "เมื่อวาน" หรือ "N วันก่อน" จากจำนวนวันที่ผ่านมา */
export function daysAgoLabel(days: number, locale: CustomerLocale = "th"): string {
  const siteT = createSiteTranslation(locale);
  if (days <= 0) return siteT("วันนี้");
  if (days === 1) return siteT("เมื่อวาน");
  return siteT("{0} วันก่อน", days);
}

/** อายุศาลนับจากวันที่ตั้ง เช่น "2 ปี 3 เดือน" "5 เดือน" "12 วัน" คืน null ถ้าวันที่ตั้งอยู่ในอนาคต */
export function ageSince(installedDay: string, todayDay: string, locale: CustomerLocale = "th"): string | null {
  const siteT = createSiteTranslation(locale);
  const englishUnit = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  const [y1, m1, d1] = installedDay.split("-").map(Number);
  const [y2, m2, d2] = todayDay.split("-").map(Number);
  let months = (y2 - y1) * 12 + (m2 - m1);
  if (d2 < d1) months -= 1;
  if (months < 0) return null;
  if (months >= 12) {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (locale === "en") return [englishUnit(years, "year"), rest > 0 ? englishUnit(rest, "month") : ""].filter(Boolean).join(" ");
    return rest > 0 ? `${years} ปี ${rest} เดือน` : `${years} ปี`;
  }
  if (months >= 1) return locale === "en" ? englishUnit(months, "month") : `${months} เดือน`;
  const days = dayDiff(installedDay, todayDay);
  return days <= 0 ? siteT("ตั้งวันนี้") : locale === "en" ? englishUnit(days, "day") : `${days} วัน`;
}

/** วันที่แบบสั้นเป็น พ.ศ. เช่น "23 ต.ค. 2569" (วันตามเวลาไทย) ใช้ในรายการที่ไม่ต้องการวันในสัปดาห์ */
export function shortLocalDay(value: Date | string, locale: CustomerLocale = "th"): string {
  const parsed = parseYMD(bangkokDay(value));
  return parsed ? formatCalendarDate(parsed, locale, "short") : "";
}

/** ประโยคบอกการดูแลล่าสุดของศาล: "ดูแลล่าสุดเมื่อ 6 วันก่อน" หรือ "ยังไม่มีบันทึกการดูแล" */
export function careSentence(lastCareDay: string | null, today: string, locale: CustomerLocale = "th"): string {
  const siteT = createSiteTranslation(locale);
  if (!lastCareDay) return siteT("ยังไม่มีบันทึกการดูแล");
  const days = dayDiff(lastCareDay, today);
  if (days <= 0) return siteT("ดูแลล่าสุดวันนี้");
  if (days === 1) return siteT("ดูแลล่าสุดเมื่อวาน");
  return siteT("ดูแลล่าสุดเมื่อ {0} วันก่อน", days);
}
