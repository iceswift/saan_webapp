import { formatStoredSystemText } from "@/lib/stored-system-text";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { TwoColumn, SidePanel } from "@/components/page-layout";
import { Rise } from "@/components/rise";
import { LiveStatusLine, OrderLive } from "@/components/order-live";
import { TrackTimeline, type TrackEvent } from "@/components/track-timeline";
import { buttonVariants } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBaht } from "@/lib/format";
import type { OrderDetail } from "@/lib/types";
import { requireUser } from "@/server/auth";
import { IS_MOCK_PAYMENT, IS_OMISE_TEST_PAYMENT } from "@/server/integrations";
import { getOrder } from "@/server/queries";
import { cancelledPaymentDetail } from "./cancelled-payment-detail";
import { customerRefundCases } from "@/server/refund-case-service";
import { REFUND_CASE_LABELS } from "@/lib/refund-case";
import { customerPending, orderTitle, formatShortDateTime, formatWhen, ORDER_FLOW_STEPS, orderStepIndex } from "../display";
import {
  CancelOrderControl,
  CompleteOrderPanel,
  PayDepositPanel,
  ReviewForm,
} from "./order-actions";
import { OrderWorkspace } from "./order-workspace";
import { OrderChat } from "./order-chat";
import { AppointmentTools } from "./appointment-tools";
import {
  MoneyRows,
  OrderDetails,
  OrderItems,
  OrderPayments,
  ReviewView,
  ShopContact,
} from "./order-sections";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("รายละเอียดคำสั่ง") };
}

const QUICK_REPLIES = ["สอบถามรายละเอียดเพิ่มเติม", "ขอเลื่อนวันนัด", "ขอบคุณค่ะ/ครับ"];

const STEP_LABELS = [...ORDER_FLOW_STEPS.map((s) => s.label)];

/** ประโยคสถานะเดียวของคำสั่ง (ที่มาเดียวของข้อความสถานะในหน้านี้) */
function describe(order: OrderDetail, siteT: Awaited<ReturnType<typeof getSiteTranslation>>): {
  title: string;
  detail?: string;
  tone: "wait" | "info" | "good" | "bad";
} {
  const shop = order.provider.name;
  switch (order.status) {
    case "AWAITING_DEPOSIT":
      return { title: "รอจ่ายมัดจำเพื่อให้ร้านรับงาน", detail: shop, tone: "wait" };
    case "AWAITING_PROVIDER":
      return { title: "รอร้านยืนยันและนัดวัน", detail: siteT("จ่ายมัดจำแล้ว · {0}", shop), tone: "wait" };
    case "CONFIRMED":
      return {
        title: order.scheduledAt ? `ร้านนัดเข้างาน ${formatWhen(order.scheduledAt)}` : "ร้านยืนยันแล้ว",
        detail: order.scheduledAt ? shop : siteT("{0} จะแจ้งวันและเวลาอีกครั้ง", shop),
        tone: "info",
      };
    case "DONE":
      return { title: "ร้านทำงานเสร็จแล้ว รอคุณตรวจรับ", detail: shop, tone: "wait" };
    case "COMPLETED":
      return { title: "งานเสร็จสมบูรณ์", detail: siteT("ขอบคุณที่ใช้บริการ {0}", shop), tone: "good" };
    case "CANCELLED": {
      return {
        title: "คำสั่งนี้ถูกยกเลิก",
        detail: cancelledPaymentDetail(order.payments),
        tone: "bad",
      };
    }
  }
}

const EVENT_ROLE_LABEL = { CUSTOMER: "คุณ", PROVIDER: "ร้าน", ADMIN: "ทีมงาน", SYSTEM: "ระบบ" } as const;

export default async function OrderDetailPage({ params }: PageProps<"/orders/[id]">) {
  const siteT = await getSiteTranslation();
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrder(id, user);
  if (!order) notFound();
  if (order.viewerIs !== "CUSTOMER") redirect(`/provider/orders/${id}`);

  const stepIndex = orderStepIndex(order.status);
  const status = describe(order, siteT);
  const refundCases = order.status === "CANCELLED" ? await customerRefundCases(order.id, user.id) : [];
  const hasAction =
    order.status === "AWAITING_DEPOSIT" ||
    order.status === "DONE" ||
    (order.status === "COMPLETED" && order.review === null);

  // เส้นเวลา: ขั้นที่ยังไม่เกิด (ตัวแรก = ขั้นปัจจุบัน ตรงกับช่องที่เติมใน StatusLine)
  const upcoming = customerPending(order.status, {
    scheduledAt: order.scheduledAt,
    deposit: formatBaht(order.deposit, siteT.locale),
  }, siteT.locale);
  const trackEvents: TrackEvent[] = order.events.map((event) => ({
    id: event.id,
    title: event.title,
    note: event.note && ["จ่ายมัดจำแล้ว", "ร้านยืนยันคำสั่ง", "ลูกค้าตรวจรับงานแล้ว", "ลูกค้ายกเลิกคำสั่ง", "ร้านแจ้งว่างานเสร็จ"].includes(event.title)
      ? formatStoredSystemText(event.note, siteT.locale) : event.note || undefined,
    photoUrl: event.photoUrl,
    actor: siteT(EVENT_ROLE_LABEL[event.byRole]),
    time: formatShortDateTime(event.createdAt, siteT.locale),
  }));

  // สถานะที่แสดงทันทีหลังทำรายการสำเร็จ (ก่อนข้อมูลจริงจากเซิร์ฟเวอร์มาถึง ซึ่งจะเข้ามาแทนเอง)
  const shop = order.provider.name;
  const after = {
    deposit: {
      title: "รอร้านยืนยันและนัดวัน",
      detail: siteT("จ่ายมัดจำแล้ว · {0}", shop),
      tone: "wait" as const,
      steps: STEP_LABELS,
      step: 1,
    },
    complete: {
      title: "งานเสร็จสมบูรณ์",
      detail: siteT("ขอบคุณที่ใช้บริการ {0}", shop),
      tone: "good" as const,
      steps: STEP_LABELS,
      step: STEP_LABELS.length,
    },
  };

  return (
    <AppShell width="full">
      <OrderLive sig={order.status}>
        <PageHeader eyebrow={siteT("เลขที่ {0}", order.code)} title={orderTitle(order, siteT)} backHref="/orders" backLabel={siteT("งานของฉัน")} />

        {/* เดสก์ท็อป: การกระทำถัดไปอยู่ในแผงขวาที่ติดค้าง (ยอดเงิน ปุ่ม ร้าน) มือถือ: อยู่ใต้บรรทัดสถานะ */}
        <TwoColumn
          asideOn="hide"
          aside={
            <SidePanel>
              <div className="flex flex-col gap-5">
                <NextAction order={order} />
                {order.status !== "AWAITING_DEPOSIT" && order.status !== "DONE" ? (
                  <MoneyRows order={order} withTotal />
                ) : null}
                <div className="border-t border-border pt-4">
                  <ShopContact order={order} />
                </div>
              </div>
            </SidePanel>
          }
        >
          <Rise>
            <LiveStatusLine
              actual={{
                title: status.title,
                detail: status.detail,
                tone: status.tone,
                steps: stepIndex === null ? undefined : STEP_LABELS,
                step: stepIndex ?? undefined,
              }}
              after={after}
            >
              {/* ติดต่อร้านเมื่อกำลังรอ โดยไม่ซ้ำประโยคสถานะหรือแย่งจุดเด่นจากปุ่มชำระเงิน */}
              {order.status === "AWAITING_PROVIDER" || order.status === "CONFIRMED" ? (
                <div className="border-t border-border pt-4 lg:hidden">
                  <a
                    href={`tel:${order.provider.phone}`}
                    className={cn(buttonVariants({ variant: "outline", size: "xl" }), "w-full")}
                  >
                    <Phone aria-hidden="true" />{siteT("โทรหาร้าน")}</a>
                </div>
              ) : null}
            </LiveStatusLine>
            {order.scheduledAt && ["CONFIRMED", "DONE", "COMPLETED"].includes(order.status) ? <AppointmentTools orderId={order.id} summary={[
              `${order.title} · ${order.code}`,
              siteT("นัด {0}", formatWhen(order.scheduledAt, siteT.locale)),
              `ร้าน ${order.provider.name}`,
              `สถานที่ ${order.address}`,
              "โปรดตรวจวันนัดล่าสุดใน Saan หากมีการเลื่อนหรือยกเลิก",
            ].join("\n")} /> : null}
          </Rise>

          {hasAction || order.status === "AWAITING_PROVIDER" ? (
            <div className="mt-6 lg:hidden">
              <NextAction order={order} />
            </div>
          ) : null}

          {refundCases.length ? <section>
            <SectionTitle>{siteT("ติดตามเคสคืนเงินทดสอบ")}</SectionTitle>
            <p className="text-sm text-muted-foreground">{siteT("เป็นการทดสอบขั้นตอนเท่านั้น ยังไม่มีการคืนเงินจริง ยอดชำระเดิมยังคงเดิม")}</p>
            <ul className="mt-3 divide-y divide-border">{refundCases.map(entry => <li key={entry.id} className="py-3 text-base">{formatBaht(entry.amountMinor / 100, siteT.locale)} · {siteT(REFUND_CASE_LABELS[entry.status] ?? "รอตรวจสอบ")}</li>)}</ul>
          </section> : null}

          <OrderWorkspace
            messageCount={order.messages.length}
            overview={<>
          {order.review ? (
            <section>
              <SectionTitle>{siteT("รีวิวของคุณ")}</SectionTitle>
              <ReviewView review={order.review} />
            </section>
          ) : null}

          <section>
            <SectionTitle>{siteT("ติดตามงาน")}</SectionTitle>
            <TrackTimeline
              events={trackEvents}
              upcoming={upcoming}
              closed={order.status === "CANCELLED" ? "cancelled" : null}
            />
          </section>

          <OrderItems order={order} />
            </>}
            messages={
          <OrderChat
            orderId={order.id}
            messages={order.messages}
            disabled={order.status === "CANCELLED"}
            counterpartLabel="ร้าน"
            quickReplies={QUICK_REPLIES}
          />
            }
            details={<>
              <OrderDetails order={order} />
              <OrderPayments payments={order.payments} />
            </>}
          />
        </TwoColumn>
      </OrderLive>
    </AppShell>
  );
}

/** สิ่งที่ลูกค้าทำได้ต่อไป ตามสถานะ (ไม่มีข้อความสถานะซ้ำ: อยู่ใน StatusLine แล้ว) */
function NextAction({ order }: { order: OrderDetail }) {
  switch (order.status) {
    case "AWAITING_DEPOSIT":
      return (
        <div className="flex flex-col gap-3">
          <PayDepositPanel orderId={order.id} amount={order.deposit} isMock={IS_MOCK_PAYMENT} omiseTest={IS_OMISE_TEST_PAYMENT} />
          <div className="border-t border-border pt-3">
            <CancelOrderControl orderId={order.id} hasDeposit={false} />
          </div>
        </div>
      );
    case "AWAITING_PROVIDER":
      return <CancelOrderControl orderId={order.id} hasDeposit />;
    case "DONE":
      return <CompleteOrderPanel orderId={order.id} balance={order.balance} isMock={IS_MOCK_PAYMENT} omiseTest={IS_OMISE_TEST_PAYMENT} />;
    case "COMPLETED":
      return order.review === null ? <ReviewForm orderId={order.id} /> : null;
    default:
      return null;
  }
}
