import type { Metadata } from "next";
import Link from "next/link";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { NotificationBell } from "@/components/notification-bell";
import { Rise } from "@/components/rise";
import { OrderStatusBadge } from "@/components/status-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { LinkButton } from "@/components/link-button";
import { EmptyState, Monogram, ThumbArt } from "@/components/visuals";
import { formatPhone, formatShortDate } from "@/lib/format";
import { requireUser } from "@/server/auth";
import { getMyProvider, listMyOrders, listMyShrines, listMyVows, countUnreadNotifications } from "@/server/queries";
import { AccountNav } from "../settings/account-nav";
import { LogoutButton } from "./logout-button";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("บัญชี") };
}

export default async function AccountPage() {
  const siteT = await getSiteTranslation();
  const user = await requireUser("/account");
  const [provider, shrines, orders, vows, unread] = await Promise.all([
    getMyProvider(user.id),
    listMyShrines(user.id),
    listMyOrders(user.id),
    listMyVows(user.id),
    countUnreadNotifications(user.id),
  ]);
  const ongoing = orders.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED").length;

  const awaitingVows = vows.filter(vow => vow.status === "GRANTED").length;

  return (
    <AppShell nav side={<AccountNav />}>
      <PageHeader title={siteT("บัญชี")} action={<NotificationBell userId={user.id} />} />

      <Rise>
        <section className="flex items-center gap-4">
          <Monogram name={user.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl font-normal">{user.name || "ยังไม่ได้ตั้งชื่อ"}</p>
            <p className="numeric text-base text-muted-foreground">{formatPhone(user.phone)}</p>
          </div>
        </section>
      </Rise>

      <Rise i={1}>
        <ListGroup className="mt-8" label={siteT("ของฉัน")}>
          <ListRow
            href="/shrines"
            title={siteT("ศาลของฉัน")}
            meta={shrines.length > 0 ? siteT("{0} หลัง", shrines.length) : siteT("ยังไม่มีศาลที่ลงทะเบียน")}
          />
          <ListRow
            href="/orders"
            title={siteT("งานของฉัน")}
            meta={ongoing > 0 ? siteT("กำลังดำเนินการ {0} งาน", ongoing) : undefined}
          />
          <ListRow
            href="/vows"
            title={siteT("สมุดบน")}
            meta={awaitingVows ? siteT("รอแก้บน {0} รายการ", awaitingVows) : vows.length ? siteT("{0} รายการ · เห็นได้เฉพาะคุณ", vows.length) : siteT("จดคำสัญญาและตั้งวันเตือน")}
          />
          <ListRow href="/settings/addresses" title={siteT("ที่อยู่ของฉัน")} />
        </ListGroup>
      </Rise>

      <Rise i={2}>
        <ListGroup className="mt-4" label={siteT("ทั่วไป")}>
          <ListRow href="/notifications" title={siteT("การแจ้งเตือน")} meta={unread ? siteT("ยังไม่อ่าน {0} รายการ", unread) : siteT("ไม่มีรายการที่ยังไม่อ่าน")} />
          <ListRow title={siteT("ธีมสี")} trailing={<ThemeToggle variant="icons" />} />
          <ListRow href="/settings" title={siteT("ตั้งค่า")} />
          <ListRow href="/help" title={siteT("ช่วยเหลือ")} />
        </ListGroup>
      </Rise>

      <Rise i={3}>
        <ListGroup className="mt-4" label={siteT("สำหรับร้านและผู้ดูแล")}>
          <ListRow
            href="/provider"
            title={provider ? siteT("หน้าร้านของฉัน") : siteT("สมัครเป็นผู้ให้บริการ")}
            meta={provider ? provider.name : siteT("สำหรับร้านศาล พราหมณ์ และช่าง")}
          />
          {user.role === "ADMIN" ? <ListRow href="/admin" title={siteT("ผู้ดูแลระบบ")} /> : null}
        </ListGroup>
      </Rise>

      {orders.length > 0 ? (
        <section className="mt-8">
          <SectionTitle
            action={
              <Link
                href="/orders"
                className="inline-flex min-h-11 items-center text-base font-medium underline-offset-4 hover:underline"
              >{siteT("ดูทั้งหมด")}</Link>
            }
          >{siteT("งานล่าสุด")}</SectionTitle>
          <ListGroup label={siteT("งานล่าสุดของฉัน")}>
            {orders.slice(0, 3).map(order => <ListRow key={order.id} href={`/orders/${order.id}`}
              thumb={<ThumbArt service={order.type === "INSTALL" ? "install" : order.type === "REMOVE" ? "move" : "repair"} size="sm" />}
              title={order.title} meta={`${order.providerName} · ${formatShortDate(order.createdAt, siteT.locale)}`}
              trailing={<OrderStatusBadge status={order.status} />} />)}
          </ListGroup>
        </section>
      ) : <div className="mt-8"><EmptyState art="shrine" title={siteT("เริ่มดูแลเรื่องศาลกับเรา")}
        description={siteT("เมื่อจองบริการแล้ว คุณจะติดตามงานและติดต่อร้านได้จากบัญชีนี้")}
        action={<LinkButton href="/browse" variant="outline" size="xl">{siteT("เลือกดูศาล")}</LinkButton>} /></div>}

      <div className="mt-8 lg:max-w-xs">
        <LogoutButton />
      </div>
    </AppShell>
  );
}
