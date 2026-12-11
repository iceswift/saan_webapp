import type { Metadata } from "next";
import { LegalDoc, type LegalSection } from "../legal-doc";
import { useSiteTranslation } from "#site-translation";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("ข้อกำหนดการใช้งาน") };
}

const SECTIONS: LegalSection[] = [
  {
    heading: "Saan คืออะไร",
    paragraphs: [
      "Saan เป็นตัวกลางที่เชื่อมลูกค้ากับร้านและผู้ให้บริการงานศาล",
      "Saan ไม่ได้เป็นผู้ให้บริการเอง",
    ],
  },
  {
    heading: "บัญชีผู้ใช้",
    paragraphs: ["เข้าสู่ระบบด้วยเบอร์โทรศัพท์", "ผู้ใช้รับผิดชอบการใช้งานในบัญชีของตน"],
  },
  {
    heading: "การสั่งซื้อและการชำระเงิน",
    paragraphs: ["คำสั่งซื้อต้องจ่ายมัดจำ 30% ของยอดรวม", "ส่วนที่เหลือจ่ายเมื่อคุณตรวจรับงาน"],
  },
  {
    heading: "การยกเลิกและคืนเงิน",
    paragraphs: [
      "ยกเลิกคำสั่งได้เองก่อนร้านยืนยันคำสั่ง",
      "มัดจำจะคืนเมื่อยกเลิกก่อนร้านยืนยัน หรือเมื่อร้านปฏิเสธงาน",
    ],
  },
  {
    heading: "หน้าที่ของผู้ให้บริการ",
    items: ["ให้ข้อมูลจริง", "ทำงานตามที่ตกลง", "รายงานความคืบหน้าให้ลูกค้าทราบ"],
  },
  {
    heading: "รีวิว",
    paragraphs: ["เขียนรีวิวได้เฉพาะผู้ที่มีคำสั่งซื้อจริง"],
  },
  {
    heading: "ความเชื่อและผลลัพธ์",
    paragraphs: ["Saan ไม่รับรองผลทางความเชื่อ โชคลาภ หรือผลของการบน"],
  },
  {
    heading: "การเปลี่ยนแปลงข้อกำหนด",
    paragraphs: ["ข้อกำหนดนี้อาจมีการเปลี่ยนแปลง ควรตรวจสอบหน้านี้เป็นระยะ"],
  },
];

export default function TermsPage() {
  const siteT = useSiteTranslation();
  return (
    <LegalDoc
      title={siteT("ข้อกำหนดการใช้งาน")}
      sections={SECTIONS}
      other={{ href: "/legal/privacy", title: "นโยบายความเป็นส่วนตัว" }}
    />
  );
}
