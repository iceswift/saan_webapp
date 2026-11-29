"use client";

import { useCustomerLocale } from "@/components/customer-locale";
import { customerText } from "@/lib/customer-locale";
import Link from "next/link";
import { Wordmark } from "./brand";

const GROUPS: { title: string; english: string; links: { label: string; english: string; href: string }[] }[] = [
  {
    title: "บริการ", english: "Services",
    links: [
      { label: "เลือกดูศาล", english: "Browse shrines", href: "/browse" },
      { label: "ตั้งศาลใหม่", english: "Install a shrine", href: "/new" },
      { label: "สมุดบน", english: "Vows", href: "/vows" },
    ],
  },
  {
    title: "ความช่วยเหลือ", english: "Support",
    links: [
      { label: "ช่วยเหลือ", english: "Help", href: "/help" },
      { label: "คู่มือความรู้", english: "Guide", href: "/guide" },
      { label: "สำหรับร้านค้า", english: "For shops", href: "/provider" },
    ],
  },
  {
    title: "ข้อมูลทางกฎหมาย", english: "Legal",
    links: [
      { label: "ข้อกำหนดการใช้งาน", english: "Terms of use", href: "/legal/terms" },
      { label: "ความเป็นส่วนตัว", english: "Privacy", href: "/legal/privacy" },
    ],
  },
];

/**
 * ส่วนท้ายเว็บบนเดสก์ท็อป วางใน root layout ครั้งเดียว ไม่ต้องใส่ในหน้า
 * มือถือซ่อน (หน้าแรกเดิมมีลิงก์ท้ายหน้าของตัวเอง)
 */
export function SiteFooter() {
  const locale = useCustomerLocale();
  const text = (thai: string, english: string) => customerText(locale, thai, english);
  return (
    <footer className="hidden border-t border-border bg-background lg:block">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] gap-x-10 px-10 pt-14 pb-10">
        <div>
          <Wordmark size="md" />
          <p className="mt-3 max-w-xs text-base text-muted-foreground">
            {text("ตลาดบริการศาลพระภูมิ ตั้ง ถอน ซ่อม และจดบันทึกสิ่งที่บนไว้ กับร้านที่ตรวจสอบแล้ว", "A marketplace for shrine installation, removal and repairs from verified shops, with a private vow journal.")}
          </p>
        </div>
        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={text(group.title, group.english)}>
            <p className="text-sm font-medium text-muted-foreground">{text(group.title, group.english)}</p>
            <ul className="mt-3 flex flex-col">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center text-base text-foreground"
                  >
                    <span className="link-draw">{text(link.label, link.english)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-10 py-5 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Saan. {text("สงวนลิขสิทธิ์ทั้งหมด", "All rights reserved.")}
        </p>
      </div>
    </footer>
  );
}
