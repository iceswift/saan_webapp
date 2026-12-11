import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { VowForm } from "./vow-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("บันทึกการบนใหม่") };
}

export default async function NewVowPage() {
  await requireUser("/vows/new");
  // วันเตือนขั้นต่ำคือพรุ่งนี้ตามเวลาไทย
  const now = new Date();
  const minRemindAt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(
    new Date(now.getTime() + 24 * 60 * 60 * 1000),
  );
  return <VowForm minRemindAt={minRemindAt} />;
}
