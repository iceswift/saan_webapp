import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { Rise } from "@/components/rise";
import { ThemeToggle } from "@/components/theme-toggle";
import { Monogram } from "@/components/visuals";
import { formatPhone } from "@/lib/format";
import { requireUser } from "@/server/auth";
import { TEXT_SIZE_COOKIE } from "@/lib/prefs";
import { AccountNav } from "./account-nav";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("ตั้งค่า") };
}

export default async function SettingsPage() {
  const siteT = await getSiteTranslation();
  const user = await requireUser("/settings");
  const largeText = (await cookies()).get(TEXT_SIZE_COOKIE)?.value === "large";

  return (
    <AppShell side={<AccountNav />}>
      <PageHeader title={siteT("ตั้งค่า")} backHref="/account" />

      <Rise>
        <ListGroup label={siteT("โปรไฟล์และธีม")}>
          <ListRow
            href="/settings/profile"
            thumb={<Monogram name={user.name} size="sm" />}
            title={user.name || "ยังไม่ได้ตั้งชื่อ"}
            meta={<span className="numeric">{formatPhone(user.phone)}</span>}
          />
          <ListRow title={siteT("ธีมสี")} trailing={<ThemeToggle variant="icons" />} />
        </ListGroup>
      </Rise>

      <SectionTitle>{siteT("บัญชี")}</SectionTitle>
      <ListGroup label={siteT("บัญชี")}>
        <ListRow href="/settings/addresses" title={siteT("ที่อยู่ของฉัน")} />
        <ListRow href="/settings/notifications" title={siteT("การแจ้งเตือน")} />
        <ListRow
          href="/settings/display"
          title={siteT("การแสดงผล")}
          meta={largeText ? siteT("ตัวอักษรขนาดใหญ่") : siteT("ตัวอักษรขนาดปกติ")}
        />
      </ListGroup>

      <SectionTitle>{siteT("ความปลอดภัยและข้อมูล")}</SectionTitle>
      <ListGroup label={siteT("ความปลอดภัยและข้อมูล")}>
        <ListRow href="/settings/security" title={siteT("ความปลอดภัย")} />
        <ListRow href="/settings/privacy" title={siteT("ความเป็นส่วนตัวและข้อมูลของฉัน")} />
      </ListGroup>

      <SectionTitle>{siteT("เกี่ยวกับ")}</SectionTitle>
      <ListGroup label={siteT("เกี่ยวกับ")}>
        <ListRow href="/help" title={siteT("ช่วยเหลือ")} />
        <ListRow href="/legal/terms" title={siteT("ข้อกำหนดการใช้งาน")} />
        <ListRow href="/legal/privacy" title={siteT("นโยบายความเป็นส่วนตัว")} />
      </ListGroup>

      <p className="mt-12 text-center text-sm text-muted-foreground">{siteT("Saan เวอร์ชันทดสอบ")}</p>
    </AppShell>
  );
}
