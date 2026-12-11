import type { Metadata } from "next";
import { NewWizard } from "./new-wizard";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("ตั้งศาลใหม่") };
}

export default function NewPage() {
  return <NewWizard />;
}
