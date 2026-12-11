import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppShell, PageHeader, SectionTitle } from "@/components/app-shell";
import { Rise } from "@/components/rise";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/server/auth";
import { TEXT_SIZE_COOKIE } from "@/lib/prefs";
import { AccountNav } from "../account-nav";
import { TextSizeOptions } from "./text-size-options";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("การแสดงผล") };
}

export default async function DisplayPage() {
  const siteT = await getSiteTranslation();
  await requireUser("/settings/display");
  const large = (await cookies()).get(TEXT_SIZE_COOKIE)?.value === "large";

  return (
    <AppShell side={<AccountNav />}>
      <PageHeader title={siteT("การแสดงผล")} backHref="/settings" />

      <Rise>
        <SectionTitle className="mt-0">{siteT("ธีมสี")}</SectionTitle>
        <ThemeToggle />
      </Rise>

      <Rise i={1}>
        <SectionTitle>{siteT("ขนาดตัวอักษร")}</SectionTitle>
        <TextSizeOptions initialLarge={large} />
      </Rise>
    </AppShell>
  );
}
