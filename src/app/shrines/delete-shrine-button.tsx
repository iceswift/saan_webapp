"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { InlineConfirm } from "@/app/request/inline-confirm";
import { deleteShrine } from "@/server/actions/customer";
import { useSiteTranslation } from "#site-translation";

/** ลบศาลแล้วกลับไปหน้ารายการศาล ใช้ในหน้ารายละเอียดศาล */
export function DeleteShrineButton({ shrineId, name }: { shrineId: string; name: string }) {
  const siteT = useSiteTranslation();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const res = await deleteShrine({ shrineId });
      if (!res.ok) {
        toast.error(siteT(res.error));
        return;
      }
      toast.success(siteT("ลบศาลแล้ว"));
      router.push("/shrines");
    });
  }

  return (
    <InlineConfirm
      triggerLabel={
        <>
          <Trash2 className="size-5" />{siteT("ลบศาลนี้")}</>
      }
      question={`ลบ ${name} ออกจากรายการใช่ไหม`}
      confirmLabel={siteT("ลบศาล")}
      pending={pending}
      onConfirm={remove}
    />
  );
}
