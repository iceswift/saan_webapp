import "server-only";
import { cookies, headers } from "next/headers";
import { CUSTOMER_LOCALE_COOKIE, CUSTOMER_LOCALE_PATH, customerLocale, isCustomerLocalePath } from "@/lib/customer-locale";

export async function getCustomerLocalePreference() {
  return customerLocale((await cookies()).get(CUSTOMER_LOCALE_COOKIE)?.value);
}

export async function getCustomerLocale() {
  const path = (await headers()).get(CUSTOMER_LOCALE_PATH);
  return isCustomerLocalePath(path) ? getCustomerLocalePreference() : "th";
}
