import { AppShell } from "@/components/app-shell";
import { HeaderSkeleton, ProductGridSkeleton } from "@/components/skeletons";
import { useSiteTranslation } from "#site-translation";

/** โครงรอโหลดของหน้าผลลัพธ์จากตัวช่วย: หัวเรื่องและตารางศาล */
export default function NewProductsLoading() {
  const siteT = useSiteTranslation();
  return (
    <AppShell width="full">
      <div aria-busy="true" aria-label={siteT("กำลังโหลด")}>
        <HeaderSkeleton />
        <ProductGridSkeleton />
      </div>
    </AppShell>
  );
}
