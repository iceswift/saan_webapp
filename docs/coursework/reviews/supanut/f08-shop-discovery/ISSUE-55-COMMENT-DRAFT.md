# ร่างคอมเมนต์สั้นสำหรับ Issue #55 (ให้ Supanut ตรวจและโพสต์เอง)

อัปเดตผลตรวจ **F-08 (`F08-AC-01`–`03` / `D2-F08-01`–`03`)** บน integrated staging SHA **`a9d4cbd86a7444264740152adc2df0153ed81b64`** (`2026-11-29 16:37–16:40 ICT`, isolated local build + SQLite สังเคราะห์ + Chrome CDP) ครับ

- **Integration tests (`shop-directory.integration.test.ts`, `provider-profile.integration.test.ts`):** **2/2 PASS** (0 fail, 0 skip).
- **F08-AC-01 / D2-F08-01 (Public Projection & Privacy):** **PASS** — `/shops` และ `/shops/[id]` แสดงเฉพาะร้าน `VERIFIED` ทั้งแบบมีหมุดและไม่มีหมุด (`พบ 2 ร้าน · มีหมุด 1 ร้าน`), ปัดพิกัดเหลือ 3 ตำแหน่ง (`13.756, 100.502`), และไม่พบข้อมูลร้าน `PENDING` พิกัดดิบ 6 ตำแหน่ง หรือพิกัด/ข้อความส่วนตัวจาก `Vow`/`Address` (`0/8` leaks).
- **F08-AC-02 / D2-F08-02 (Owner-Only Updates):** **PASS** — เจ้าของร้านอัปเดต `publicAddress` + พิกัดใหม่แล้วรีโหลดเห็นค่าปัดทศนิยม 3 ตำแหน่ง (`13.725, 100.493`), ละเว้นฟิลด์คงค่าเดิม, สตริงว่างล้างค่าได้; พิกัดนอกไทย/ไม่ครบคู่และคำขอจากบัญชีอื่นถูกปฏิเสธโดยไม่เปลี่ยนข้อมูลร้านใน DB.
- **F08-AC-03 / D2-F08-03 (Accessible Browse & `325px` / `NFR-03`):** **PASS** — ตรวจครบ 8 คอมบิเนชัน (`/shops` & `/browse` × Light/Dark × Normal `16px`/Large `19px`) ที่ `325 CSS px` ได้ `scrollWidth = 325` (**0 horizontal overflow**), ปุ่มหลักของแอปสูง `>= 44px` ทุกปุ่ม (`/browse` 16/16, `/shops` 9/9 ยกเว้นลิงก์ attribution ภายนอก `OpenStreetMap` 18–21px), และคีย์บอร์ดโฟกัส/เลือกร้านไม่มีหมุดได้.
- **Minor UI findings (disclosed for Sprint 3 polish):** (1) บน `/shops/[id]` ป้ายเล็กใต้แบนเนอร์ปกด้านซ้ายถูกขอบล่างแบนเนอร์บังบางส่วน; (2) ที่ `325px` บน `/shops` ป้าย `พื้นที่ทดสอบ` มุมล่างซ้ายทับขอบล่างของแผ่นรายการร้านเล็กน้อย.
- **Pending:** ทดสอบบนอุปกรณ์มือถือจริง, map-tile outage, และ GCP post-deploy verification หลัง release ใน `#57`.

*(หมายเหตุ: AI ช่วยรันชุดทดสอบอัตโนมัติ/เบราว์เซอร์และเก็บค่าที่วัดจริงบนเครื่อง local ส่วนผมตรวจภาพหน้าจอและผลลัพธ์ด้วยตนเองก่อนโพสต์ครับ)*
