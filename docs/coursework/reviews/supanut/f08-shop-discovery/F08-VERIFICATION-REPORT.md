# F-08 Shop Discovery — Verification Report (Issue #55)

- **รายวิชา / งาน:** CPE 334 Software Engineering — Sprint 3 (`F-08`: Public shop profile, map and accessible browse)
- **Issue เป้าหมาย:** [`#55` — `[S3] F-08 Verify public shop profile, map and accessible browse`](https://github.com/iceswift/saan_webapp/issues/55)
- **ผู้จัดทำ:** Supanut Sopha (`67070503441`, `@ikmie`) · Reviewer: Suwiwat Sinsomboon (`@iceswift`)
- **เวอร์ชันที่ทดสอบ:** Integrated staging SHA `a9d4cbd86a7444264740152adc2df0153ed81b64` (`a9d4cbd`)
- **เวลาที่รันหลักฐาน (ICT):** `2026-11-29 16:37–16:40 ICT` (`Asia/Bangkok`)
- **สภาพแวดล้อม:** Isolated local loopback production build (`next build --webpack`, Next.js `16.4.5`, Node `v24.14.0`, Windows, SQLite สังเคราะห์, headless Chrome ผ่าน CDP) · **GCP Post-Deploy Verification:** `SKIP / PENDING` (รอ release `staging → main` ใน Issue `#57`)

---

## 1. ขอบเขตและสัญญาที่ยืนยัน (FR-08, BR-05, NFR-03)

อ้างอิงสัญญา F-08 ใน `docs/coursework/DELIVERABLE-2-WORKING-REPORT.md` (PR `#67`):
- **Public projection (`FR-08`, `BR-05`):** แสดงเฉพาะร้าน `VERIFIED` ด้วยฟิลด์ธุรกิจสาธารณะ (`address`, `areas`, `contactHours`, `coverUrl`, `id`, `kind`, `location`, `name`), ปัดพิกัดเป็นทศนิยม 3 ตำแหน่ง (approximate pin), ร้านที่ไม่มีพิกัดยังค้นหาได้ในรายการ (list fallback), และไม่เปิดเผยร้าน `PENDING`/`REJECTED` หรือพิกัด/ข้อความส่วนตัวของลูกค้า (`Vow`, `Address`) หรือ `userId`
- **Owner-scoped updates (`FR-08`, `BR-05`):** แก้ไข `publicAddress` (≤500 ตัวอักษร, ละเว้น = คงเดิม, สตริงว่าง = ล้างค่า) และ `base` pin (คู่พิกัดในกรอบประเทศไทย) ได้เฉพาะเจ้าของร้านผ่าน `updateProviderProfile`
- **Accessible browse (`NFR-03`):** ที่ความกว้าง `325 CSS px` ทั้งตัวอักษรปกติ (`16px` root) และตัวอักษรใหญ่ (`html.text-large`, `19px` root) ทั้งโหมดสว่างและมืด ต้องไม่มี horizontal overflow (`scrollWidth <= 325`), รองรับคีย์บอร์ดและรายการร้านไม่มีหมุด, และเป้าแตะหลัก `>= 44 CSS px`

---

## 2. ผลการทดสอบอัตโนมัติและเบราว์เซอร์จริงบน `a9d4cbd`

### 2.1 Integration Tests (`a9d4cbd`)

| คำสั่ง | ผลลัพธ์ | ไฟล์หลักฐาน |
|---|---|---|
| `node --conditions=react-server --import tsx --test tests/shop-directory.integration.test.ts tests/provider-profile.integration.test.ts` (isolated `money-test.db`) | **2 passed, 0 failed, 0 skipped** (Exit 0) | [f08-integration-a9d4cbd.log](logs/f08-integration-a9d4cbd.log) |

### 2.2 Acceptance Criteria & Browser Verification (`D2-F08-01`–`03`)

ไฟล์ผลอ่านกลับและค่าที่วัดได้จริง: [f08-verification-a9d4cbd.json](logs/f08-verification-a9d4cbd.json)

| AC / Test ID | เวลา (ICT) | Expected | Actual (Observed + DB/HTML Readback) | ผล | หลักฐานภาพ |
|---|---|---|---|---|---|
| **F08-AC-01 / D2-F08-01** | `2026-11-29 16:40:15 ICT` | ร้าน `VERIFIED` (ทั้งแบบมีหมุดและไม่มีหมุด) ปรากฏใน `/shops` และ `/shops/[id]`; พิกัดปัดเหลือ 3 ตำแหน่ง (`13.756`, `100.502`); ร้าน `PENDING`, พิกัดดิบ 6 ตำแหน่ง, และข้อมูลส่วนตัว (`Vow`/`Address`) ไม่รั่วไหล | แสดงร้าน `VERIFIED` ครบ 2 ร้าน (`พบ 2 ร้าน · มีหมุด 1 ร้าน`); `/shops` และ `/shops/[id]` แสดง `13.756, 100.502`; ตรวจ HTML ไม่พบสตริงต้องห้ามทั้ง 8 รายการ (`0/8` leaks: ร้าน `PENDING`, พิกัดดิบ `13.756393`/`100.501728`, พิกัดบนบาน `14.123456`, ที่อยู่ลูกค้าส่วนตัว `13.888888`) | **PASS** | [01-f08-shops-desktop-light.png](screenshots/01-f08-shops-desktop-light.png) |
| **F08-AC-02 / D2-F08-02** | `2026-11-29 16:40:18 ICT` | เจ้าของร้าน A อัปเดต `publicAddress` และหมุดใหม่ (`13.724611, 100.493288`) แล้วรีโหลดเห็นค่าใหม่ (ปัดเป็น `13.725, 100.493`); ละเว้น = คงเดิม; `""` = ล้างค่า; พิกัดนอกไทย/ไม่ครบคู่ และบัญชีอื่นไม่สามารถแก้ร้าน A ได้ | Owner update `ok=true`; รีโหลด `/shops` และ `/shops/[id]` พบที่อยู่ใหม่และพิกัด `13.725, 100.493` (ไม่รั่ว 6 ตำแหน่ง); omit คงค่าเดิม, `""` ล้างค่าสำเร็จ; พิกัดนอกไทย (`51.5074,-0.1278`) และพิกัดไม่ครบคู่คืน `ok=false`; Buyer (`ok=false`) และ Shop B ไม่สามารถเปลี่ยนข้อมูล Shop A ใน DB ได้ | **PASS** | [02-f08-shop-detail-updated.png](screenshots/02-f08-shop-detail-updated.png) |
| **F08-AC-03 / D2-F08-03** | `2026-11-29 16:40:33 ICT` | ที่ `325 CSS px` ทั้ง normal (`16px`) / large (`19px`) × light / dark บน `/shops` และ `/browse`: ไม่มี horizontal overflow (`scrollWidth <= 325`), คีย์บอร์ดโฟกัสและเลือกร้านไม่มีหมุดได้, วัดขนาดปุ่มหลัก `>= 44px` | ผ่านครบ **8/8** คอมบิเนชัน (`docScrollWidth = 325 <= 325`, 0 overflow); `/browse` ปุ่มที่มองเห็น `16/16` มีความสูง `>= 44px` (`below44: []`); `/shops` ปุ่มของแอป `9/9` สูง `>= 44px` (มีเพียงลิงก์ attribution ภายนอก `OpenStreetMap` ที่ `h=18–21px`); คีย์บอร์ดโฟกัสและเปิดรายละเอียดร้านไม่มีหมุด (`ร้านศาลทดสอบ F08 ไม่มีหมุด`) สำเร็จ | **PASS** | [03-f08-shops-325px-normal-light.png](screenshots/03-f08-shops-325px-normal-light.png), [04-f08-shops-325px-large-dark.png](screenshots/04-f08-shops-325px-large-dark.png), [05-f08-browse-325px-large-light.png](screenshots/05-f08-browse-325px-large-light.png), [06-f08-browse-325px-large-dark.png](screenshots/06-f08-browse-325px-large-dark.png) |

### 2.3 ตารางค่าที่วัดจริงที่ความกว้าง `325 CSS px` (`NFR-03`)

| Route | Theme | Text Size | Root Font | `scrollWidth / innerWidth` | Overflow | ปุ่มที่มองเห็น `< 44px` |
|---|---|---|---:|---:|---|---|
| `/shops` | Light | Normal | `16px` | `325 / 325` | ไม่ล้น | 0 ปุ่มแอป *(มีเฉพาะลิงก์ attribution `OpenStreetMap` 18px)* |
| `/shops` | Dark | Normal | `16px` | `325 / 325` | ไม่ล้น | 0 ปุ่มแอป *(มีเฉพาะ `OpenStreetMap` 18px)* |
| `/shops` | Light | Large | `19px` | `325 / 325` | ไม่ล้น | 0 ปุ่มแอป *(มีเฉพาะ `OpenStreetMap` 21px)* |
| `/shops` | Dark | Large | `19px` | `325 / 325` | ไม่ล้น | 0 ปุ่มแอป *(มีเฉพาะ `OpenStreetMap` 21px)* |
| `/browse` | Light | Normal | `16px` | `325 / 325` | ไม่ล้น | **0** (`16/16 >= 44px`) |
| `/browse` | Dark | Normal | `16px` | `325 / 325` | ไม่ล้น | **0** (`16/16 >= 44px`) |
| `/browse` | Light | Large | `19px` | `325 / 325` | ไม่ล้น | **0** (`16/16 >= 44px`) |
| `/browse` | Dark | Large | `19px` | `325 / 325` | ไม่ล้น | **0** (`16/16 >= 44px`) |

---

## 3. ข้อสังเกต / Defect ระดับ Minor ที่พบจากการตรวจภาพจริง (เปิดเผยตามจริง)

1. **Minor UI clip บน `/shops/[id]` ([ภาพ 02](screenshots/02-f08-shop-detail-updated.png)):** บริเวณใต้แบนเนอร์ปกด้านซ้าย (ก่อนข้อความ `ให้บริการ กรุงเทพมหานคร`) ป้าย/ข้อความขนาดเล็กถูกขอบล่างของแบนเนอร์บังบางส่วน (ไม่กระทบข้อมูลสาธารณะหรือการทำงานหลัก แต่ควรปรับระยะขอบใน Sprint 3 polish)
2. **Minor overlay ทับขอบล่างในโหมดทดสอบที่ `325px` บน `/shops` ([ภาพ 03](screenshots/03-f08-shops-325px-normal-light.png), [ภาพ 04](screenshots/04-f08-shops-325px-large-dark.png)):** ป้ายลอย `พื้นที่ทดสอบ · ไม่มีร้านหรือการซื้อขายจริง` มุมล่างซ้ายทับขอบล่างของแผ่นรายการร้านเมื่อพับอยู่ที่ความกว้าง `325px` (ไม่มี horizontal overflow และปุ่มหลักยังแตะได้)
3. **ข้อจำกัดที่ยังคงอยู่:** ยังไม่ได้ทดสอบบนมือถือจริง (iOS/Android), ยังไม่ได้จำลอง map-tile outage, และยังรอ post-deploy verification บน GCP หลัง release ใน Issue `#57`

---

## 4. แยกความรับผิดชอบ (AI vs. Supanut)

- **ส่วนที่ AI รันและสรุปให้:** รัน integration tests (`shop-directory`, `provider-profile`), build `--webpack` บน `a9d4cbd`, รันชุดตรวจเบราว์เซอร์ Chrome จริง + Server Action + DB readback + การวัด `325px` / `44px` ครบ 8 คอมบิเนชัน, และรวบรวมรายงานนี้
- **ส่วนที่ Supanut ต้องตรวจด้วยตัวเอง:** ตรวจภาพทั้ง 6 ภาพ (`01`–`06`) และผลวัดในตารางด้านบนก่อนนำเข้า repo / อัปเดต Issue `#55` ครับ
