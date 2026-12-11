import { formatStoredSystemText } from "@/lib/stored-system-text";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { Price } from "@/components/price";
import { Rating } from "@/components/rating";
import { Rise } from "@/components/rise";
import { StatusLine } from "@/components/status-line";
import { TrackTimeline, type TrackEvent } from "@/components/track-timeline";
import { TonePill, type Tone } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Monogram } from "@/components/visuals";
import { OrderChat } from "@/app/orders/[id]/order-chat";
import { OpenAddressLink, OrderMap } from "@/app/orders/[id]/order-sections";
import { PhotoThumbs } from "@/components/lightbox";
import {
  AREAS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  PLACE_TYPES,
  SHRINE_KINDS,
  type OrderStatus,
} from "@/lib/constants";
import { formatBaht, formatPhone, formatShortDate } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { getMyProvider, getOrder, listBlockedDates } from "@/server/queries";
import { AdminNav } from "@/app/admin/admin-nav";
import { loadAdminQueueCount } from "@/app/admin/nav-data";
import type { createSiteTranslation } from "@/lib/site-translation";
import { shopPending, orderTitle, formatShortDateTime, formatWhen } from "@/app/orders/display";
import { dayParts, timeLabel } from "../../day-utils";
import { loadProviderNavBadges } from "../../nav-data";
import { ProviderNav } from "../../provider-nav";
import { Split } from "../../split";
import { ProviderOrderActions } from "./order-actions";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("รายละเอียดงาน") };
}

type EventRole = OrderDetail["events"][number]["byRole"];

const EVENT_ROLE: Record<EventRole, string> = {
  CUSTOMER: "ลูกค้า",
  PROVIDER: "ร้าน",
  ADMIN: "ผู้ดูแลระบบ",
  SYSTEM: "ระบบ",
};

const PAYMENT_TONE: Record<keyof typeof PAYMENT_STATUS, Tone> = {
  PENDING: "wait",
  PAID: "good",
  FAILED: "bad",
  REFUNDED: "neutral",
};

const FLOW_STEPS = ["รอยืนยัน", "รับงานแล้ว", "ส่งงานแล้ว", "เสร็จสมบูรณ์"];
const FLOW_CURRENT: Record<OrderStatus, number> = {
  AWAITING_DEPOSIT: 0,
  AWAITING_PROVIDER: 0,
  CONFIRMED: 1,
  DONE: 2,
  COMPLETED: 4,
  CANCELLED: 0,
};

/** ประโยคสถานะเดียวของงาน (แทนป้าย + ตัวบอกขั้นตอน + กล่องแจ้งที่เคยซ้ำกัน) */
function statusSentence(order: OrderDetail, depositPaid: boolean, siteT: ReturnType<typeof createSiteTranslation>) {
  const when = order.scheduledAt
    ? siteT("นัด {0}", formatWhen(order.scheduledAt, siteT.locale))
    : undefined;
  switch (order.status) {
    case "AWAITING_DEPOSIT":
      return { title: "รอลูกค้าจ่ายมัดจำ", detail: undefined, tone: "wait" as const };
    case "AWAITING_PROVIDER":
      return {
        title: "รอคุณยืนยันรับงาน",
        detail: depositPaid ? "ลูกค้าจ่ายมัดจำแล้ว" : undefined,
        tone: "wait" as const,
      };
    case "CONFIRMED":
      return { title: "รับงานแล้ว เตรียมไปทำงาน", detail: when, tone: "info" as const };
    case "DONE":
      return { title: "ส่งงานแล้ว รอลูกค้าตรวจรับ", detail: "ลูกค้าจะจ่ายส่วนที่เหลือเมื่อตรวจรับงาน", tone: "info" as const };
    case "COMPLETED":
      return { title: "งานเสร็จสมบูรณ์", detail: when, tone: "good" as const };
    case "CANCELLED":
      return { title: "งานนี้ถูกยกเลิก", detail: "ไม่มีขั้นตอนที่ต้องทำต่อ", tone: "bad" as const };
  }
}

export default async function OrderDetailPage({ params }: PageProps<"/provider/orders/[id]">) {
  const siteT = await getSiteTranslation();
  const { id } = await params;
  const user = await requireUser(`/provider/orders/${id}`);
  const order = await getOrder(id, user);
  if (!order || order.viewerIs === "CUSTOMER") notFound();

  const isProvider = order.viewerIs === "PROVIDER";
  const backHref = order.viewerIs === "ADMIN" ? "/admin" : "/provider";
  const cancelled = order.status === "CANCELLED";
  const showActions = isProvider && (order.status === "AWAITING_PROVIDER" || order.status === "CONFIRMED");
  const depositPaid = order.payments.some((p) => p.kind === "DEPOSIT" && p.status === "PAID");
  const blockedDates = showActions ? await listBlockedDates(order.provider.id) : [];

  // เมนูด้านข้างบนเดสก์ท็อป: ผู้ดูแลระบบที่เปิดดูงานนี้ได้เมนูหลังบ้าน ร้านได้เมนูร้าน
  let nav: React.ReactNode;
  if (order.viewerIs === "ADMIN") {
    nav = <AdminNav current="orders" queueCount={await loadAdminQueueCount()} />;
  } else {
    const provider = await getMyProvider(user.id);
    nav = <ProviderNav current="orders" badges={provider ? await loadProviderNavBadges(provider) : undefined} />;
  }

  const sentence = statusSentence(order, depositPaid, siteT);
  const upcoming = shopPending(order.status, order.scheduledAt, siteT.locale);
  const trackEvents: TrackEvent[] = order.events.map((event) => ({
    id: event.id,
    title: event.title,
    note: event.note && ["จ่ายมัดจำแล้ว", "ร้านยืนยันคำสั่ง", "ลูกค้าตรวจรับงานแล้ว", "ลูกค้ายกเลิกคำสั่ง", "ร้านแจ้งว่างานเสร็จ"].includes(event.title)
      ? formatStoredSystemText(event.note, siteT.locale) : event.note || undefined,
    photoUrl: event.photoUrl,
    actor: siteT(EVENT_ROLE[event.byRole]),
    time: formatShortDateTime(event.createdAt, siteT.locale),
  }));

  const siteRows: { label: string; value: React.ReactNode }[] = [];
  if (order.scheduledAt) {
    const p = dayParts(order.scheduledAt, siteT.locale);
    siteRows.push({ label: "นัดหมาย", value: `${p.weekday} ${p.day} ${p.month} · ${timeLabel(order.scheduledAt, siteT.locale)}` });
  } else if (order.preferredDates.length > 0) {
    siteRows.push({
      label: "ลูกค้าสะดวก",
      value: order.preferredDates
        .map((date) => {
          const p = dayParts(`${date}T12:00:00+07:00`, siteT.locale);
          return `${p.weekdayShort} ${p.day} ${p.month}`;
        })
        .join(" · "),
    });
  }
  siteRows.push({
    label: "สถานที่",
    value: (
      <>
        {siteT.text(AREAS[order.area])}
        <span className="block text-muted-foreground">{order.address}</span>
        {order.placeType ? <span className="block text-muted-foreground">{siteT.text(PLACE_TYPES[order.placeType])}</span> : null}
      </>
    ),
  });
  if (order.shrineKind) siteRows.push({ label: "ประเภทศาล", value: siteT(SHRINE_KINDS[order.shrineKind]) });
  if (order.note) siteRows.push({ label: "หมายเหตุ", value: <span className="whitespace-pre-line">{order.note}</span> });

  const siteDetails = (
    <section aria-labelledby="site-heading">
      <h2 id="site-heading" className="mb-3 text-base font-medium">{siteT("หน้างาน")}</h2>
      <dl className="divide-y divide-border border-y border-border">
        {siteRows.map((row) => (
          <div key={row.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted-foreground">{siteT.text(row.label)}</dt>
            <dd className="min-w-0 text-base">{row.value}</dd>
          </div>
        ))}
      </dl>
      {/* ส่วนนี้ถูกวาดสองชุดตามขนาดจอ จึงใช้แผนที่แบบพับ (ชุดที่ซ่อนอยู่ไม่โหลดแผนที่) */}
      {order.location ? <OrderMap order={order} collapsible /> : <OpenAddressLink address={order.address} />}
    </section>
  );

  const customerCard = (
    <section className="surface p-5" aria-label={siteT("ลูกค้า")}>
      <div className="flex items-center gap-4">
        <Monogram name={order.customerName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base leading-snug font-medium">{order.customerName}</p>
          <p className="numeric text-base text-muted-foreground">{formatPhone(order.customerPhone)}</p>
        </div>
      </div>
      <a
        href={`tel:${order.customerPhone}`}
        className={cn(buttonVariants({ variant: "outline", size: "xl" }), "mt-4 w-full")}
      >
        <Phone />{siteT("โทรหาลูกค้า")}</a>
    </section>
  );

  const summaryCard = (
    <section className="surface p-5" aria-label={siteT("สรุปยอด")}>
      <h2 className="text-base font-medium">{siteT("สรุปยอด")}</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-3 text-base">
            <span className="min-w-0">{item.name}</span>
            <span className="numeric shrink-0">{formatBaht(item.price, siteT.locale)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-base">
        <div className="flex items-center justify-between gap-3">
          <span className="text-muted-foreground">{siteT("ยอดรวม")}</span>
          <span className="numeric">{formatBaht(order.total, siteT.locale)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-wrap items-center gap-2 text-muted-foreground">{siteT("มัดจำ")}{depositPaid ? <TonePill tone="good">{siteT("จ่ายแล้ว")}</TonePill> : null}
          </span>
          <span className="numeric">{formatBaht(order.deposit, siteT.locale)}</span>
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-border pt-4">
        <span className="font-medium">{siteT("ส่วนที่เหลือ")}</span>
        <Price amount={order.balance} size="lg" />
      </div>
      <p className="mt-1 text-right text-sm text-muted-foreground">{siteT("ลูกค้าจ่ายเมื่อตรวจรับงาน")}</p>
    </section>
  );

  const main = (
    <div className="flex flex-col gap-8">
      <div className="max-xl:hidden">{siteDetails}</div>

      <OrderChat
        orderId={order.id}
        messages={order.messages}
        disabled={cancelled}
        counterpartLabel="ลูกค้า"
      />

      {order.review ? (
        <section aria-label={siteT("รีวิวจากลูกค้า")}>
          <h2 className="mb-3 text-base font-medium">{siteT("รีวิวจากลูกค้า")}</h2>
          <Rating value={order.review.rating} />
          {order.review.comment ? (
            <p className="mt-3 text-base whitespace-pre-line">{order.review.comment}</p>
          ) : null}
          <PhotoThumbs urls={order.review.photoUrls} alt={siteT("รูปงานจริงจากลูกค้า")} className="mt-3" />
          <p className="mt-2 text-sm text-muted-foreground">{formatShortDate(order.review.createdAt, siteT.locale)}</p>
        </section>
      ) : null}

      <section aria-labelledby="events-heading">
        <h2 id="events-heading" className="mb-4 text-base font-medium">{siteT("ความคืบหน้า")}</h2>
        <TrackTimeline events={trackEvents} upcoming={upcoming} closed={cancelled ? "cancelled" : null} />
      </section>

      {order.payments.length > 0 ? (
        <section aria-labelledby="payments-heading">
          <h2 id="payments-heading" className="mb-3 text-base font-medium">{siteT("การชำระเงิน")}</h2>
          <ListGroup>
            {order.payments.map((payment) => (
              <ListRow
                key={payment.id}
                title={payment.kind === "DEPOSIT" ? siteT("มัดจำ") : siteT("ส่วนที่เหลือ")}
                meta={`${siteT(PAYMENT_METHODS[payment.method])}${payment.paidAt ? ` · ${formatShortDate(payment.paidAt, siteT.locale)}` : ""}`}
                trailing={
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <Price amount={payment.amount} size="sm" />
                    <TonePill tone={PAYMENT_TONE[payment.status]}>{siteT.text(PAYMENT_STATUS[payment.status])}</TonePill>
                  </span>
                }
              />
            ))}
          </ListGroup>
        </section>
      ) : null}
    </div>
  );

  // มือถือ: สถานะ → สิ่งที่ต้องทำ → ลูกค้า → หน้างาน → สรุปยอด → แชตและประวัติ
  // xl ขึ้นไป: สถานะเต็มความกว้าง ซ้าย = หน้างาน แชต ประวัติ ขวา = สิ่งที่ต้องทำ ลูกค้า สรุปยอด
  return (
    <AppShell width="full" side={nav}>
      <PageHeader
        eyebrow={siteT("เลขที่ {0}", order.code)}
        title={orderTitle(order, siteT)}
        backHref={backHref}
        backLabel={order.viewerIs === "ADMIN" ? siteT("ผู้ดูแลระบบ") : siteT("ร้านของฉัน")}
      />

      <Rise>
        <StatusLine
          title={siteT.text(sentence.title)}
          detail={sentence.detail}
          tone={sentence.tone}
          steps={cancelled ? undefined : FLOW_STEPS}
          step={FLOW_CURRENT[order.status]}
        />
      </Rise>

      <Rise i={1} className="mt-6">
        <Split
          asideFirst
          sticky={!showActions}
          aside={
            <div className="flex flex-col gap-5">
              {showActions ? (
                <section aria-label={siteT("สิ่งที่ต้องทำ")}>
                  <ProviderOrderActions
                    orderId={order.id}
                    status={order.status}
                    preferredDates={order.preferredDates}
                    blockedDates={blockedDates}
                  />
                </section>
              ) : null}
              {customerCard}
              <div className="xl:hidden">{siteDetails}</div>
              {summaryCard}
            </div>
          }
        >
          {main}
        </Split>
      </Rise>
    </AppShell>
  );
}
