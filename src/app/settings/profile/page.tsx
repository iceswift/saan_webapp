import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { ProfileForm } from "./profile-form";
import { getSiteTranslation } from "@/server/site-translation";


export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return { title: siteT("โปรไฟล์") };
}

export default async function ProfilePage() {
  const user = await requireUser("/settings/profile");
  return <ProfileForm currentName={user.name} phone={user.phone} />;
}
