"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { InlineConfirm } from "@/app/request/inline-confirm";
import { logoutEverywhere } from "@/server/actions/settings";
import { useSiteTranslation } from "#site-translation";

export function LogoutEverywhere() {
  const siteT = useSiteTranslation();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOutAll() {
    startTransition(async () => {
      const res = await logoutEverywhere();
      if (!res.ok) {
        toast.error(siteT(res.error));
        return;
      }
      router.replace("/");
    });
  }

  return (
    <InlineConfirm
      triggerLabel={siteT("ออกจากระบบทุกอุปกรณ์")}
      question="ทุกอุปกรณ์รวมถึงเครื่องนี้จะต้องเข้าสู่ระบบใหม่"
      confirmLabel={siteT("ออกจากระบบทุกอุปกรณ์")}
      confirmVariant="default"
      pending={pending}
      onConfirm={signOutAll}
    />
  );
}
