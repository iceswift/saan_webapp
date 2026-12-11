import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { CUSTOMER_LOCALE_COOKIE, customerLocale } from "@/lib/customer-locale";

export const getCustomerLocale = cache(async () =>
  customerLocale((await cookies()).get(CUSTOMER_LOCALE_COOKIE)?.value),
);
