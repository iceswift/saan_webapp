import type { Metadata } from "next";
import { customerText } from "@/lib/customer-locale";
import { getCustomerLocale } from "@/server/customer-locale";
import type { RequestType } from "@/lib/constants";
import { requireUser } from "@/server/auth";
import { listAddresses, listMyShrines } from "@/server/queries";
import { RequestForm } from "./request-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: customerText(await getCustomerLocale(), "ขอใบเสนอราคา", "Request a quote") };
}

export default async function NewRequestPage({ searchParams }: PageProps<"/request/new">) {
  const { type: rawType } = await searchParams;
  const type: RequestType = rawType === "REMOVE" ? "REMOVE" : "REPAIR";
  const user = await requireUser(`/request/new?type=${type}`);
  const [shrines, addresses] = await Promise.all([
    listMyShrines(user.id),
    listAddresses(user.id),
  ]);

  return <RequestForm type={type} shrines={shrines} addresses={addresses} />;
}
