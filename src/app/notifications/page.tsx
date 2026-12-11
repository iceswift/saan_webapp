import type { Metadata } from "next";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Chip, ChipRow } from "@/components/chip";
import { firstValue } from "@/app/new/options";
import { LinkButton } from "@/components/link-button";
import { ListGroup, ListRow } from "@/components/list-group";
import { Rise } from "@/components/rise";
import { EmptyState } from "@/components/visuals";
import { requireUser } from "@/server/auth";
import { countUnreadNotifications, listNotifications } from "@/server/queries";
import { bangkokDay, dayDiff } from "./days";
import { MarkAllReadButton, NotificationRow } from "./notification-items";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("การแจ้งเตือน") };
}

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const siteT = await getSiteTranslation();
  const unreadOnly = firstValue((await searchParams).filter) === "unread";
  const user = await requireUser("/notifications");
  const notifications = await listNotifications(user.id);
  const unreadCount = await countUnreadNotifications(user.id);
  const visible = unreadOnly ? await listNotifications(user.id, true) : notifications;
  const today = bangkokDay(new Date());

  return (
    <AppShell>
      <PageHeader
        eyebrow={unreadCount > 0 ? siteT("ยังไม่ได้อ่าน {0} รายการ", unreadCount) : undefined}
        title={siteT("การแจ้งเตือน")}
        backHref="/account"
        backLabel={siteT("บัญชี")}
        action={unreadCount > 0 ? <MarkAllReadButton /> : null}
      />

      <ChipRow label={siteT("กรองการแจ้งเตือน")} className="mb-6">
        <Chip href="/notifications" active={!unreadOnly}>{siteT("ล่าสุด") + " "}{notifications.length}</Chip>
        <Chip href="/notifications?filter=unread" active={unreadOnly}>{siteT("ยังไม่อ่าน") + " "}{unreadCount}</Chip>
      </ChipRow>
      <p className="mb-4 text-sm text-muted-foreground">{siteT("แสดงครั้งละไม่เกิน 50 รายการ เรียงจากใหม่ไปเก่า")}</p>
      {visible.length === 0 ? (
        <EmptyState
          art="bell"
          title={unreadOnly && notifications.length ? siteT("อ่านการแจ้งเตือนครบแล้ว") : siteT("ยังไม่มีการแจ้งเตือน")}
          description={unreadOnly && notifications.length ? siteT("กลับไปดูประวัติการแจ้งเตือนได้ทุกเมื่อ") : siteT("ความคืบหน้างาน ใบเสนอราคา และวันเตือนในสมุดบนจะแสดงที่นี่")}
          action={
            <LinkButton href={unreadOnly && notifications.length ? "/notifications" : "/orders"} variant="secondary" size="xl">
              {unreadOnly && notifications.length ? siteT("ดูทั้งหมด") : siteT("ดูงานของฉัน")}
            </LinkButton>
          }
        />
      ) : (
        <Rise>
          {[
            { label: "วันนี้", items: visible.filter(item => dayDiff(bangkokDay(item.createdAt), today) <= 0) },
            { label: "เมื่อวาน", items: visible.filter(item => dayDiff(bangkokDay(item.createdAt), today) === 1) },
            { label: "ก่อนหน้านี้", items: visible.filter(item => dayDiff(bangkokDay(item.createdAt), today) > 1) },
          ].map(group => group.items.length ? <section key={group.label} className="mb-6" aria-label={siteT.text(group.label)}>
            <h2 className="mb-3 font-display text-xl font-medium">{siteT.text(group.label)}</h2>
            <ListGroup label={siteT.text(group.label)}>{group.items.map(notification => <NotificationRow
              key={notification.id} notification={notification} daysAgo={dayDiff(bangkokDay(notification.createdAt), today)} />)}</ListGroup>
          </section> : null)}
        </Rise>
      )}

      <ListGroup className="mt-8" label={siteT("ตั้งค่า")}>
        <ListRow href="/settings/notifications" title={siteT("ปรับการแจ้งเตือน")} meta={siteT("แจ้งเฉพาะในแอป เลือกเรื่องที่อยากรับได้")} />
      </ListGroup>
    </AppShell>
  );
}
