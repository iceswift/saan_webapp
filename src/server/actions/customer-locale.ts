"use server";

import { cookies } from "next/headers";
import { CUSTOMER_LOCALE_COOKIE } from "@/lib/customer-locale";

export async function saveCustomerLocale(value: string) {
  if (value !== "th" && value !== "en") return;
  (await cookies()).set(CUSTOMER_LOCALE_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
