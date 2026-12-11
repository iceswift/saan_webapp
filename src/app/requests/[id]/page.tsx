import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { LinkButton } from "@/components/link-button";
import { Price } from "@/components/price";
import { Rating } from "@/components/rating";
import { Rise } from "@/components/rise";
import { StatusLine } from "@/components/status-line";
import { TonePill } from "@/components/status-badge";
import { ExpandableMap } from "@/components/map/expandable-map";
import { MapView } from "@/components/map/map-view";
import { SidePanel, TwoColumn } from "@/components/page-layout";
import { EmptyState, Monogram } from "@/components/visuals";
import { cn } from "@/lib/utils";
import { DEPOSIT_RATE } from "@/lib/constants";
import { customerArea, customerDate, customerMoney, customerText, type CustomerLocale } from "@/lib/customer-locale";
import { customerRequestType } from "@/app/request/request-copy";
import { getCustomerLocale } from "@/server/customer-locale";
import type { QuoteDTO, RequestDetail } from "@/lib/types";
import { requireUser } from "@/server/auth";
import { getMyRequest } from "@/server/queries";
import { VerifiedPill } from "@/app/shops/public-parts";
import { AcceptQuoteButton, CloseRequestButton } from "./request-actions";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  return { title: customerText(await getCustomerLocale(), "คำขอใบเสนอราคา", "Quote request") };
}

const FLOW = {
  th: ["ส่งคำขอ", "ร้านเสนอราคา", "คุณเลือกร้าน"],
  en: ["Request sent", "Shops send quotes", "You choose a shop"],
};
const DEPOSIT_PCT = Math.round(DEPOSIT_RATE * 100);

/** ประโยคสถานะเดียวของคำขอ: จำนวนใบเสนอที่ได้รับ และขั้นต่อไป */
function describe(request: RequestDetail, locale: CustomerLocale): {
  title: string;
  detail?: string;
  tone: "wait" | "good" | "neutral";
  step?: number;
} {
  const t = (th: string, en: string) => customerText(locale, th, en);
  const sent = request.quotes.filter((q) => q.status !== "DECLINED").length;
  if (request.status === "ACCEPTED") {
    return {
      title: t("คุณเลือกร้านแล้ว", "You chose a shop"),
      detail: t("จ่ายมัดจำที่หน้าคำสั่งซื้อ แล้วร้านจะนัดวันเข้างาน", "Pay the deposit on the order page and the shop will schedule the work."),
      tone: "good",
      step: FLOW[locale].length,
    };
  }
  if (request.status === "CLOSED") {
    return {
      title: t("ปิดคำขอแล้ว", "Request closed"),
      detail: t("ร้านจะไม่เห็นคำขอนี้อีก", "Shops can no longer see this request."),
      tone: "neutral",
    };
  }
  if (request.quotes.length === 0) {
    return {
      title: t("รอร้านเสนอราคา", "Waiting for quotes"),
      detail: t("ใบเสนอราคาจะขึ้นที่หน้านี้เมื่อร้านตอบกลับ", "Quotes appear here once shops respond."),
      tone: "wait",
      step: 1,
    };
  }
  return {
    title: t(`ได้รับใบเสนอราคา ${sent} ใบ เลือกร้านที่ต้องการ`, `${sent} ${sent === 1 ? "quote" : "quotes"} received. Choose a shop.`),
    detail: t(`หลังเลือกร้าน คุณจ่ายมัดจำ ${DEPOSIT_PCT}% แล้วร้านจะนัดวันเข้างาน`, `After choosing, pay a ${DEPOSIT_PCT}% deposit and the shop will schedule the work.`),
    tone: "wait",
    step: 2,
  };
}

/** แยกหมายเหตุของร้านเป็นหลายข้อเมื่อมีหลายบรรทัด */
function noteLines(note: string): string[] {
  return note
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s\-•*·]+/, "").trim())
    .filter(Boolean);
}

export default async function RequestPage({ params }: PageProps<"/requests/[id]">) {
  const siteT = await getSiteTranslation();
  const { id } = await params;
  const user = await requireUser(`/requests/${id}`);
  const [request, locale] = await Promise.all([getMyRequest(id, user.id), getCustomerLocale()]);
  const t = (th: string, en: string) => customerText(locale, th, en);
  if (!request) notFound();

  const isOpen = request.status === "OPEN";
  const status = describe(request, locale);
  const flow = FLOW[locale];
  const step = status.step ?? 0;
  const progressText = locale === "en" ? (
    step >= flow.length ? "Complete" : `Step ${step + 1} of ${flow.length}: ${flow[step]}`
  ) : undefined;

  // เรียงใบที่ยังเลือกได้ก่อน ราคาต่ำไปสูง แล้วตามด้วยใบที่ถูกเลือกหรือไม่ถูกเลือก
  const quotes = [...request.quotes].sort((a, b) => {
    const rank = (q: QuoteDTO) =>
      q.status === "DECLINED" ? 2 : q.status === "ACCEPTED" ? 0 : 1;
    return rank(a) - rank(b) || a.price - b.price;
  });
  const comparable = quotes.filter((q) => q.status !== "DECLINED");
  const lowest =
    comparable.length > 0 ? Math.min(...comparable.map((q) => q.price)) : null;
  const compare = comparable.length > 1;
  // สรุปเปรียบเทียบจากข้อมูลจริงเท่านั้น: ราคาต่ำสุด และคะแนนสูงสุดของร้านที่มีรีวิว
  const cheapest = compare
    ? comparable.find((q) => q.price === lowest)
    : undefined;
  const rated = comparable.filter((q) => q.provider.reviewCount > 0);
  const topRated =
    compare && rated.length > 0
      ? rated.reduce((best, q) =>
          (q.provider.rating ?? 0) > (best.provider.rating ?? 0) ? q : best,
        )
      : undefined;

  return (
    <AppShell width="full">
      <PageHeader
        title={customerRequestType(locale, request.type)}
        backHref="/orders"
        backLabel={t("งานของฉัน", "My jobs")}
        backAriaLabel={t("ย้อนกลับ", "Go back")}
      />

      <Rise>
        <StatusLine
          title={siteT.text(status.title)}
          detail={status.detail}
          tone={status.tone}
          steps={request.status === "CLOSED" ? undefined : flow}
          step={status.step}
          progressText={progressText}
        >
          {request.orderId ? (
            <LinkButton
              href={`/orders/${request.orderId}`}
              variant="gold"
              className="w-full sm:w-auto"
            >
              {t("ดูคำสั่งซื้อ", "View order")}
            </LinkButton>
          ) : null}
        </StatusLine>
      </Rise>

      <TwoColumn
        className="mt-8 lg:mt-10"
        asideOn="after"
        aside={
          <SidePanel title={t("คำขอของคุณ", "Your request")}>
            <div className="flex flex-col gap-4">
              {request.photoUrls.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {request.photoUrls.map((url) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={url}
                      src={url}
                      alt={t("รูปที่แนบกับคำขอ", "Photo attached to the request")}
                      className="aspect-square w-full rounded-lg object-cover ring-1 ring-foreground/6 ring-inset"
                    />
                  ))}
                </div>
              ) : null}
              <p className="text-base leading-relaxed whitespace-pre-line">
                {request.description}
              </p>
              <dl className="flex flex-col border-y border-border text-base">
                <div className="flex justify-between gap-6 border-b border-border py-3">
                  <dt className="shrink-0 text-sm text-muted-foreground">
                    {t("พื้นที่", "Area")}
                  </dt>
                  <dd className="text-right">{customerArea(locale, request.area)}</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-border py-3">
                  <dt className="shrink-0 text-sm text-muted-foreground">
                    {t("ที่อยู่", "Address")}
                  </dt>
                  <dd className="min-w-0 text-right break-words whitespace-pre-line">
                    {request.address}
                  </dd>
                </div>
                <div className="flex justify-between gap-6 py-3">
                  <dt className="shrink-0 text-sm text-muted-foreground">
                    {t("ส่งเมื่อ", "Sent on")}
                  </dt>
                  <dd className="numeric text-right">
                    {customerDate(locale, request.createdAt, { day: "numeric", month: "short", year: locale === "th" ? "2-digit" : "numeric" })}
                  </dd>
                </div>
              </dl>
              {request.location ? (
                <ExpandableMap
                  locale={locale}
                  title={t("ดูหมุดที่คุณปักไว้", "View your pinned location")}
                  hint={t("ร้านที่รับงานจะเห็นหมุดนี้ ไม่แสดงให้คนอื่น", "The shop taking the job can see this pin. It stays private.")}
                  hasPin
                >
                  <MapView
                    markers={[
                      {
                        ...request.location,
                        tone: "customer",
                        label: t("ที่ตั้งศาล", "Shrine location"),
                      },
                    ]}
                    height="14rem"
                    zoom={15}
                    ariaLabel={t("แผนที่หมุดที่ตั้งศาลของคำขอ", "Map of the shrine location for this request")}
                    description={t(`หมุดตามที่คุณปักไว้ ที่อยู่: ${request.address}`, `Your pinned location. Address: ${request.address}`)}
                  />
                </ExpandableMap>
              ) : null}
              {isOpen ? <CloseRequestButton requestId={request.id} /> : null}
            </div>
          </SidePanel>
        }
      >
        {quotes.length === 0 ? (
          <EmptyState art="lotus" title={t("ยังไม่มีใบเสนอราคา", "No quotes yet")} />
        ) : (
          <>
            {cheapest ? (
              <dl className="mb-4 flex flex-wrap gap-x-8 gap-y-2 rounded-2xl bg-muted px-5 py-3 text-base">
                <div className="flex items-baseline gap-2">
                  <dt className="text-muted-foreground">{t("ถูกที่สุด", "Lowest price")}</dt>
                  <dd className="numeric font-medium">
                    {customerMoney(locale, cheapest.price)}
                  </dd>
                </div>
                {topRated ? (
                  <div className="flex items-baseline gap-2">
                    <dt className="text-muted-foreground">{t("คะแนนสูงสุด", "Highest rated")}</dt>
                    <dd className="numeric font-medium">
                      {(topRated.provider.rating ?? 0).toFixed(1)}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {topRated.provider.name}
                      </span>
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {quotes.map((quote) => (
                <li
                  key={quote.id}
                  className={cn(quotes.length === 1 && "lg:col-span-2")}
                >
                  <QuoteCard
                    locale={locale}
                    quote={quote}
                    canAccept={isOpen && quote.status === "SENT"}
                    recommended={
                      isOpen &&
                      quote.status === "SENT" &&
                      quote.price === lowest
                    }
                    compare={compare}
                    lowest={lowest}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </TwoColumn>
    </AppShell>
  );
}

function QuoteCard({
  locale,
  quote,
  canAccept,
  recommended,
  compare,
  lowest,
}: {
  locale: CustomerLocale;
  quote: QuoteDTO;
  canAccept: boolean;
  /** ใบที่ราคาต่ำสุดในบรรดาใบที่เลือกได้: ได้ปุ่มชาดและราคาสีชาด */
  recommended: boolean;
  compare: boolean;
  lowest: number | null;
}) {
  const t = (th: string, en: string) => customerText(locale, th, en);
  const { provider } = quote;
  const verified = provider.status === "VERIFIED";
  const declined = quote.status === "DECLINED";
  const lines = quote.note ? noteLines(quote.note) : [];
  const extra =
    compare && lowest !== null && !declined && quote.price > lowest
      ? quote.price - lowest
      : 0;

  return (
    <article
      className={cn(
        "flex h-full flex-col gap-5 surface p-5",
        declined && "opacity-70",
      )}
    >
      <div className="flex items-center gap-3">
        <Monogram name={provider.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-base leading-snug font-medium">{provider.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {verified ? <VerifiedPill locale={locale} className="h-6 px-2.5" /> : null}
            <Rating
              locale={locale}
              value={provider.rating}
              count={provider.reviewCount}
              size="sm"
            />
          </div>
        </div>
      </div>

      <div>
        <Price locale={locale} amount={quote.price} size="xl" emphasis={recommended} />
        <p className="mt-1 text-sm text-muted-foreground">
          {recommended && compare
            ? t("ราคาต่ำสุด · ", "Lowest price · ")
            : extra > 0
              ? t(`สูงกว่าต่ำสุด ${customerMoney(locale, extra)} · `, `${customerMoney(locale, extra)} above the lowest · `)
              : ""}
          {t(`มัดจำ ${DEPOSIT_PCT}%`, `${DEPOSIT_PCT}% deposit`)}{" "}
          <span className="numeric">
            {customerMoney(locale, Math.round(quote.price * DEPOSIT_RATE))}
          </span>
        </p>
      </div>

      {lines.length > 1 ? (
        <ul className="flex flex-col gap-2 border-t border-border pt-4 text-base leading-relaxed">
          {lines.map((line) => (
            <li key={line} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-foreground/50"
              />
              <span className="min-w-0 break-words">{line}</span>
            </li>
          ))}
        </ul>
      ) : lines.length === 1 ? (
        <p className="border-t border-border pt-4 text-base leading-relaxed break-words">
          {lines[0]}
        </p>
      ) : null}

      {quote.status === "ACCEPTED" ? (
        <TonePill tone="good">{t("เลือกแล้ว", "Selected")}</TonePill>
      ) : null}
      {declined ? <TonePill tone="neutral">{t("ไม่ได้เลือก", "Passed over")}</TonePill> : null}

      <div className="mt-auto flex flex-col gap-1">
        {canAccept ? (
          <AcceptQuoteButton
            quoteId={quote.id}
            variant={recommended ? "gold" : "outline"}
          />
        ) : null}
        {verified ? (
          <Link
            href={`/shops/${provider.id}`}
            className="inline-flex min-h-11 items-center justify-center gap-0.5 rounded-full text-base font-medium hover:bg-muted"
          >
            {t("ดูโปรไฟล์ร้านและรีวิว", "View shop profile and reviews")}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
