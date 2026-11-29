"use client";

import { createContext, useContext, useEffect, useTransition, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { customerText, isCustomerLocalePath, type CustomerLocale } from "@/lib/customer-locale";
import { saveCustomerLocale } from "@/server/actions/customer-locale";

const CustomerLocaleContext = createContext<CustomerLocale>("th");

export function CustomerLocaleProvider({ preference, children }: { preference: CustomerLocale; children: ReactNode }) {
  const pathname = usePathname();
  const locale = isCustomerLocalePath(pathname) ? preference : "th";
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

export function CustomerLanguagePicker() {
  const locale = useCustomerLocale();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  if (!isCustomerLocalePath(pathname)) return null;

  return (
    <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-2 lg:px-10">
      <Button
        variant="outline"
        size="xl"
        loading={pending}
        onClick={() => startTransition(() => saveCustomerLocale(locale === "en" ? "th" : "en"))}
        aria-label={customerText(locale, "เปลี่ยนเป็นภาษาอังกฤษ", "Switch to Thai")}
      >
        <Languages aria-hidden="true" />
        <span lang={locale === "en" ? "th" : "en"}>{customerText(locale, "English", "ไทย")}</span>
      </Button>
    </div>
  );
}
