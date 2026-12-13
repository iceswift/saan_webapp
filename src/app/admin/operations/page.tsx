import type { Metadata } from "next";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { LinkButton } from "@/components/link-button";
import { Notice } from "@/components/notice";
import { requireRole } from "@/server/auth";
import { db } from "@/server/db";
import { healthState, readHealth } from "@/server/operations-health";
import { formatDateTime, formatBaht } from "@/lib/format";
import { launchConfiguration } from "@/server/launch-config";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("ตรวจสอบระบบการเงิน") };
}
const labels = { good: "ทำงานปกติ", missing: "ยังไม่มีข้อมูลยืนยัน", stale: "ข้อมูลเก่า ต้องตรวจสอบ", failed: "ตรวจพบข้อผิดพลาด" };
const kinds: Record<string,string> = { PAYOUT: "จ่ายร้าน", REFUND: "คืนเงิน", PAYMENT_DEPOSIT: "รับมัดจำ", PAYMENT_BALANCE: "รับยอดคงเหลือ" };
async function snapshot() {
  const queue = { OR: [
    { status: { in: ["UNKNOWN", "ACTION_REQUIRED"] } },
    { status: { in: ["PENDING", "PROCESSING"] }, createdAt: { lt: new Date(Date.now() - 30 * 60_000) } },
  ] };
  const [worker, backup, [count, operations]] = await Promise.all([
    readHealth("worker"), readHealth("backup"),
    db.$transaction([
      db.moneyOperation.count({ where: queue }),
      db.moneyOperation.findMany({ where: queue, orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: 50, include: { order: { select: { code: true } } } }),
    ], { isolationLevel: "Serializable" }),
  ]);
  return { worker, backup, count, operations };
}
export default async function OperationsPage() {
  const siteT = await getSiteTranslation();
  await requireRole("ADMIN", "/admin/operations");
  const { worker, backup, count, operations } = await snapshot();
  const mockOnly = process.env.PAYMENT_PROVIDER === "mock" && process.env.PAYMENT_RECONCILIATION_ENABLED !== "true";
  const readiness = launchConfiguration();
  const readinessLabels = { configured: "ตั้งค่าแล้ว ยังต้องตรวจยืนยัน", missing: "ยังไม่ได้ตั้งค่า", blocked: "ยังไม่เปิดใช้งาน", invalid: "ต้องแก้ไขการตั้งค่า" };
  return <AppShell width="reading">
    <PageHeader title={siteT("ตรวจสอบระบบการเงิน")} backHref="/admin/finance" />
    <ListGroup label={siteT("สถานะระบบ")}>
      <ListRow title={siteT("ตัวตรวจผลชำระเงิน · {0}", process.env.PAYMENT_RECONCILIATION_ENABLED === "true" ? siteT(labels[healthState(worker, 5 * 60_000)]) : siteT("ยังไม่เปิดใช้งาน"))} meta={mockOnly ? siteT("ใช้การชำระเงินจำลอง ไม่มีการตรวจผลจากธนาคาร") : worker ? siteT("ตรวจล่าสุด {0}", formatDateTime(new Date(worker.checkedAt), siteT.locale)) : siteT("ยังยืนยันการทำงานของตัวตรวจผลไม่ได้")} />
      <ListRow title={siteT("สำรองข้อมูล · {0}", siteT(labels[healthState(backup, 30 * 60 * 60_000)]))} meta={backup?.lastSuccessAt ? siteT("สำเร็จล่าสุด {0}", formatDateTime(new Date(backup.lastSuccessAt), siteT.locale)) : process.env.K_SERVICE ? siteT("ตรวจสอบผลสำรองข้อมูลใน Cloud SQL แยกจากระบบสำรองของแอป") : siteT("ยังไม่มีผลสำรองข้อมูลที่ยืนยันสำเร็จ")} />
    </ListGroup>
    <p className="mt-4 text-sm text-muted-foreground">{siteT("สถานะ ณ เวลาเปิดหน้า โหลดหน้าใหม่เพื่อดูข้อมูลล่าสุด ตัวตรวจผลเงียบเกิน 5 นาทีหรือสำรองข้อมูลเกิน 30 ชั่วโมงจะแสดงให้ตรวจสอบ")}</p>
    <SectionTitle>{siteT("รายการที่ต้องตรวจสอบ") + " "}{count > 0 ? siteT("({0} รายการรอตรวจผลหรือดำเนินการ)", count) : ""}</SectionTitle>
    {count > operations.length && <p>{siteT("แสดง {0} รายการแรกจาก {1} รายการ", operations.length, count)}</p>}
    <Notice tone="amber">{siteT("รายการรอตรวจผลต้องค้นหารายการเดิมก่อน ห้ามส่งรับชำระหรือโอนซ้ำ รายการคืนเงินที่ต้องดำเนินการยังไม่ถือว่าคืนสำเร็จ")}</Notice>
    <div className="mt-4"><ListGroup label={siteT("รายการเงินที่ต้องตรวจสอบ")}>
      {operations.length ? operations.map(op => <ListRow key={op.id} href="/admin/finance" title={`${op.order.code} · ${siteT(kinds[op.kind] ?? "รายการเงิน")} · ${formatBaht(op.amountMinor / 100, siteT.locale)}`} meta={siteT("{0} · เริ่ม {1}", siteT(op.status === "ACTION_REQUIRED" ? "ต้องดำเนินการ" : op.status === "UNKNOWN" ? "ยังยืนยันผลไม่ได้" : "รอผลเกิน 30 นาที"), formatDateTime(op.createdAt, siteT.locale))} />) : <ListRow title={siteT("ไม่มีรายการที่เข้าเงื่อนไขต้องตรวจสอบ")} />}
    </ListGroup></div>
    <p className="mt-4 text-sm text-muted-foreground">{siteT("แสดงสูงสุด 50 รายการเก่าสุด การแจ้งเตือนแสดงในหน้านี้ ยังไม่มีการส่งข้อความออกภายนอก สำรองข้อมูลยังอยู่บนเครื่องเดียวกับระบบ")}</p>
    <LinkButton className="mt-6" href="/admin/finance" variant="outline" size="xl">{siteT("ดูรายการการเงิน")}</LinkButton>
    <SectionTitle>{siteT("ก่อนเปิดใช้งานจริง")}</SectionTitle>
    <p className="mb-4 text-base text-muted-foreground">{siteT("ระบบยังไม่พร้อมเปิดสาธารณะ รายการนี้ตรวจการตั้งค่า ไม่ใช่การรับรองว่าบริการภายนอกใช้งานได้แล้ว")}</p>
    <ListGroup label={siteT("ความพร้อมเปิดใช้งานจริง")}>{readiness.checks.map(check => <ListRow key={check.id} title={`${siteT(check.title)} · ${siteT(readinessLabels[check.state])}`} meta={siteT(check.detail)} />)}</ListGroup>
  </AppShell>;
}
