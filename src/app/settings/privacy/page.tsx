import type { Metadata } from "next";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { Rise } from "@/components/rise";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { AccountNav } from "../account-nav";
import { DeleteAccountForm } from "./delete-account-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("ความเป็นส่วนตัวและข้อมูลของฉัน") };
}

export default async function PrivacyPage() {
  const siteT = await getSiteTranslation();
  await requireUser("/settings/privacy");

  return (
    <AppShell side={<AccountNav />}>
      <PageHeader title={siteT("ความเป็นส่วนตัวและข้อมูลของฉัน")} backHref="/settings" />

      <Rise>
        <section className="max-w-xl">
          <h2 className="font-display text-xl font-medium">{siteT("ดาวน์โหลดข้อมูลของฉัน")}</h2>
          <p className="mt-1 mb-5 text-base text-muted-foreground">{siteT("ไฟล์รวมโปรไฟล์ ที่อยู่ ศาล สมุดบน และประวัติคำสั่งซื้อของคุณ")}</p>
          <a
            href="/api/me/export"
            download
            className={cn(buttonVariants({ variant: "outline", size: "xl" }), "w-full lg:w-auto")}
          >{siteT("ดาวน์โหลดไฟล์ข้อมูล")}</a>
        </section>

        <div className="mt-10 max-w-xl">
          <ListGroup label={siteT("นโยบาย")}>
            <ListRow href="/legal/privacy" title={siteT("นโยบายความเป็นส่วนตัว")} />
          </ListGroup>
          <p className="mt-3 px-1 text-sm text-muted-foreground">{siteT("สมุดบนเห็นได้เฉพาะคุณ ร้านและทีมงานมองไม่เห็น")}</p>
        </div>

        <section className="mt-12 max-w-xl border-t border-border pt-8">
          <h2 className="font-display text-xl font-medium">{siteT("ลบบัญชี")}</h2>
          <p className="mt-1 text-base">{siteT("ชื่อ เบอร์โทร ที่อยู่ ศาลของฉัน สมุดบน และการแจ้งเตือนจะถูกลบถาวร ประวัติคำสั่งซื้อที่เสร็จแล้วจะถูกเก็บแบบไม่ระบุตัวตนเพื่อบัญชีของร้าน")}</p>
          <p className="mt-2 mb-5 text-base text-muted-foreground">{siteT("ย้อนกลับไม่ได้ และลบไม่ได้ถ้ายังมีงานที่กำลังดำเนินการ")}</p>
          <DeleteAccountForm />
        </section>
      </Rise>
    </AppShell>
  );
}
