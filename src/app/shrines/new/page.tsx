import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { ShrineForm } from "./shrine-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("เพิ่มศาลที่มีอยู่") };
}

export default async function NewShrinePage() {
  await requireUser("/shrines/new");
  return <ShrineForm />;
}
