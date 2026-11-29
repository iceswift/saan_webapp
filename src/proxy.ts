import { NextResponse, type NextRequest } from "next/server";
import { CUSTOMER_LOCALE_PATH } from "@/lib/customer-locale";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(CUSTOMER_LOCALE_PATH, request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
