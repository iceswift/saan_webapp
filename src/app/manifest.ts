import type { MetadataRoute } from "next";
import { THEME_COLOR_LIGHT } from "@/lib/prefs";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saan | Shrine services",
    short_name: "Saan",
    description: "Find verified shops for shrine installation, relocation and repair. Keep a personal vow journal.",
    start_url: "/",
    display: "standalone",
    // ไอคอนเป็นซุ้มประตูศาลสีชาดบนพื้นดำอุ่น จึงใช้สีพื้นสว่างของแอปเป็นพื้นหลังหน้าเปิด
    background_color: THEME_COLOR_LIGHT,
    theme_color: THEME_COLOR_LIGHT,
    lang: "en",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
