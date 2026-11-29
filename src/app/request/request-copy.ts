import { REQUEST_TYPES, type RequestType } from "@/lib/constants";
import { customerText, type CustomerLocale } from "@/lib/customer-locale";

const englishRequestTypes: Record<RequestType, string> = {
  REMOVE: "Remove, move or collect an old shrine",
  REPAIR: "Repair or restore",
};

export function customerRequestType(locale: CustomerLocale, type: RequestType): string {
  return customerText(locale, REQUEST_TYPES[type], englishRequestTypes[type]);
}
