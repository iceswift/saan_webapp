import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { Notice } from "@/components/notice";
import { Reveal } from "@/components/reveal";
import { LinkButton } from "@/components/link-button";
import { EmptyState } from "@/components/visuals";
import { formatBaht } from "@/lib/format";
import { salesMonth } from "@/lib/sales-month";
import { requireUser } from "@/server/auth";
import { getShopSalesSummary, listFinanceOrders } from "@/server/finance";
import { IS_MOCK_PAYMENT } from "@/server/integrations";
import { getMyProvider } from "@/server/queries";

export const metadata: Metadata = { title: "การเงินร้าน" };

export default async function ProviderFinancePage({ searchParams }: PageProps<"/provider/finance">) {
  const user = await requireUser("/provider/finance");
  const provider = await getMyProvider(user.id);
  if (!provider) redirect("/provider");
  const rawMonth = (await searchParams).month;
  const period = salesMonth(typeof rawMonth === "string" ? rawMonth : undefined);
  const [orders, summary] = await Promise.all([
    listFinanceOrders(user, provider.id),
    getShopSalesSummary(user.id, period.start, period.end),
  ]);
  const monthLabel = new Intl.DateTimeFormat("th-TH", {
    month: "long", year: "numeric", timeZone: "Asia/Bangkok",
  }).format(period.start);
  const paid = orders.reduce((sum, order) => sum + order.operations.filter((operation) => operation.kind === "PAYOUT" && operation.status === "SUCCEEDED").reduce((amount, operation) => amount + (order.payout?.bankNetMinor ?? operation.amountMinor) / 100, 0), 0);
  const payable = orders.filter((order) => order.status === "COMPLETED").reduce((sum, order) => sum + order.payable, 0);
  return (
    <AppShell width="reading">
      <PageHeader title="การเงินร้าน" backHref="/provider" />
      <Notice tone="amber">
        {IS_MOCK_PAYMENT ? "โหมดทดสอบ ยังไม่มีการโอนเงินจริงให้ร้าน ยอดทั้งหมดใช้ทดสอบระบบเท่านั้น" : "ยังไม่เปิดใช้งานการจ่ายให้ร้านผ่านผู้ให้บริการเงินจริง"}
      </Notice>
      <section aria-labelledby="sales-heading" className="mt-6">
        <h2 id="sales-heading" className="font-display text-xl font-medium">สรุปยอดขายรายเดือน</h2>
        <nav aria-label="เลือกเดือนยอดขาย" className="mt-3 flex flex-wrap items-center gap-2">
          {period.previous ? <LinkButton href={`?month=${period.previous}`} variant="outline" size="xl">เดือนก่อน</LinkButton> : null}
          <span className="min-w-28 text-center font-medium">{monthLabel}</span>
          {period.next ? <LinkButton href={`?month=${period.next}`} variant="outline" size="xl">เดือนถัดไป</LinkButton> : null}
        </nav>
        <dl className="mt-3 grid gap-4 border-y border-border py-4 sm:grid-cols-3">
          <div><dt>คำสั่งซื้อทั้งหมด</dt><dd className="numeric mt-1 text-xl">{summary.orders}</dd></div>
          <div><dt>งานที่ตรวจรับแล้ว</dt><dd className="numeric mt-1 text-xl">{summary.completed}</dd></div>
          <div><dt>มูลค่างานที่ตรวจรับแล้ว</dt><dd className="numeric mt-1 text-xl">{formatBaht(summary.sales)}</dd></div>
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">นับตามวันที่สั่งซื้อในเวลาไทย มูลค่ายอดขายรวมเฉพาะงานที่ลูกค้าตรวจรับแล้ว ก่อนหักค่าธรรมเนียม</p>
      </section>
      <dl className="mt-6 grid grid-cols-2 gap-6 border-y border-border py-5">
        <div><dt className="text-sm text-muted-foreground">ยอดรอจ่ายจากงานที่ตรวจรับแล้ว</dt><dd className="numeric mt-2 font-display text-2xl font-normal">{formatBaht(payable)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">ยอดจ่ายสำเร็จในรายการที่แสดง</dt><dd className="numeric mt-2 font-display text-2xl font-normal">{formatBaht(paid)}</dd></div>
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">แสดงสูงสุด 100 คำสั่งล่าสุด ยอดรับชำระแสดงก่อนหักค่าใช้จ่าย ยอดจ่ายสำเร็จของ Omise แสดงสุทธิหลังหักค่าใช้จ่ายตามรายการทดสอบ ยังไม่ได้กำหนดนโยบายค่าธรรมเนียมสำหรับเงินจริง</p>
      <SectionTitle>รายการคำสั่งซื้อ</SectionTitle>
      {orders.length === 0 ? <EmptyState art="bell" title="ยังไม่มีรายการการเงินของร้าน" action={<LinkButton href="/provider" variant="outline" size="xl">กลับไปดูงานของร้าน</LinkButton>} /> : null}
      <div className={orders.length > 0 ? "divide-y divide-border border-y border-border" : undefined}>
        {orders.map((order) => (
          <Reveal key={order.id} as="article" className="py-5">
            <Link href={`/provider/orders/${order.id}`} className="inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4">{order.code}</Link>
            <dl className="mt-2 grid gap-3 sm:grid-cols-3">
              {[["รับชำระสุทธิหลังคืนเงิน", order.paid], ["คืนให้ลูกค้าแล้ว", order.refunded], ["ยอดรอจ่ายให้ร้าน", order.payable]].map(([label, amount]) => (
                <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="numeric mt-1 text-base">{formatBaht(Number(amount))}</dd></div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-muted-foreground">{order.payoutStatus === "SUCCEEDED" ? "จ่ายให้ร้านสำเร็จ" : order.payoutStatus === "FAILED" ? "จ่ายให้ร้านไม่สำเร็จ ทีมงานต้องตรวจสอบ" : ["PROCESSING", "PENDING", "UNKNOWN"].includes(order.payoutStatus) ? "รายการจ่ายให้ร้านรอตรวจสอบผล" : order.status === "COMPLETED" ? "รอดำเนินการจ่ายให้ร้าน" : "ยังไม่มียอดจ่ายให้ร้าน"}</p>
            {order.payout?<p className="mt-2 text-sm text-muted-foreground">รายการ Omise ทดสอบ · ค่ารับชำระ {formatBaht(order.payout.collectionFeeMinor/100)} · ค่าโอน {order.payout.transferFeeMinor===null?"รอยืนยัน":formatBaht(order.payout.transferFeeMinor/100)} · ยอดสุทธิ {order.payout.bankNetMinor===null?"รอยืนยัน":formatBaht(order.payout.bankNetMinor/100)} · ไม่มีการโอนเงินจริง</p>:null}
          </Reveal>
        ))}
      </div>
    </AppShell>
  );
}
