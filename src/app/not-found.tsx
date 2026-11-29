import { AppShell } from "@/components/app-shell";
import { LinkButton } from "@/components/link-button";
import { EmptyState } from "@/components/visuals";
import { customerText } from "@/lib/customer-locale";
import { getCustomerLocale } from "@/server/customer-locale";

export default async function NotFound() {
  const locale = await getCustomerLocale();
  return (
    <AppShell width="narrow">
      <div className="pt-10 lg:flex lg:min-h-[calc(100dvh-var(--site-header-h)-14rem)] lg:items-center lg:justify-center lg:pt-0">
        <EmptyState
          art="search"
          title={customerText(locale, "ไม่พบหน้านี้", "Page not found")}
          description={customerText(locale, "ลิงก์อาจไม่ถูกต้อง หรือรายการนี้ถูกลบไปแล้ว", "The link may be incorrect or the item may have been removed.")}
          action={<LinkButton href="/">{customerText(locale, "กลับหน้าแรก", "Back to home")}</LinkButton>}
        />
      </div>
    </AppShell>
  );
}
