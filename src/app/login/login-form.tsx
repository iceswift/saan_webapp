"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useCustomerLocale } from "@/components/customer-locale";
import { customerText } from "@/lib/customer-locale";
import { FieldHint, focusFirstInvalid } from "@/components/field-hint";
import { ProgressBar } from "@/components/progress-bar";
import { StepSlide } from "@/components/step-slide";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestOtp, updateProfile, verifyOtp } from "@/server/actions/auth";

import { normalizeThaiDigits, normalizeThaiPhone } from "@/lib/phone-input";

type Step = "phone" | "code" | "name";

const STEP_INDEX: Record<Step, number> = { phone: 1, code: 2, name: 3 };
const STEP_LABEL = {
  phone: { th: "เบอร์โทร", en: "Phone number" },
  code: { th: "รหัสยืนยัน", en: "Verification code" },
  name: { th: "ชื่อของคุณ", en: "Your name" },
} as const;

const ENGLISH_ERRORS: Record<string, string> = {
  "กรุณากรอกเบอร์โทร 10 หลัก": "Enter a 10-digit Thai phone number.",
  "กรุณากรอกรหัส 6 หลัก": "Enter the six-digit code.",
  "กรุณากรอกชื่อ": "Enter your name.",
  "ชื่อยาวเกินไป": "The name is too long.",
  "ขณะนี้เปิดให้เข้าสู่ระบบเฉพาะบัญชีทดสอบที่กำหนดไว้": "Only designated test accounts can sign in right now.",
  "ขอรหัสบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่": "Too many code requests. Wait a moment and try again.",
  "รหัสหมดอายุหรือถูกใช้แล้ว กรุณาขอรหัสใหม่": "This code expired or was already used. Request a new code.",
  "ใส่รหัสผิดหลายครั้ง กรุณาขอรหัสใหม่": "Too many incorrect attempts. Request a new code.",
  "รหัสไม่ถูกต้อง": "The code is incorrect.",
};

export function LoginForm({ next, needsNameOnly, testMode = false }: { next: string; needsNameOnly: boolean; testMode?: boolean }) {
  const router = useRouter();
  const locale = useCustomerLocale();
  const t = (th: string, en: string) => customerText(locale, th, en);
  const formRef = useRef<HTMLFormElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const initialStep = useRef(true);
  const [step, setStep] = useState<Step>(needsNameOnly ? "name" : "phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();
  const [resentCode, setResentCode] = useState(false);
  const errorMessage = error ? t(error, ENGLISH_ERRORS[error] ?? "Something went wrong. Check your details and try again.") : undefined;
  useEffect(() => {
    if (initialStep.current) { initialStep.current = false; return; }
    const input = step === "phone" ? phoneRef.current : step === "code" ? codeRef.current : nameRef.current;
    input?.focus();
  }, [step]);

  /** แจ้งข้อผิดพลาดใต้ช่องแล้วโฟกัสช่องนั้น */
  function fail(message: string) {
    setError(message);
    requestAnimationFrame(() => focusFirstInvalid(formRef.current));
  }

  function sendCode() {
    const normalized = normalizeThaiPhone(phone);
    if (!/^0\d{9}$/.test(normalized)) {
      fail("กรุณากรอกเบอร์โทร 10 หลัก");
      return;
    }
    startTransition(async () => {
      const res = await requestOtp({ phone: normalized });
      if (!res.ok) {
        fail(res.error);
        return;
      }
      setPhone(normalized);
      setDevCode(res.data.devCode);
      setCode("");
      setError(undefined);
      setStep("code");
      setResentCode(step === "code");
      requestAnimationFrame(() => codeRef.current?.focus());
    });
  }

  function confirmCode() {
    if (code.length !== 6) {
      fail("กรุณากรอกรหัส 6 หลัก");
      return;
    }
    startTransition(async () => {
      const res = await verifyOtp({ phone, code });
      if (!res.ok) {
        fail(res.error);
        return;
      }
      setError(undefined);
      if (res.data.needsName) setStep("name");
      else router.replace(next);
    });
  }

  function saveName() {
    if (!name.trim()) {
      fail("กรุณากรอกชื่อ");
      return;
    }
    startTransition(async () => {
      const res = await updateProfile({ name });
      if (!res.ok) {
        fail(res.error);
        return;
      }
      router.replace(next);
    });
  }

  const onSubmit: Record<Step, () => void> = { phone: sendCode, code: confirmCode, name: saveName };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit[step]();
      }}
    >
      <ProgressBar value={STEP_INDEX[step]} max={3} label={STEP_LABEL[step][locale]} valueText={locale === "en" ? `Step ${STEP_INDEX[step]} of 3: ${STEP_LABEL[step].en}` : undefined} className="mb-7" />

      <StepSlide step={STEP_INDEX[step]}>
        {step === "phone" ? (
          <div>
            <Label htmlFor="phone" className="mb-2 text-base">
              {t("เบอร์โทรศัพท์", "Phone number")}
            </Label>
            <Input
              id="phone"
              ref={phoneRef}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="08x-xxx-xxxx"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError(undefined);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="login-hint"
              className="h-14 text-lg"
            />
            <FieldHint id="login-hint" error={errorMessage}>
              {testMode ? t("ใช้เบอร์ทดสอบที่กำหนด รหัสจะแสดงบนหน้าจอ", "Use a designated test number. The code will appear on screen.") : t("เราจะส่งรหัสยืนยันให้เบอร์นี้", "We will send a verification code to this number.")}
            </FieldHint>
          </div>
        ) : null}

        {step === "code" ? (
          <div>
            <Label htmlFor="code" className="mb-2 text-base">
              {t("รหัส 6 หลักสำหรับ", "Six-digit code for")} <span className="numeric">{phone}</span>
            </Label>
            <Input
              id="code"
              ref={codeRef}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="h-16 text-center font-display text-3xl tracking-[0.4em]"
              value={code}
              onChange={(e) => {
                setCode(normalizeThaiDigits(e.target.value).replace(/\D/g, ""));
                setError(undefined);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="login-hint"
            />
            <FieldHint id="login-hint" error={errorMessage} />
            {devCode ? (
              <p className="mt-4 rounded-lg border border-dashed border-gold-line px-4 py-3 text-base">
                <span className="text-muted-foreground">{t("โหมดทดสอบ ยังไม่ได้ต่อระบบ SMS รหัสของคุณคือ", "Test mode. No SMS is sent. Your code is")} </span>
                <strong className="numeric font-display text-lg font-normal tracking-widest">{devCode}</strong>
              </p>
            ) : null}
          </div>
        ) : null}

        {step === "name" ? (
          <div>
            <Label htmlFor="name" className="mb-2 text-base">
              {t("ชื่อที่ให้ร้านเรียก", "Name shops will see")}
            </Label>
            <Input
              id="name"
              ref={nameRef}
              autoComplete="name"
              placeholder={t("เช่น คุณสมชาย", "For example, Somchai")}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(undefined);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="login-hint"
              className="h-14 text-lg"
            />
            <FieldHint id="login-hint" error={errorMessage} />
          </div>
        ) : null}
      </StepSlide>

      <Button type="submit" size="xl" variant="gold" className="mt-6 w-full" loading={pending}>
        {step === "phone" ? t("รับรหัสยืนยัน", "Get a verification code") : step === "code" ? t("ยืนยัน", "Verify") : t("เริ่มใช้งาน", "Continue")}
      </Button>
      <p role="status" className="mt-3 text-sm text-muted-foreground">{resentCode ? (testMode ? t("สร้างรหัสทดสอบใหม่แล้ว", "New test code generated.") : t("ขอรหัสใหม่แล้ว", "New code requested.")) : null}</p>
      {step === "code" ? (
        <>
        <Button type="button" variant="outline" size="xl" className="mt-2 w-full" loading={pending} onClick={sendCode}>{t("ขอรหัสใหม่", "Request a new code")}</Button>
        <Button
          type="button"
          variant="ghost"
          size="xl"
          className="mt-2 w-full text-muted-foreground"
          onClick={() => {
            setError(undefined);
            setResentCode(false);
            setStep("phone");
          }}
        >
          {t("เปลี่ยนเบอร์โทร", "Change phone number")}
        </Button>
        </>
      ) : null}
    </form>
  );
}
