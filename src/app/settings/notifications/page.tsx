import type { Metadata } from "next";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Rise } from "@/components/rise";
import { requireUser } from "@/server/auth";
import { getSettings } from "@/server/queries";
import { AccountNav } from "../account-nav";
import { NotificationSettings } from "./notification-settings";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("การแจ้งเตือน") };
}

export default async function NotificationSettingsPage() {
  const siteT = await getSiteTranslation();
  const user = await requireUser("/settings/notifications");
  const settings = await getSettings(user.id);

  return (
    <AppShell side={<AccountNav />}>
      <PageHeader title={siteT("การแจ้งเตือน")} backHref="/settings" />
      <Rise>
        <NotificationSettings
          initial={{
            notifyOrders: settings.notifyOrders,
            notifyQuotes: settings.notifyQuotes,
            notifyVows: settings.notifyVows,
          }}
        />
        <p className="mt-4 px-1 text-sm text-muted-foreground">{siteT("ตอนนี้แจ้งเตือนเฉพาะในแอป ดูได้ที่ไอคอนกระดิ่ง บันทึกให้ทันทีที่แตะ")}</p>
      </Rise>
    </AppShell>
  );
}
