import type { Metadata, Viewport } from "next";
import { Anuphan, DM_Sans, Prompt } from "next/font/google";
import { cookies } from "next/headers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CustomerCopy, CustomerLanguagePicker, CustomerLocaleProvider } from "@/components/customer-locale";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TEXT_SIZE_COOKIE, THEME_COLOR_DARK, THEME_COLOR_LIGHT } from "@/lib/prefs";
import "./globals.css";
import { isStagingTestMode } from "@/server/runtime-policy";
import { getCustomerLocale } from "@/server/customer-locale";
import { SkipToContent } from "./skip-to-content";
import { getSiteTranslation } from "@/server/site-translation";


// ตัวอักษรละติน/ตัวเลข (DM Sans) วางหน้าสุด ตัวอักษรไทยจะตกไปใช้ Anuphan (เนื้อหา) หรือ Prompt (หัวเรื่อง)
const dmSans = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
});

// ตัวอักษรไทยของเนื้อหา ปุ่ม ฟอร์ม (loopless)
const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai", "latin"],
});

// ตัวอักษรไทยของหัวเรื่อง (class font-display) แบบเรขาคณิต ใช้น้ำหนักปกติ
const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai"],
  weight: ["400", "500"],
});

// ที่อยู่เว็บจริงใช้ทำลิงก์เต็มของรูปและหน้าที่แชร์ (Open Graph) ตั้งค่าได้ด้วย NEXT_PUBLIC_SITE_URL ดู .env.example
const SITE_URL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getSiteTranslation();
  return {
  metadataBase: new URL(SITE_URL),
  title: { default: siteT("Saan ดูแลเรื่องศาลครบในที่เดียว"), template: "%s | Saan" },
  description: siteT("ตั้งศาลใหม่ ถอนย้าย ซ่อม และสมุดบน กับร้านที่ตรวจสอบแล้ว ราคาชัดเจน"),
  applicationName: "Saan",
};
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR_LIGHT },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR_DARK },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [cookieStore, locale] = await Promise.all([cookies(), getCustomerLocale()]);
  const largeText = cookieStore.get(TEXT_SIZE_COOKIE)?.value === "large";
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${dmSans.variable} ${anuphan.variable} ${prompt.variable} h-full antialiased ${largeText ? "text-large" : ""}`}
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <CustomerLocaleProvider preference={locale}>
            <SkipToContent />
            <div data-site-chrome className="contents">
              {isStagingTestMode() ? (
                <p className="border-b border-border bg-muted px-4 py-3 text-center text-sm">
                  <CustomerCopy thai="พื้นที่ทดสอบ ใช้ข้อมูลสมมติเท่านั้น ไม่มีการส่งข้อความหรือตัดเงินจริง" english="Test environment. Synthetic data only. No messages or real payments." />
                </p>
              ) : null}
              <SiteHeader />
              <CustomerLanguagePicker />
            </div>
            {children}
            <div data-site-chrome className="contents"><SiteFooter /></div>
            <Toaster position="top-center" />
          </CustomerLocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
