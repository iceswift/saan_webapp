import { Chip } from "@/components/chip";
import { LinkButton } from "@/components/link-button";
import type { AreaCode } from "@/lib/constants";
import { customerArea, customerMoney, customerText, type CustomerLocale } from "@/lib/customer-locale";

/** คำตอบจากตัวช่วย /new ที่ส่งต่อมาทาง URL (ไม่มี = ผู้ใช้เข้ามาจากหน้าเลือกดูศาล) */
export type OrderParams = {
  area?: AreaCode;
  from?: string;
  place?: string;
  kind?: string;
  max?: string;
};

/** ลิงก์ไปหน้ายืนยันคำสั่งซื้อ: ส่งต่อคำตอบที่มี ส่วนที่ขาดจะถามต่อที่หน้านั้น (ปุ่มไม่เคยกดไม่ได้) */
export function checkoutHref(productId: string, areas: AreaCode[], p: OrderParams): string {
  const q = new URLSearchParams({ productId });
  const area = p.area ?? (areas.length === 1 ? areas[0] : undefined);
  if (area) q.set("area", area);
  if (p.place) q.set("place", p.place);
  if (p.kind) q.set("kind", p.kind);
  if (p.max) q.set("max", p.max);
  return `/new/checkout?${q.toString()}`;
}

function productHref(productId: string, p: OrderParams, area: AreaCode): string {
  const q = new URLSearchParams({ area });
  if (p.from) q.set("from", p.from);
  if (p.place) q.set("place", p.place);
  if (p.kind) q.set("kind", p.kind);
  if (p.max) q.set("max", p.max);
  return `/products/${productId}?${q.toString()}`;
}

/** บรรทัดเดียวบอกพื้นที่ติดตั้ง ("ติดตั้งที่ กรุงเทพฯ · เปลี่ยน") ไม่ถามซ้ำสิ่งที่ตัวช่วยถามไปแล้ว */
export function AreaRow({
  productId,
  areas,
  params,
  locale = "th",
}: {
  productId: string;
  areas: AreaCode[];
  params: OrderParams;
  locale?: CustomerLocale;
}) {
  if (areas.length === 0) {
    return <p className="text-base text-muted-foreground">{customerText(locale, "ร้านนี้ยังไม่ระบุพื้นที่ให้บริการ", "This shop has not listed its service areas")}</p>;
  }
  const area = params.area ?? (areas.length === 1 ? areas[0] : undefined);

  if (area && areas.length === 1) {
    return (
      <p className="text-base">
        <span className="text-muted-foreground">{customerText(locale, "ติดตั้งที่", "Installation in")}{" "}</span>
        <span className="font-medium">{customerArea(locale, area)}</span>
      </p>
    );
  }

  const chips = (
    <div role="group" aria-label={customerText(locale, "พื้นที่ติดตั้ง", "Installation area")} className="flex flex-wrap gap-2">
      {areas.map((code) => (
        <Chip key={code} href={productHref(productId, params, code)} active={code === area}>
          {customerArea(locale, code)}
        </Chip>
      ))}
    </div>
  );

  if (!area) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-base text-muted-foreground">{customerText(locale, "ติดตั้งที่", "Installation area")}</p>
        {chips}
      </div>
    );
  }

  return (
    <details className="group/area">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-base [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-muted-foreground">{customerText(locale, "ติดตั้งที่", "Installation in")}{" "}</span>
          <span className="font-medium">{customerArea(locale, area)}</span>
        </span>
        <span className="font-medium underline underline-offset-4">{customerText(locale, "เปลี่ยน", "Change")}</span>
      </summary>
      <div className="pt-2 pb-1">{chips}</div>
    </details>
  );
}

/** ปุ่มหลักนำด้วยราคา: ไปหน้ายืนยันคำสั่งซื้อเสมอ */
export function OrderCta({
  productId,
  areas,
  params,
  price,
  className,
  locale = "th",
}: {
  productId: string;
  areas: AreaCode[];
  params: OrderParams;
  price: number;
  className?: string;
  locale?: CustomerLocale;
}) {
  return (
    <LinkButton href={checkoutHref(productId, areas, params)} variant="gold" size="xl" className={className}>
      {customerText(locale, "สั่งตั้งศาล", "Order installation")} · {customerMoney(locale, price)}
    </LinkButton>
  );
}
