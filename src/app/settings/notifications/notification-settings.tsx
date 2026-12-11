"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ListGroup } from "@/components/list-group";
import { updateNotificationSettings } from "@/server/actions/settings";
import { ToggleRow } from "../toggle-row";
import { useSiteTranslation } from "#site-translation";

type Prefs = { notifyOrders: boolean; notifyQuotes: boolean; notifyVows: boolean };

/** สวิตช์การแจ้งเตือน บันทึกทันทีทุกครั้งที่แตะ และคืนค่าเดิมถ้าบันทึกไม่สำเร็จ */
export function NotificationSettings({ initial }: { initial: Prefs }) {
  const siteT = useSiteTranslation();
  const [prefs, setPrefs] = useState<Prefs>(initial);

  async function toggle(key: keyof Prefs) {
    const previous = prefs;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    const res = await updateNotificationSettings(next);
    if (!res.ok) {
      setPrefs(previous);
      toast.error(siteT(res.error));
    }
  }

  return (
    <ListGroup label={siteT("เลือกเรื่องที่อยากให้แจ้ง")}>
      <ToggleRow
        title={siteT("คำสั่งซื้อและงาน")}
        description={siteT("ร้านยืนยัน ความคืบหน้า งานเสร็จ ข้อความจากร้าน")}
        checked={prefs.notifyOrders}
        onToggle={() => toggle("notifyOrders")}
      />
      <ToggleRow
        title={siteT("ใบเสนอราคา")}
        description={siteT("เมื่อร้านส่งใบเสนอราคาให้คำขอของคุณ")}
        checked={prefs.notifyQuotes}
        onToggle={() => toggle("notifyQuotes")}
      />
      <ToggleRow
        title={siteT("สมุดบน")}
        description={siteT("เตือนตามวันที่คุณตั้งไว้")}
        checked={prefs.notifyVows}
        onToggle={() => toggle("notifyVows")}
      />
    </ListGroup>
  );
}
