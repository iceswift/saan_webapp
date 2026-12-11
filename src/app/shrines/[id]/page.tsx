import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ListGroup, ListRow } from "@/components/list-group";
import { Reveal } from "@/components/reveal";
import { Rise } from "@/components/rise";
import { OrderStatusBadge, RequestStatusBadge } from "@/components/status-badge";
import { TwoColumn } from "@/components/page-layout";
import { ShrineImage, ThumbArt } from "@/components/visuals";
import { SERVICE_ART_NAME } from "@/app/orders/display";
import { ageSince, bangkokDay, careSentence, dayDiff, daysAgoLabel, shortLocalDay } from "@/app/notifications/days";
import { AREAS, ORDER_TYPES, REQUEST_TYPES, SHRINE_KINDS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { getMyShrine } from "@/server/queries";
import { DeleteShrineButton } from "../delete-shrine-button";
import { CareLogDeleteButton } from "./care-log-delete-button";
import { CareLogForm } from "./care-log-form";
import { CareTools } from "./care-tools";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("รายละเอียดศาล") };
}

/** ผ่านกี่วันแล้วจึงชวนจดการดูแลครั้งต่อไป */
const GENTLE_REMINDER_DAYS = 14;

export default async function ShrineDetailPage({ params }: PageProps<"/shrines/[id]">) {
  const siteT = await getSiteTranslation();
  const { id } = await params;
  const user = await requireUser(`/shrines/${id}`);
  const shrine = await getMyShrine(id, user.id);
  if (!shrine) notFound();

  // วันนี้ตามเวลาไทย คำนวณบนเซิร์ฟเวอร์เพื่อไม่ให้ค่าไม่ตรงกันตอน hydrate
  const today = bangkokDay(new Date());
  const hasRelated = shrine.orders.length > 0 || shrine.requests.length > 0;
  const age = shrine.installedAt ? ageSince(bangkokDay(shrine.installedAt), today, siteT.locale) : null;
  const lastCareDay = shrine.careLogs[0] ? bangkokDay(shrine.careLogs[0].doneAt) : null;
  const daysSinceCare = lastCareDay ? dayDiff(lastCareDay, today) : null;
  const overdue = daysSinceCare !== null && daysSinceCare >= GENTLE_REMINDER_DAYS;

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: "ประเภท", value: siteT(SHRINE_KINDS[shrine.kind]) },
    { label: "พื้นที่", value: siteT(AREAS[shrine.area]) },
    ...(shrine.address ? [{ label: "ที่อยู่", value: shrine.address }] : []),
    ...(shrine.installedAt
      ? [
          {
            label: "ตั้งเมื่อ",
            value: (
              <>
                {shortLocalDay(shrine.installedAt, siteT.locale)}
                {age ? <span className="text-muted-foreground"> ({age})</span> : null}
              </>
            ),
          },
        ]
      : []),
  ];

  const serviceRows = (
    <ListGroup label={siteT("บริการสำหรับศาลนี้")}>
      <ListRow
        href="/request/new?type=REPAIR"
        thumb={<ThumbArt service="repair" size="sm" />}
        title={siteT("ขอซ่อม")}
        meta={siteT("รับใบเสนอราคาจากร้าน")}
      />
      <ListRow
        href="/request/new?type=REMOVE"
        thumb={<ThumbArt service="move" size="sm" />}
        title={siteT("ถอนหรือย้าย")}
        meta={siteT("รับใบเสนอราคาจากร้าน")}
      />
    </ListGroup>
  );

  return (
    <AppShell width="full">
      <PageHeader title={shrine.name} backHref="/shrines" backLabel={siteT("ศาลของฉัน")} />

      {/* ฟอร์มสูงเกินหน้าต่างทั่วไป จึงไม่ติดค้าง (ถ้าติดค้างจะต้องเลื่อนในแผงเพื่อไปถึงปุ่มบันทึก) */}
      <TwoColumn
        asideOn="hide"
        sticky={false}
        aside={
          <div className="flex flex-col gap-8 lg:border-l lg:border-border lg:pl-10 xl:pl-14">
            <section>
              <h2 className="mb-5 font-display text-xl font-medium">{siteT("จดการดูแล")}</h2>
              <CareLogForm shrineId={shrine.id} today={today} />
            </section>
            {serviceRows}
          </div>
        }
      >
        <Rise>
          <section className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-center lg:gap-10">
            <ShrineImage
              arch
              showCaption
              src={shrine.photoUrl}
              alt={shrine.name}
              kind={shrine.kind}
              seed={shrine.id}
              className="mx-auto aspect-[4/5] w-full max-w-72 [--arch-r:9rem] lg:mx-0"
            />
            <dl className="mt-6 divide-y divide-border border-y border-border lg:mt-0">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="shrink-0 text-base text-muted-foreground">{siteT.text(fact.label)}</dt>
                  <dd className="min-w-0 text-right text-base break-words">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Rise>

        <Rise i={1}>
          <p className="mt-6 flex items-start gap-3 text-base" role="status">
            <span
              aria-hidden="true"
              className={cn("mt-2.5 size-2.5 shrink-0 rounded-full", overdue ? "bg-gold" : "bg-muted-foreground")}
            />
            <span>
              {careSentence(lastCareDay, today, siteT.locale)}
              {overdue ? (
                <span className="mt-0.5 block text-sm text-muted-foreground">{siteT("ถ้าได้ดูแลศาลแล้ว จดไว้ได้เลย")}</span>
              ) : null}
              {lastCareDay === null ? (
                <span className="mt-0.5 block text-sm text-muted-foreground">{siteT("จดสิ่งที่ทำไว้ จะได้เห็นประวัติครบในที่เดียว")}</span>
              ) : null}
            </span>
          </p>
        </Rise>

        <div className="mt-8 lg:hidden">{serviceRows}</div>

        <div className="lg:hidden">
          <SectionTitle>{siteT("จดการดูแล")}</SectionTitle>
          <CareLogForm shrineId={shrine.id} today={today} />
        </div>

        <SectionTitle
          className="lg:mt-12"
          action={
            shrine.careLogs.length > 0 ? (
              <span className="numeric pb-1 text-sm text-muted-foreground">{shrine.careLogs.length}{" " + siteT("รายการ")}</span>
            ) : undefined
          }
        >{siteT("ประวัติการดูแล")}</SectionTitle>
        {shrine.careLogs.length === 0 ? (
          <p className="text-base text-muted-foreground">{siteT("ยังไม่มีบันทึก")}</p>
        ) : (
          <ol className="ml-1.5 border-l border-border">
            {shrine.careLogs.map((log, index) => {
              const logDay = bangkokDay(log.doneAt);
              return (
                <Reveal as="li" key={log.id} i={index % 4} className="relative pb-8 pl-6 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute top-2 -left-[0.3125rem] size-2.5 rounded-full bg-foreground ring-4 ring-background"
                  />
                  <p className="text-sm text-muted-foreground">
                    {shortLocalDay(log.doneAt, siteT.locale)} · {daysAgoLabel(dayDiff(logDay, today), siteT.locale)}
                  </p>
                  <p className="mt-0.5 text-base font-medium break-words">{log.title}</p>
                  {log.note ? (
                    <p className="mt-1 text-base break-words whitespace-pre-line text-muted-foreground">{log.note}</p>
                  ) : null}
                  {log.photoUrl ? (
                    <ShrineImage src={log.photoUrl} alt={log.title} className="mt-3 aspect-[4/3] w-full max-w-sm" />
                  ) : null}
                  <div className="mt-1">
                    <CareLogDeleteButton careLogId={log.id} />
                  </div>
                </Reveal>
              );
            })}
          </ol>
        )}

        {hasRelated ? (
          <>
            <SectionTitle>{siteT("งานที่เกี่ยวกับศาลนี้")}</SectionTitle>
            <ListGroup label={siteT("งานที่เกี่ยวกับศาลนี้")}>
              {shrine.orders.map((order) => (
                <ListRow
                  key={`order-${order.id}`}
                  href={`/orders/${order.id}`}
                  thumb={<ThumbArt service={SERVICE_ART_NAME[order.type]} size="sm" />}
                  title={order.title}
                  meta={`${siteT(ORDER_TYPES[order.type])} · ${shortLocalDay(order.createdAt, siteT.locale)}`}
                  trailing={<OrderStatusBadge status={order.status} />}
                />
              ))}
              {shrine.requests.map((request) => (
                <ListRow
                  key={`request-${request.id}`}
                  href={`/requests/${request.id}`}
                  thumb={<ThumbArt service={SERVICE_ART_NAME[request.type]} size="sm" />}
                  title={siteT.text(REQUEST_TYPES[request.type])}
                  meta={siteT("คำขอใบเสนอราคา · {0}", shortLocalDay(request.createdAt, siteT.locale))}
                  trailing={<RequestStatusBadge status={request.status} />}
                />
              ))}
            </ListGroup>
          </>
        ) : null}

        <SectionTitle>{siteT("ตัวช่วยดูแล")}</SectionTitle>
        <CareTools />

        <div className="mt-10 lg:max-w-xs">
          <DeleteShrineButton shrineId={shrine.id} name={shrine.name} />
        </div>
      </TwoColumn>
    </AppShell>
  );
}
