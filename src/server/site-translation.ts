import "server-only";

import { cache, use } from "react";
import { createSiteTranslation } from "@/lib/site-translation";
import { getCustomerLocale } from "@/server/customer-locale";

export const getSiteTranslation = cache(async () =>
  createSiteTranslation(await getCustomerLocale()),
);

export function useSiteTranslation() {
  return use(getSiteTranslation());
}
