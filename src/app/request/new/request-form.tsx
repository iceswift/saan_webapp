"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCustomerLocale } from "@/components/customer-locale";
import { customerArea, customerShrineKind, customerText } from "@/lib/customer-locale";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { ProgressBar } from "@/components/progress-bar";
import { FieldHint, focusFirstInvalid } from "@/components/field-hint";
import { ExpandableMap } from "@/components/map/expandable-map";
import { LocationPicker } from "@/components/map/location-picker";
import { ImageUpload } from "@/components/image-upload";
import { SidePanel, TwoColumn } from "@/components/page-layout";
import { ThumbArt } from "@/components/thumb-art";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AREA_CODES, type AreaCode, type RequestType } from "@/lib/constants";
import type { LatLng } from "@/lib/geo";
import type { AddressDTO, ShrineDTO } from "@/lib/types";
import { createRequest } from "@/server/actions/customer";
import { OptionCard } from "../option-card";
import { customerRequestType } from "../request-copy";
import { useSiteTranslation } from "#site-translation";

const TYPE_ART: Record<RequestType, "repair" | "move"> = { REPAIR: "repair", REMOVE: "move" };
const TYPES: RequestType[] = ["REPAIR", "REMOVE"];

type Errors = { description?: boolean; area?: boolean; address?: boolean };

export function RequestForm({
  type: initialType,
  shrines,
  addresses,
}: {
  type: RequestType;
  shrines: ShrineDTO[];
  addresses: AddressDTO[];
}) {
  const siteT = useSiteTranslation();
  const router = useRouter();
  const locale = useCustomerLocale();
  const t = (th: string, en: string) => customerText(locale, th, en);
  const [type, setType] = useState(initialType);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<"next" | "back">("next");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus();
      previousStep.current = step;
    }
  }, [step]);
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [area, setArea] = useState<AreaCode | "">("");
  const [address, setAddress] = useState("");
  const [shrineId, setShrineId] = useState<string | null>(null);
  const [geo, setGeo] = useState<LatLng | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  function clear(key: keyof Errors) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  // เลือกศาลแล้วเติมพื้นที่และที่อยู่จากศาลนั้น เฉพาะช่องที่ยังว่างอยู่
  function pickShrine(shrine: ShrineDTO) {
    setShrineId(shrine.id);
    if (!area) {
      setArea(shrine.area);
      clear("area");
    }
    if (!address.trim() && shrine.address) {
      setAddress(shrine.address);
      clear("address");
    }
  }

  // ที่อยู่ที่บันทึกไว้เติมทั้งพื้นที่และที่อยู่ในครั้งเดียว
  function pickSavedAddress(saved: AddressDTO) {
    setArea(saved.area);
    setAddress(saved.address);
    setGeo(saved.location ?? null);
    setErrors((prev) => ({ ...prev, area: undefined, address: undefined }));
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (pending) return;
    const next: Errors = {};
    if ((step === 1 || step === 3) && description.trim().length < 10) next.description = true;
    if ((step === 2 || step === 3) && !area) next.area = true;
    if ((step === 2 || step === 3) && address.trim().length < 5) next.address = true;
    setErrors(next);
    if (Object.keys(next).length > 0) {
      if (step === 3) { setDirection("back"); setStep(next.description ? 1 : 2); }
      requestAnimationFrame(() => focusFirstInvalid(formRef.current));
      return;
    }
    if (step < 3) { setDirection("next"); setStep(current => current + 1); return; }
    startTransition(async () => {
      const res = await createRequest({
        type,
        description,
        area,
        address,
        photoUrls,
        shrineId: shrineId ?? undefined,
        ...(geo ? { geo } : {}),
      });
      if (!res.ok) {
        const message = res.error === "ไม่พบศาลที่เลือก"
          ? "The selected shrine could not be found."
          : "Could not send the request. Check the details and try again.";
        toast.error(t(res.error, message));
        return;
      }
      router.push(`/requests/${res.data.requestId}`);
    });
  }

  const stepLabel = [t("รายละเอียดงาน", "Work details"), t("สถานที่", "Location"), t("ตรวจทาน", "Review")][step - 1];
  const actionLabel = step === 3 ? t("ยืนยันส่งคำขอ", "Send request") : step === 2 ? t("ตรวจทานคำขอ", "Review request") : t("ถัดไป", "Next");
  const navigation = <div className="flex w-full gap-3">
    {step > 1 ? <Button type="button" variant="outline" size="xl" disabled={pending} onClick={() => { setErrors({}); setDirection("back"); setStep(current => current - 1); }}>{t("ย้อนกลับ", "Back")}</Button> : null}
    <Button type="submit" form="request-form" variant="gold" size="xl" className="flex-1" loading={pending}>{actionLabel}</Button>
  </div>;
  const promise = t("ส่งคำขอแล้วยังไม่ต้องจ่ายเงิน คุณเปรียบเทียบใบเสนอราคาและเลือกร้านเมื่อพร้อม", "Requesting a quote is free. Compare quotes and choose a shop when you are ready.");

  return (
    <AppShell
      width="full"
      desktopFooter="hide"
      footer={navigation}
    >
      <PageHeader title={t("ขอใบเสนอราคา", "Request a quote")} backHref="/" backLabel={t("หน้าแรก", "Home")} backAriaLabel={t("ย้อนกลับ", "Go back")} />

      <TwoColumn
        asideOn="hide"
        aside={
          <SidePanel>
            <p className="text-base">{promise}</p>
            <div className="mt-5 hidden lg:block">{navigation}</div>
          </SidePanel>
        }
      >
        <ProgressBar value={step} max={3} label={stepLabel} valueText={locale === "en" ? `Step ${step} of 3: ${stepLabel}` : undefined} className="mb-6" />
        <h2 ref={headingRef} tabIndex={-1} className="mb-5 font-display text-xl font-medium outline-none">{[t("บอกงานที่ต้องการ", "Tell us what you need"), t("เลือกสถานที่ให้ร้านเข้างาน", "Where should the shop do the work?"), t("ตรวจทานก่อนส่ง", "Review before sending")][step - 1]}</h2>
        <form id="request-form" ref={formRef} onSubmit={submit} noValidate className="flex flex-col">
          <div hidden={step !== 1} className="step-slide" data-dir={direction}>
          <fieldset>
            <legend className="sr-only">{t("ประเภทงาน", "Service type")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {TYPES.map((code) => (
                <OptionCard key={code} selected={type === code}
                  onSelect={() => setType(code)} title={customerRequestType(locale, code)}
                  leading={<ThumbArt service={TYPE_ART[code]} size="sm" />} />
              ))}
            </div>
          </fieldset>

          <SectionTitle className="mt-8 lg:mt-10">{t("รูปศาลและบริเวณ", "Photos of the shrine and surrounding area")}</SectionTitle>
          <ImageUpload locale={locale} value={photoUrls} onChange={setPhotoUrls} max={6} />
          <FieldHint>{t("ไม่บังคับ แต่รูปที่ชัดช่วยให้ร้านเสนอราคาได้แม่นขึ้น", "Optional. Clear photos help shops give you a more accurate quote.")}</FieldHint>

          <SectionTitle className="mt-8 lg:mt-10">{t("งานที่ต้องการ", "Work needed")}</SectionTitle>
          <Label htmlFor="description" className="sr-only">
            {t("อธิบายงานที่ต้องการ", "Describe the work you need")}
          </Label>
          <Textarea
            id="description"
            maxLength={2000}
            placeholder={type === "REPAIR"
              ? t("เช่น หลังคาแตก สีลอก ต้องการทาสีใหม่ทั้งหลัง", "For example, the roof is cracked and the shrine needs repainting.")
              : t("เช่น ต้องการถอนศาลเก่าและนำไปส่งวัด เพราะจะรื้อบ้าน", "For example, remove the old shrine and take it to a temple before the house is demolished.")}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clear("description");
            }}
            aria-invalid={Boolean(errors.description)}
            aria-describedby="description-hint"
            className="text-base"
          />
          <FieldHint id="description-hint" error={errors.description ? t("อธิบายงานที่ต้องการอย่างน้อย 10 ตัวอักษร", "Describe the work in at least 10 characters.") : undefined}>
            {t("เล่าสภาพศาลและสิ่งที่อยากให้ทำ", "Tell us about the shrine’s condition and what needs doing.")}
          </FieldHint>

          </div>
          <div hidden={step !== 2} className="step-slide" data-dir={direction}>
          {shrines.length > 0 ? (
            <>
              <SectionTitle className="mt-8 lg:mt-10">{t("เกี่ยวกับศาลไหน", "Related shrine")}</SectionTitle>
              <fieldset>
                <legend className="sr-only">{t("เกี่ยวกับศาลไหน", "Related shrine")}</legend>
                <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
                  {shrines.map((shrine) => (
                    <OptionCard
                      key={shrine.id}
                      selected={shrineId === shrine.id}
                      onSelect={() => pickShrine(shrine)}
                      leading={<ThumbArt kind={shrine.kind} src={shrine.photoUrl} size="sm" />}
                      title={shrine.name}
                      description={customerShrineKind(locale, shrine.kind)}
                    />
                  ))}
                  <OptionCard selected={shrineId === null} onSelect={() => setShrineId(null)} title={t("ไม่ระบุ", "None")} />
                </div>
              </fieldset>
            </>
          ) : null}

          <SectionTitle className="sr-only">{t("สถานที่", "Location")}</SectionTitle>
          {addresses.length > 0 ? (
            <div className="mb-6 flex flex-col gap-3 lg:grid lg:grid-cols-2">
              {addresses.map((saved) => (
                <OptionCard
                  key={saved.id}
                  selected={area === saved.area && address === saved.address}
                  onSelect={() => pickSavedAddress(saved)}
                  title={saved.label}
                  description={`${customerArea(locale, saved.area)} · ${saved.address.split(/\r?\n/)[0]}`}
                />
              ))}
            </div>
          ) : null}

          <fieldset aria-invalid={Boolean(errors.area)} aria-describedby="area-hint" tabIndex={-1} className="outline-none">
            <legend className="mb-3 text-base font-medium">{t("พื้นที่", "Area")}</legend>
            <div className="grid grid-cols-2 gap-3">
              {AREA_CODES.map((code) => (
                <OptionCard
                  key={code}
                  selected={area === code}
                  onSelect={() => {
                    setArea(code);
                    clear("area");
                  }}
                  title={customerArea(locale, code)}
                />
              ))}
            </div>
            <FieldHint id="area-hint" error={errors.area ? t("กรุณาเลือกพื้นที่", "Choose an area.") : undefined} />
          </fieldset>

          <div className="mt-6 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="address" className="text-base">
                {t("ที่อยู่", "Address")}
              </Label>
              <Link
                href="/settings/addresses"
                className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-medium underline underline-offset-4 hover:bg-muted"
              >
                {t("จัดการที่อยู่", "Manage addresses")}
              </Link>
            </div>
            <Textarea
              id="address"
              maxLength={500}
              placeholder={t("บ้านเลขที่ หมู่บ้าน หรือจุดสังเกต", "House number, neighbourhood or landmark")}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                clear("address");
              }}
              aria-invalid={Boolean(errors.address)}
              aria-describedby="address-hint"
              className="text-base"
            />
            <FieldHint id="address-hint" error={errors.address ? t("กรุณากรอกที่อยู่", "Enter the address.") : undefined} className="mt-0" />
          </div>

          <ExpandableMap locale={locale} hasPin={Boolean(geo)} className="mt-4">
            <LocationPicker locale={locale} value={geo} onChange={setGeo} />
          </ExpandableMap>

          </div>
          {step === 3 ? <section aria-label={t("สรุปคำขอ", "Request summary")} className="step-slide space-y-5" data-dir={direction}>
            <dl className="divide-y divide-border border-y border-border">
              {[
                [t("ประเภทงาน", "Service type"), customerRequestType(locale, type)],
                [t("รายละเอียด", "Details"), description],
                [t("พื้นที่", "Area"), area ? customerArea(locale, area) : ""],
                [t("ที่อยู่", "Address"), address],
                [t("ศาลที่เกี่ยวข้อง", "Related shrine"), shrines.find(shrine => shrine.id === shrineId)?.name ?? t("ไม่ระบุ", "None")],
                [t("รูปประกอบ", "Photos"), photoUrls.length ? t(`${photoUrls.length} รูป`, `${photoUrls.length} ${photoUrls.length === 1 ? "photo" : "photos"}`) : t("ไม่ได้แนบรูป", "No photos attached")],
                [t("พิกัด", "Location pin"), geo ? t("ปักหมุดแล้ว", "Pin set") : t("ไม่ได้ปักหมุด", "No pin set")],
              ].map(([label, value]) => <div key={label} className="py-4">
                <dt className="text-sm text-muted-foreground">{siteT.text(label)}</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-base">{value}</dd>
              </div>)}
            </dl>
            <p className="text-sm text-muted-foreground">{t("ตรวจที่อยู่และรายละเอียดให้ถูกต้อง หากต้องการแก้ไข กดย้อนกลับ ข้อมูลที่กรอกจะยังอยู่", "Check the address and details. Go back to make changes. Your entries will be kept.")}</p>
          </section> : null}

          <p className="mt-8 text-base text-muted-foreground lg:hidden">{promise}</p>
        </form>
      </TwoColumn>
    </AppShell>
  );
}
