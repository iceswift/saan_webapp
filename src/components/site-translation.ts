"use client";

import { createSiteTranslation } from "@/lib/site-translation";
import { useCustomerLocale } from "@/components/customer-locale";

export function useSiteTranslation() {
  return createSiteTranslation(useCustomerLocale());
}
