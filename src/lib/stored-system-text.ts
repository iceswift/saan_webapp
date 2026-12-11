import type { CustomerLocale } from "./customer-locale";
import { formatDateTime } from "./format";
import { createSiteTranslation } from "./site-translation";

const shortPatterns = [
  [/^ข้อความใหม่จาก ทีมงาน Saan$/, "New message from the Saan team"],
  [/^ข้อความใหม่จาก (.+)$/, "New message from {0}"],
  [/^ข้อความใหม่ คำสั่งเลขที่ (\S+)$/, "New message for order {0}"],
  [/^ความคืบหน้าของคำสั่งเลขที่ (\S+)$/, "Progress on order {0}"],
  [/^จากคำสั่งเลขที่ (\S+)$/, "From order {0}"],
  [/^เลขที่ (\S+) เสร็จสมบูรณ์$/, "Order {0} is complete"],
  [/^เลขที่ (\S+) ลูกค้าจ่ายมัดจำแล้ว$/, "The customer paid the deposit for order {0}"],
  [/^เลขที่ (\S+)$/, "Order {0}"],
  [/^(.+) เสนอราคา ฿([\d,.]+)$/, "{0} sent a quote for THB {1}"],
  [/^ได้รับมัดจำ ฿([\d,.]+)$/, "Deposit received: THB {0}"],
  [/^จ่ายส่วนที่เหลือ ฿([\d,.]+)$/, "Balance paid: THB {0}"],
  [/^ต้องคืนมัดจำ ฿([\d,.]+) ให้ลูกค้า$/, "Refund THB {0} to the customer"],
] as const;

const bangkok = "Asia/Bangkok";
const thaiMonth = new Intl.DateTimeFormat("th-TH", { month: "long", timeZone: bangkok });
const months = Array.from({ length: 12 }, (_, i) => thaiMonth.format(Date.UTC(2026, i, 1)));

/** Existing order history and notifications stored their Thai text at write time. */
export function formatStoredSystemText(value: string, locale: CustomerLocale): string {
  if (locale === "th") return value;
  for (const [pattern, english] of shortPatterns) {
    const match = pattern.exec(value);
    if (match) return english.replace(/\{(\d+)\}/g, (_, i: string) => match[Number(i) + 1]);
  }

  const appointment = /^นัดหมาย .*? (\d{1,2}) (\S+) (\d{4}) เวลา (\d\d:\d\d) น\.$/.exec(value);
  if (appointment) {
    const month = months.indexOf(appointment[2]) + 1;
    const year = Number(appointment[3]) - 543;
    const local = `${year}-${String(month).padStart(2, "0")}-${appointment[1].padStart(2, "0")}T${appointment[4]}:00+07:00`;
    if (month > 0 && Number.isFinite(Date.parse(local))) return `Scheduled for ${formatDateTime(local, locale)}`;
  }
  return createSiteTranslation(locale)(value);
}
