"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SoonBadge, SoonButton } from "@/components/coming-soon";
import { StatusLine } from "@/components/status-line";
import { Button } from "@/components/ui/button";
import { InlineConfirm } from "@/app/request/inline-confirm";
import type { VowStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { deleteVow, setVowStatus } from "@/server/actions/customer";
import { useSiteTranslation } from "#site-translation";

/** เส้นทางของรายการบน: บนไว้ แล้วรอผล เมื่อสมหวังจึงถึงเวลาแก้บน (เป็นเพียงบันทึกของผู้ใช้เอง) */
const STEPS = ["บนไว้", "สมหวัง", "แก้บนแล้ว"];
const STEP: Record<VowStatus, number> = { WAITING: 1, GRANTED: 2, FULFILLED: 3 };

export function VowActions({
  vowId,
  status,
  promise,
  updatedAt,
}: {
  vowId: string;
  status: VowStatus;
  promise: string;
  updatedAt: string;
}) {
  const siteT = useSiteTranslation();
  const [pending, startTransition] = useTransition();

  function move(next: VowStatus, doneMessage: string) {
    startTransition(async () => {
      const res = await setVowStatus({ vowId, status: next });
      if (!res.ok) {
        toast.error(siteT(res.error));
        return;
      }
      toast.success(siteT(doneMessage));
    });
  }

  if (status === "WAITING") {
    return (
      <StatusLine title={siteT("รอผล")} detail={siteT("กดเมื่อเรื่องที่ขอสำเร็จแล้ว")} steps={STEPS} step={STEP[status]} tone="wait">
        <Button
          type="button"
          variant="gold"
          size="xl"
          className="w-full"
          loading={pending}
          onClick={() => move("GRANTED", "บันทึกว่าสมหวังแล้ว")}
        >{siteT("สมหวังแล้ว")}</Button>
      </StatusLine>
    );
  }

  if (status === "GRANTED") {
    return (
      <div className="flex flex-col gap-4">
        <StatusLine
          title={siteT("สมหวังแล้ว ถึงเวลาแก้บน")}
          detail={siteT("สัญญาไว้: {0}", promise)}
          steps={STEPS}
          step={STEP[status]}
          tone="wait"
        >
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              variant="gold"
              size="xl"
              className="w-full"
              loading={pending}
              onClick={() => move("FULFILLED", "บันทึกว่าแก้บนเรียบร้อยแล้ว")}
            >{siteT("แก้บนเรียบร้อยแล้ว")}</Button>
            <Button
              type="button"
              variant="ghost"
              size="xl"
              className="w-full text-muted-foreground"
              disabled={pending}
              onClick={() => move("WAITING", "กลับไปรอผลแล้ว")}
            >{siteT("ยังไม่สมหวัง กลับไปรอผล")}</Button>
          </div>
        </StatusLine>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-sm text-muted-foreground">{siteT("บริการช่วยจัดของและแก้บนแทน")}<SoonBadge />
        </p>
      </div>
    );
  }

  return (
    <StatusLine
      title={siteT("แก้บนเรียบร้อยแล้ว")}
      detail={formatDate(updatedAt, siteT.locale)}
      steps={STEPS}
      step={STEP[status]}
      tone="good"
    >
      <SoonButton className="w-full" message={siteT("การบันทึกเป็นภาพกำลังจะเปิดใช้ ขอบคุณที่รอ")}>{siteT("บันทึกเป็นภาพ")}</SoonButton>
    </StatusLine>
  );
}

export function VowDeleteButton({ vowId }: { vowId: string }) {
  const siteT = useSiteTranslation();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const res = await deleteVow({ vowId });
      if (!res.ok) {
        toast.error(siteT(res.error));
        return;
      }
      router.push("/vows");
    });
  }

  return (
    <InlineConfirm
      triggerLabel={siteT("ลบรายการนี้")}
      question="ลบรายการนี้ออกจากสมุดบนใช่ไหม"
      confirmLabel={siteT("ลบรายการ")}
      pending={pending}
      onConfirm={remove}
    />
  );
}
