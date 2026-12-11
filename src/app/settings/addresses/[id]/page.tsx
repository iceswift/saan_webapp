import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { listAddresses } from "@/server/queries";
import { AddressForm } from "../address-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("แก้ไขที่อยู่") };
}

export default async function EditAddressPage({
  params,
}: PageProps<"/settings/addresses/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/settings/addresses/${id}`);
  const addresses = await listAddresses(user.id);
  const address = addresses.find((a) => a.id === id);
  if (!address) notFound();

  return <AddressForm initial={address} />;
}
