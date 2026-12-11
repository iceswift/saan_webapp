import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { AddressForm } from "../address-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("เพิ่มที่อยู่") };
}

export default async function NewAddressPage() {
  await requireUser("/settings/addresses/new");
  return <AddressForm />;
}
