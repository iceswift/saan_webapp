import { LinkButton } from "@/components/link-button";
import { useSiteTranslation } from "#site-translation";

/** Refunds run through the durable finance operation workflow. */
export function RefundConfirm({ compact = false }: { orderId: string; compact?: boolean }) {
  const siteT = useSiteTranslation();
  return <LinkButton href="/admin/finance" variant="outline" size="xl" className={compact ? "px-4" : "w-full"}>{siteT("จัดการคืนเงิน")}</LinkButton>;
}
