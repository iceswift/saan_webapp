"use client";

import { createContext, useContext, useEffect, useTransition, type ReactNode } from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { customerText, type CustomerLocale } from "@/lib/customer-locale";
import { saveCustomerLocale } from "@/server/actions/customer-locale";

const CustomerLocaleContext = createContext<CustomerLocale>("th");

export function CustomerLocaleProvider({ preference, children }: { preference: CustomerLocale; children: ReactNode }) {
  const locale = preference;
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return <CustomerLocaleContext.Provider value={locale}>{children}</CustomerLocaleContext.Provider>;
}

export function useCustomerLocale() {
  return useContext(CustomerLocaleContext);
}

export function CustomerCopy({ thai, english }: { thai: string; english: string }) {
  return customerText(useCustomerLocale(), thai, english);
}

export function CustomerLanguagePicker({ compact = false }: { compact?: boolean }) {
  const locale = useCustomerLocale();
  const [pending, startTransition] = useTransition();

  const picker = (
      <Button
        variant="outline"
        size={compact ? "icon-xl" : "xl"}
        loading={pending}
        onClick={() => startTransition(() => saveCustomerLocale(locale === "en" ? "th" : "en"))}
        aria-label={customerText(locale, "เปลี่ยนเป็นภาษาอังกฤษ", "Switch to Thai")}
      >
        <Languages aria-hidden="true" />
        <span className={compact ? "sr-only" : undefined} lang={locale === "en" ? "th" : "en"}>{customerText(locale, "English", "ไทย")}</span>
      </Button>
  );
  return compact ? picker : (
    <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-2 lg:px-10">{picker}</div>
  );
}
