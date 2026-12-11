import type { Metadata } from "next";
import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { SidePanel, TwoColumn } from "@/components/page-layout";
import { Price } from "@/components/price";
import { Rating } from "@/components/rating";
import { Rise } from "@/components/rise";
import { Stepper } from "@/components/stepper";
import { TrustNote } from "@/components/trust-note";
import { ExpandableMap } from "@/components/map/expandable-map";
import { MapView } from "@/components/map/map-view";
import { Monogram, ShrineImage } from "@/components/visuals";
import { Reveal } from "@/components/reveal";
import { ImageRail } from "@/components/image-rail";
import { ProductCard } from "@/components/product-card";
import { ORDER_FLOW_STEPS } from "@/app/orders/display";
import { firstValue, pickCode } from "@/app/new/options";
import { PackageRow, RatingBreakdown, ReviewItem, monogramName } from "@/app/shops/public-parts";
import { AREA_CODES, DEPOSIT_RATE } from "@/lib/constants";
import { customerArea, customerDistance, customerMoney, customerShrineKind, customerText } from "@/lib/customer-locale";
import { browseReturn } from "@/lib/browse-return";
import { distanceKm, isInThailand } from "@/lib/geo";
import { getCustomerLocale } from "@/server/customer-locale";
import { getProduct, getPublicProvider } from "@/server/queries";
import { AreaRow, OrderCta, checkoutHref, type OrderParams } from "./order-panel";
import { PriceBar } from "./price-bar";
import { ProductActions } from "./product-actions";
import { getSiteTranslation } from "@/server/site-translation";


const ENGLISH_ORDER_FLOW_STEPS = [
  { label: "Pay a deposit", description: "Pay the first instalment so the shop can accept the order." },
  { label: "Shop confirms", description: "The shop accepts the order and schedules the work." },
  { label: "Shop does the work", description: "The shop arrives at the scheduled time." },
  { label: "Accept the work", description: "Check the completed work and pay the remaining balance." },
];

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const [locale, product] = await Promise.all([getCustomerLocale(), getProduct(id)]);
  if (!product) return { title: customerText(locale, "ไม่พบศาลนี้", "Shrine not found") };
  const title = product.name;
  const kind = customerShrineKind(locale, product.kind);
  const price = customerMoney(locale, product.price);
  const summary = customerText(locale, `${kind} จากร้าน ${product.provider.name} ราคา ${price}`, `${kind} from ${product.provider.name} · ${price}`);
  const description = `${summary}${product.description ? ` · ${product.description.trim().slice(0, 100)}` : ""}`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", ...(product.imageUrl ? { images: [product.imageUrl] } : {}) },
    twitter: {
      card: product.imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
    },
  };
}

export default async function ProductPage({ params, searchParams }: PageProps<"/products/[id]">) {
  const siteT = await getSiteTranslation();
  const { id } = await params;
  const [sp, locale, product] = await Promise.all([searchParams, getCustomerLocale(), getProduct(id)]);
  if (!product) notFound();
  const text = (thai: string, english: string) => customerText(locale, thai, english);

  const { provider } = product;
  const shop = await getPublicProvider(provider.id);
  const allReviews = shop?.reviews ?? [];
  const reviews = allReviews.slice(0, 3);
  // ดีไซน์อื่นของร้านเดียวกัน (เฉพาะที่เปิดขายอยู่ ไม่รวมศาลนี้) สูงสุด 4 ใบ
  const moreFromShop = (shop?.products ?? []).filter((p) => p.id !== product.id).slice(0, 4);
  // รูปจริงของศาล: ตอนนี้มีรูปเดียว (imageUrl) ไม่มี = ภาพวาดประกอบ ไม่ปลอมรูปเพิ่ม
  const images = product.imageUrl ? [product.imageUrl] : [];

  // คำตอบจากตัวช่วย /new ที่ส่งต่อมาทาง URL ใช้เฉพาะพื้นที่ที่ร้านให้บริการจริง
  const areaParam = pickCode(firstValue(sp.area), AREA_CODES);
  const returnToBrowse = browseReturn(firstValue(sp.from));
  const orderParams: OrderParams = {
    from: returnToBrowse,
    area: areaParam && provider.areas.includes(areaParam) ? areaParam : undefined,
    place: firstValue(sp.place),
    kind: firstValue(sp.kind),
    max: firstValue(sp.max),
  };

  // ระยะจากตำแหน่งของลูกค้า (?near=lat,lng ปัดแล้วจากหน้าเลือกดูศาล)
  const nearRaw = firstValue(sp.near);
  const nearMatch = nearRaw && /^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/.test(nearRaw) ? nearRaw.split(",").map(Number) : null;
  const near = nearMatch && isInThailand({ lat: nearMatch[0], lng: nearMatch[1] }) ? { lat: nearMatch[0], lng: nearMatch[1] } : null;
  const distance = near && provider.location ? distanceKm(provider.location, near) : null;
  const outOfRadius =
    distance !== null && provider.serviceRadiusKm !== null && distance > provider.serviceRadiusKm;
  // ตำแหน่งร้านที่แสดงต้องเป็นค่าโดยประมาณ (ปัด 3 ตำแหน่ง ≈ 100 เมตร)
  const nearParam = near ? `${near.lat.toFixed(2)},${near.lng.toFixed(2)}` : undefined;
  const shopPoint = provider.location
    ? {
        lat: Math.round(provider.location.lat * 1000) / 1000,
        lng: Math.round(provider.location.lng * 1000) / 1000,
      }
    : null;

  return (
    <AppShell
      width="full"
      desktopFooter="hide"
      footer={
        <OrderCta
          productId={product.id}
          areas={provider.areas}
          params={orderParams}
          price={product.price}
          locale={locale}
          className="w-full"
        />
      }
    >
      <PageHeader title={product.name} backHref={returnToBrowse ?? "/browse"} backAriaLabel={text("ย้อนกลับ", "Go back")} backLabel={returnToBrowse ? text("กลับไปผลการค้นหา", "Back to search results") : text("เลือกดูศาล", "Browse shrines")} />

      <TwoColumn
        asideOn="hide"
        aside={
          <SidePanel>
            <Price amount={product.price} size="xl" emphasis locale={locale} />
            <p className="mt-1 text-sm text-muted-foreground">{text("ค่าศาล ยังไม่รวมพิธีและบริการเสริม", "Shrine price excludes ceremonies and optional services")}</p>
            <div className="mt-5 border-t border-border pt-2">
              <AreaRow productId={product.id} areas={provider.areas} params={orderParams} locale={locale} />
            </div>
            <div id="product-order-cta" className="mt-4">
              <OrderCta
                productId={product.id}
                areas={provider.areas}
                params={orderParams}
                price={product.price}
                locale={locale}
                className="w-full"
              />
            </div>
            <TrustNote locale={locale} items={["deposit", "cancel"]} className="mt-5" />
          </SidePanel>
        }
      >
        <Rise>
          <div className="-mx-5 sm:-mx-8 lg:mx-0">
            <ImageRail
              images={images}
              alt={product.name}
              transitionName={`product-${product.id}`}
              locale={locale}
              className="aspect-4/3 w-full [--arch-r:7rem] lg:aspect-[16/10] lg:rounded-b-lg lg:[--arch-r:12rem]"
              fallback={
                <ShrineImage
                  src={null}
                  alt={product.name}
                  kind={product.kind}
                  seed={product.id}
                  arch
                  flush
                  showCaption
                  caption={text("ภาพประกอบ", "Illustration")}
                  className="size-full"
                />
              }
            />
          </div>
        </Rise>

        {/* กลุ่มปุ่มเดียวใต้รูป: บันทึก · แชร์ · LINE · ดูตำแหน่งร้าน */}
        <Rise i={1}>
          <ProductActions
            productId={product.id}
            productName={product.name}
            shareTitle={text(`${product.name} จากร้าน ${provider.name}`, `${product.name} from ${provider.name}`)}
            locale={locale}
            hasMap={Boolean(shopPoint)}
            className="mt-4"
          />
        </Rise>

        {/* มือถือ: ราคา พื้นที่ และคำมั่นอยู่ใต้รูป (เดสก์ท็อปอยู่ในแผงด้านข้าง) */}
        <Rise i={2}>
          <div className="mt-6 flex flex-col gap-4 lg:hidden">
            <div>
              <Price amount={product.price} size="xl" emphasis locale={locale} />
              <p className="mt-1 text-sm text-muted-foreground">{text("ค่าศาล ยังไม่รวมพิธีและบริการเสริม", "Shrine price excludes ceremonies and optional services")}</p>
            </div>
            <div className="border-y border-border">
              <AreaRow productId={product.id} areas={provider.areas} params={orderParams} locale={locale} />
            </div>
            <TrustNote locale={locale} items={["deposit", "cancel"]} />
          </div>
        </Rise>

        <nav aria-label={text("ข้อมูลสินค้า", "Product information")} className="mt-6 flex flex-wrap gap-2 border-y border-border py-3">
          {[
            ...(product.description ? [["product-description", text("รายละเอียดศาล", "Shrine details")]] : []),
            ["product-cost", text("ราคาและสิ่งที่ควรรู้", "Price and ordering details")],
            ...(product.packages.length ? [["product-extras", text("บริการเสริม", "Optional services")]] : []),
            ["product-shop", text("ร้านผู้ให้บริการ", "Shop")],
            ...(reviews.length ? [["product-reviews", text("รีวิวร้าน", "Shop reviews")]] : []),
          ].map(([id, label]) => <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted">{siteT.text(label)}</a>)}
        </nav>

        <section id="product-cost" className="mt-6 scroll-mt-[calc(var(--site-header-h)+1rem)]">
          <SectionTitle>{text("ราคาและสิ่งที่ควรรู้", "Price and ordering details")}</SectionTitle>
          <ListGroup bare>
            <ListRow title={text("ค่าตัวศาล", "Shrine price")} meta={text("ราคานี้ยังไม่รวมพิธีและบริการเสริม", "Ceremonies and optional services are priced separately")} trailing={<Price amount={product.price} locale={locale} />} />
            <ListRow title={text("บริการเสริมเลือกได้", "Optional services")} meta={product.packages.length ? text("ดูรายการและราคาแยกด้านล่าง แล้วเลือกในขั้นตอนจอง", "See the services and prices below, then choose at checkout") : text("ร้านนี้ยังไม่มีรายการบริการเสริมให้เลือกในระบบ", "This shop has not listed any optional services")} trailing={null} />
            <ListRow title={text("ยืนยันรายละเอียดก่อนสั่ง", "Confirm the details before ordering")} meta={text("สอบถามขนาด วัสดุ สิ่งที่รวมในราคา และค่าเดินทางหรือขนส่งกับร้าน", "Ask the shop about dimensions, materials, inclusions and travel or delivery fees")} trailing={null} />
          </ListGroup>
        </section>

        <Rise i={3}>
          <dl className="mt-6 divide-y divide-border border-y border-border lg:mt-8">
            {[
              { label: text("ประเภทศาล", "Shrine type"), value: customerShrineKind(locale, product.kind) },
              {
                label: text("พื้นที่บริการ", "Service areas"),
                value:
                  provider.areas.length > 0
                    ? provider.areas.map((code) => customerArea(locale, code)).join(" · ")
                    : text("ยังไม่ระบุ", "Unspecified"),
              },
              { label: text("มัดจำ", "Deposit"), value: text(`${Math.round(DEPOSIT_RATE * 100)}% ของยอดรวม`, `${Math.round(DEPOSIT_RATE * 100)}% of the total`) },
              ...(distance !== null
                ? [
                    {
                      label: text("ระยะจากคุณ", "Distance from you"),
                      value: outOfRadius
                        ? text(`ห่าง${customerDistance(locale, distance)} (นอกรัศมีบริการ)`, `${customerDistance(locale, distance)} (outside the service radius)`)
                        : text(`ห่าง${customerDistance(locale, distance)}`, customerDistance(locale, distance)),
                    },
                  ]
                : []),
            ].map((fact) => (
              <div
                key={fact.label}
                className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-x-5 py-3.5 sm:grid-cols-[9rem_minmax(0,1fr)]"
              >
                <dt className="text-base text-muted-foreground">{siteT.text(fact.label)}</dt>
                <dd className="text-base leading-relaxed font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Rise>

        {product.description ? (
          <section id="product-description" className="scroll-mt-[calc(var(--site-header-h)+1rem)]"><Reveal>
            <SectionTitle>{text("เกี่ยวกับศาลนี้", "About this shrine")}</SectionTitle>
            <p className="max-w-3xl text-base leading-relaxed whitespace-pre-line">{product.description}</p>
          </Reveal></section>
        ) : null}

        <section id="product-shop" className="scroll-mt-[calc(var(--site-header-h)+1rem)]"><Reveal>
          <SectionTitle>{text("ร้านผู้ให้บริการ", "Shop")}</SectionTitle>
          <ListGroup bare>
            <ListRow
              href={`/shops/${provider.id}`}
              thumb={
                <ViewTransition name={`shop-${provider.id}`} share="morph-mark" default="none">
                  <Monogram name={monogramName(provider.name)} size="md" />
                </ViewTransition>
              }
              title={provider.name}
              meta={
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    {text("ตรวจสอบแล้ว", "Verified")}
                  </span>
                  {provider.reviewCount > 0 ? (
                    <Rating value={provider.rating} count={provider.reviewCount} size="sm" locale={locale} />
                  ) : null}
                </span>
              }
            />
          </ListGroup>
        </Reveal></section>

        {shopPoint ? (
          <section id="shop-map" className="mt-3 scroll-mt-[calc(var(--site-header-h)+1rem)]">
            <ExpandableMap title={text("ดูตำแหน่งร้าน", "View shop location")} hint={text("ตำแหน่งโดยประมาณและพื้นที่ที่ร้านรับงาน", "Approximate location and service area")}>
              <MapView
                markers={[{ ...shopPoint, tone: "shop", label: provider.name }]}
                radiusKm={provider.serviceRadiusKm}
                height="16rem"
                ariaLabel={text(`แผนที่ตำแหน่งโดยประมาณของ ${provider.name}`, `Approximate location of ${provider.name}`)}
                description={
                  provider.serviceRadiusKm
                    ? text(`ร้านรับงานในรัศมี ${provider.serviceRadiusKm} กิโลเมตรจากที่ตั้งร้าน`, `The shop serves locations within ${provider.serviceRadiusKm} km of its address`)
                    : undefined
                }
              />
            </ExpandableMap>
          </section>
        ) : null}

        {product.packages.length > 0 ? (
          <section id="product-extras" className="scroll-mt-[calc(var(--site-header-h)+1rem)]"><Reveal>
            <SectionTitle description={text("เลือกเพิ่มเติมได้ในขั้นตอนสั่งซื้อ", "Choose extra services at checkout")}>{text("บริการเสริม", "Optional services")}</SectionTitle>
            <ListGroup bare>
              {product.packages.map((pkg) => (
                <PackageRow key={pkg.id} pkg={pkg} locale={locale} />
              ))}
            </ListGroup>
          </Reveal></section>
        ) : null}

        {reviews.length > 0 ? (
          <section id="product-reviews" className="scroll-mt-[calc(var(--site-header-h)+1rem)]"><Reveal>
            <SectionTitle
              action={
                <Link
                  href={`/shops/${provider.id}`}
                  className="inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4"
                >
                  {text("ดูทั้งหมด", "View all reviews")}
                </Link>
              }
            >
              {text("รีวิวร้าน", "Shop reviews")}
            </SectionTitle>
            <RatingBreakdown
              reviews={allReviews}
              average={provider.rating}
              total={provider.reviewCount}
              locale={locale}
            />
            <ul className="mt-4 divide-y divide-border border-t border-border">
              {reviews.map((review, index) => (
                <ReviewItem key={`${review.createdAt}-${index}`} review={review} locale={locale} />
              ))}
            </ul>
          </Reveal></section>
        ) : null}

        <Reveal className="mt-8 border-y border-border lg:mt-10">
          <details className="group/flow">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium [&::-webkit-details-marker]:hidden">
              {text("หลังสั่งซื้อมีขั้นตอนอะไรบ้าง", "What happens after you order?")}
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-soft group-open/flow:rotate-180"
              />
            </summary>
            <div className="pt-2 pb-5">
              <Stepper steps={locale === "en" ? ENGLISH_ORDER_FLOW_STEPS : [...ORDER_FLOW_STEPS]} current={0} orientation="vertical" info />
            </div>
          </details>
        </Reveal>

        {moreFromShop.length > 0 ? (
          <Reveal as="section">
            <SectionTitle>{text("ดีไซน์อื่นจากร้านนี้", "More designs from this shop")}</SectionTitle>
            <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-4 lg:px-0">
              {moreFromShop.map((p) => (
                <li key={p.id} className="w-44 shrink-0 snap-start lg:w-56">
                  <ProductCard product={p} near={nearParam} locale={locale} />
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </TwoColumn>

      <PriceBar
        targetId="product-order-cta"
        name={product.name}
        kind={product.kind}
        imageUrl={product.imageUrl}
        price={product.price}
        href={checkoutHref(product.id, provider.areas, orderParams)}
        locale={locale}
      />
    </AppShell>
  );
}
