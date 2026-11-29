"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCustomerLocale } from "@/components/customer-locale";
import { customerText } from "@/lib/customer-locale";
import { Button } from "@/components/ui/button";
import { InlineConfirm } from "@/app/request/inline-confirm";
import { acceptQuote, closeRequest } from "@/server/actions/customer";

/** เลือกร้านนี้: ปุ่มชาดเฉพาะใบที่แนะนำ ใบอื่นเป็นปุ่มขอบ (หน้านี้มีปุ่มชาดได้ปุ่มเดียว) */
export function AcceptQuoteButton({
  quoteId,
  variant = "outline",
}: {
  quoteId: string;
  variant?: "gold" | "outline";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const locale = useCustomerLocale();
  const t = (th: string, en: string) => customerText(locale, th, en);

  function accept() {
    startTransition(async () => {
      const res = await acceptQuote({ quoteId });
      if (!res.ok) {
        const message = res.error === "ใบเสนอราคานี้ใช้ไม่ได้แล้ว"
          ? "This quote is no longer available."
          : res.error === "ร้านนี้ไม่พร้อมรับงานในขณะนี้"
            ? "This shop cannot take the job right now."
            : "Could not accept the quote. Refresh the page and try again.";
        toast.error(t(res.error, message));
        return;
      }
      router.push(`/orders/${res.data.orderId}`);
    });
  }

  return (
    <Button type="button" variant={variant} size="xl" className="w-full" loading={pending} onClick={accept}>
      {t("เลือกร้านนี้", "Choose this shop")}
    </Button>
  );
}

export function CloseRequestButton({ requestId }: { requestId: string }) {
  const [pending, startTransition] = useTransition();
  const locale = useCustomerLocale();
  const t = (th: string, en: string) => customerText(locale, th, en);

  function close() {
    startTransition(async () => {
      const res = await closeRequest({ requestId });
      if (!res.ok) {
        toast.error(t(res.error, res.error === "คำขอนี้ปิดไปแล้ว"
          ? "This request is already closed."
          : "Could not close the request. Refresh the page and try again."));
        return;
      }
      toast.success(t("ปิดคำขอแล้ว", "Request closed."));
    });
  }

  return (
    <InlineConfirm
      triggerLabel={t("ปิดคำขอนี้", "Close this request")}
      question={t("ปิดคำขอนี้ใช่ไหม ร้านจะไม่เห็นคำขอนี้และไม่สามารถเสนอราคาได้อีก", "Close this request? Shops will no longer see it or be able to send quotes.")}
      confirmLabel={t("ปิดคำขอ", "Close request")}
      cancelLabel={t("ยกเลิก", "Keep request open")}
      pendingLabel={t("กำลังดำเนินการ", "Closing…")}
      confirmVariant="default"
      pending={pending}
      onConfirm={close}
    />
  );
}
