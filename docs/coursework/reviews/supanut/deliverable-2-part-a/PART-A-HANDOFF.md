# Deliverable 2 — Part A Handoff Report (Issue #47)

- **รายวิชา / งาน:** CPE 334 Software Engineering — Project Deliverable 2 (Part A: Sprint 1 Continuity, Baseline Reconciliation & Lab 5–7 Change/Defect Status)
- **ทีม:** Shrine seller · รหัส `EN-021_P4` · **Theme 4 — E-Commerce or Ordering System**
- **ผู้จัดทำและส่งมอบ:** Supanut Sopha (`67070503441`, `@ikmie`) → ส่งมอบให้ Suwiwat Sinsomboon (`67070503444`, `@iceswift`)
- **Issue / ร่างรายงานอ้างอิง:** [Issue `#47`](https://github.com/iceswift/saan_webapp/issues/47) · [PR `#67` (`7436703`, `DELIVERABLE-2-WORKING-REPORT.md`)](https://github.com/iceswift/saan_webapp/pull/67)
- **Repository:** `https://github.com/iceswift/saan_webapp`
- **เวอร์ชันที่ทดสอบรอบนี้ (Integrated Staging SHA):** `a9d4cbd86a7444264740152adc2df0153ed81b64` (`a9d4cbd`, Sprint 2 + Sprint 3 F-07 บน `staging`; PR `#67` ที่ `7436703` แก้เฉพาะไฟล์รายงาน `docs/coursework/DELIVERABLE-2-WORKING-REPORT.md` ไม่มีแก้โค้ดแอป)
- **เวลาที่รันหลักฐาน (ICT):** `2026-11-29 16:16–16:20 ICT` (`Asia/Bangkok`)

> **การแยกส่วนงาน AI vs. Human Verification:** การรวบรวมข้อมูลจาก repo/PDF/GitHub และก่ารันชุดทดสอบอัตโนมัติ/เบราว์เซอร์ Chrome จริงบน isolated worktree (`a9d4cbd`, SQLite สังเคราะห์) ดำเนินการโดย AI ภายใต้การกำกับของ Supanut **ยังไม่ถือเป็นการยืนยันด้วยตนเองของ Supanut หรือการรับรอง Sprint 1 อย่างเป็นทางการ** จนกว่า Supanut จะตรวจรายงาน ภาพหลักฐาน และผลลัพธ์ด้านล่างด้วยตนเองก่อนโพสต์ลง Issue `#47`

---

## 1. สถานะ Sprint 1 Baseline, ประวัติ SHA และสถานะการรับรอง

### 1.1 ตารางแยก Commit SHA ตามบทบาทจริง

| บทบาทในประวัติโครงการ | Commit SHA (Full / Short) | วันที่ (UTC / ICT) | แหล่งอ้างอิง & สถานะ |
|---|---|---|---|
| **ซอร์สที่ใช้เก็บภาพเบราว์เซอร์ Sprint 1 ของ Supanut (PR `#14`)** | `849294959eeadd6ef88a8c8110c1ba3674b57925` (`8492949`) | 2026-11-04 09:51Z / 16:51 ICT | Deliverable 1 หน้า 29–34; PR `#14` (`99171fd`) อัปโหลด 23 ไฟล์และภาพ `01`–`09` บนซอร์สนี้ |
| **ซอร์สแอปที่เสนอเป็น Sprint 1 Release** | `9377577047bf210c5e72da0cf7fbab5733451fa0` (`9377577`) | 2026-11-06 18:57Z / 2026-11-07 01:57 ICT | Deliverable 1 หน้า 1, 25, 28; `RELEASE-STATUS.md` หลัง PR `#10` (`3f536bf`) + PR `#11` (`9377577`, แก้ validation วันปฏิทิน `1541d24`) — merge ด้วย owner bypass (ยังไม่มี peer PR approval บน GitHub) |
| **ซอร์สที่ใช้รันเบราว์เซอร์ซ้ำช่วงปิด Sprint 1** | `4c55d7c5f665ced5909306f8cd8935b4ba111c76` (`4c55d7c`) | 2026-11-07 07:50Z / 14:50 ICT | `RELEASE-STATUS.md` & Deliverable 1 หน้า 29; `main` หลัง PR `#15` — AI-assisted Playwright rerun ผ่าน checkout → mock deposit → shop confirm → buyer reload |
| **ซอร์สที่ Deliverable 1 ตรวจและส่งรายงาน (Inspected Baseline)** | `8984429fdfdf86562fcd2b55f7317f4daf3711fa` (`8984429`) | 2026-11-07 13:11Z / 20:11 ICT | Deliverable 1 หน้า 1 (`Inspected baseline`); `main` หลัง PR `#17` ปรับรายงานให้ตรง Theme 4 |
| **Lab 5 Release แรกบน GCP Cloud Run** | `2d9c29aef60c82d89b2862258e07ae7efa3aca85` (`2d9c29a`) | 2026-11-11 15:05Z / 22:05 ICT | PR `#28` (`staging → main`, `@ikmie` Approved), Deploy Run `#1` (`43044911909`) |
| **Lab 5 Release ล่าสุด / Lab 6 Declared UAT Baseline** | `f1aa54253b4711daaa03ba78d580e2ed99348e34` (`f1aa542`) | 2026-11-12 15:06Z / 22:06 ICT | PR `#35` (`staging → main`, `@ikmie` Approved), Deploy Run `#3` (`43244290202`), Cloud Run `saan-00011-bey` (public) & `saan-uat-00001-5nm` (private UAT ที่ทีม Quevo รายงาน 5 PASS) |
| **Lab 6 Controlled Exercise A-06 Fix (สาขาฝึกแยก)** | `4860c2ecb750a601fd079b50ca622be64bd5a79a` (`4860c2e`) | 2026-11-28 04:07Z / 11:07 ICT | PR `#46` (`codex/lab6-a06-fix` `fa65e06` → `codex/lab6-controlled-exercise`, `@ikmie` Approved) แก้ defect จำลอง `cf4f412` บนสาขาฝึกเท่านั้น — **ไม่ได้ merge เข้า `staging` (`a9d4cbd`) หรือ `main` (`4a9d1cd`)** |
| **Lab 7 Release บน `main` / Cloud Run ล่าสุด** | `4a9d1cde2f4504e99081c2b659bffaf246ef1f6f` (`4a9d1cd`) | 2026-11-27 17:20Z / 2026-11-28 00:20 ICT | `origin/main` ล่าสุด (PR `#45`, `@ikmie` Approved); CI Run `#152` (`46041064463`) PASS; Deploy Run `#4` (`46041064586`) PASS → public `saan-00020-pub`, private UAT `saan-uat-lab7-4a9d1cd` |
| **Sprint 2 Complete Staging Point** | `24aad41cc9c38af997fa17830df9f89f38a79d36` (`24aad41`) | 2026-11-29 14:40 ICT | `staging` หลัง merge PR `#60`, `#62`, `#63`, `#65`, `#66` (`F-05` + `F-06` ครบ) |
| **Integrated Staging Candidate ที่รัน `D2-S1-01` รอบนี้** | **`a9d4cbd86a7444264740152adc2df0153ed81b64`** (`a9d4cbd`) | 2026-11-29 14:43 ICT | `staging` หลัง merge PR `#64` (`F-07` private records); GitHub Staging CI `46239330224` PASS; PR `#67` (`7436703`) อัปเดตเฉพาะรายงานบนฐานนี้ — **ยังไม่ได้ release ขึ้น `main` / deploy ขึ้น GCP (รอ Issue `#57`)** |

### 1.2 สถานะการรับรองและการอนุญาตที่ยังยืนยันไม่ได้

| ประเด็น | สถานะ | หลักฐานที่ตรวจพบ | ต้องขอหลักฐานอะไร / จากใคร |
|---|---|---|---|
| **SHA ที่ทีมรับรอง Sprint 1 อย่างเป็นทางการ (`OD-03`)** | **ยังยืนยันไม่ได้** | Deliverable 1 หน้า 1, 5, 25, 29, `RELEASE-STATUS.md`, PR `#67`, และ `verification-record.md` ระบุตรงกันว่ายังไม่มี formal student acceptance; `git tag -l` ว่าง (ยังไม่มี immutable release tag); PR `#10`/`#11` เดิมไม่มี peer review บน GitHub; ผล 5 PASS ของ Quevo บน `f1aa542` เป็นผล Lab 6 UAT ไม่ใช่ formal Sprint 1 acceptance | บันทึกการรับรองร่วมกันของ **นิสิตทั้งสองคน (Suwiwat & Supanut)** พร้อมสร้าง immutable Git tag; และหากต้องข้อยกเว้นย้อนหลังเรื่องลำดับ merge PR `#10`/`#11` ขอคำยืนยันจาก **อาจารย์ผู้สอน / TA** |
| **การอนุญาตนำโค้ด Saan เดิมมาใช้ต่อ (`OD-02`, Issue `#3`)** | **ยังยืนยันไม่ได้** | Deliverable 1 หน้า 1, 5, 12, 25, 29 ระบุเปิดค้าง และ `group_work_specs_v1.pdf` (6 ต.ค. 2026) ไม่ได้ปิดประเด็นนี้ | คำยืนยันเป็นลายลักษณ์อักษรจาก **อาจารย์ผู้สอน (รศ.ดร.สุเทพ มาดารัศมี) / TA** |
| **ขอบเขต Theme 4 เพิ่มเติม (Catalog Editing & Order/Sales Summaries)** | **เปิดค้าง (ส่งต่อ Issue `#53`)** | `group_work_specs_v1.pdf` **หน้า 6** (Theme 4) ระบุให้ผลิตภัณฑ์ฉบับสมบูรณ์ครอบคลุม catalog editing และ order/sales summaries/reporting ซึ่งยังไม่ได้ผูก FR/AC ใน Deliverable 1; PR `#67` ระบุตรงกันให้ตกลงใน `#53` โดยคง `Sprint 2 = F-05–F-06` และ `Sprint 3 = F-07–F-09` | บันทึกข้อตกลงขอบเขตและการผูก FR/AC/Sprint ใน **Issue `#53`** |

---

## 2. ตารางข้อค้นพบจาก Lab 5–7 (Change / Defect Register)

| ID | แหล่งอ้างอิง | Requirement / AC ที่กระทบ | ข้อค้นพบ | การตัดสินใจ | สถานะ | PR หรือ SHA ที่แก้ | ผลทดสอบซ้ำ (เวอร์ชันที่ทดสอบ) |
|---|---|---|---|---|---|---|---|
| **L5-01** | Issues `#18`–`#22`, PR `#23`–`#28` | `NFR-04`, CI/CD & Cloud Run release | ต้องมี CI gate บล็อก merge เมื่อเช็กตก, Docker build และ Cloud Run deploy ที่อ่าน URL จาก `--tag=candidate` (แก้จาก review PR `#27`/`d1ff253`) | ใช้ reusable CI + branch protection (พิสูจน์ block ที่ PR `#24`) และ deploy ด้วย full SHA + digest บน Cloud Run | **พบ PR ที่ merge & deploy บน `main` แล้ว; ยังไม่ deploy `a9d4cbd` ขึ้น GCP** | PR `#23`, `#25`, `#27`, `#28` (`2d9c29a`, Deploy Run `#1`) → ล่าสุด Deploy Run `#4` (`46041064586`, `4a9d1cd`, `saan-00020-pub`) | Local `a9d4cbd`: `typegen`, `typecheck`, `lint`, `db:postgres:check`, `test:unit` (34/34), `test:integration` (69/69), `build`, `check-css` **PASS**; GitHub Staging CI `46239330224` **PASS**; GCP post-deploy สำหรับ `a9d4cbd` = **PENDING (`#57`)** |
| **L5-02** | Issues `#20`–`#22`, PR `#30`, `#31`, `#34`, `#35` | `FR-01`, `BR-06`, `NFR-01` | ไม่มีผู้ให้บริการ SMS/โดเมนผลิตจริง จึงเปิด public test login/mock checkout ไม่ได้ (เดิมบล็อก `Lab C04`) | เพิ่ม `/login/lab` แบบหมดอายุและ provision บัญชีทดสอบผ่าน migration pipeline พร้อมคง guard fail-closed ใน `runtime-policy.ts` | **พบ PR ที่ merge แล้ว + ตรวจ guard ผ่านบน `a9d4cbd` (local); SMS จริงยังอยู่นอกขอบเขต** | PR `#31` (`ca901b2`), PR `#35` (`f1aa542`, Deploy Run `#3`, `saan-00011-bey`) | Local `a9d4cbd`: `test:integration` 69/69 **PASS** (รวม guard ป้องกันเปิด test login / mock payment ใน production) |
| **L5-03** | `docs/labs/lab-05/checklist.md`, `DEPLOYMENT-STATUS.md` | `NFR-05`, Persistence & Build | 1) ต้องยืนยันความทนทานของ Cloud SQL + `/data/uploads` ข้ามการ redeploy บน GCP; 2) `next build` (Turbopack) มีคำเตือน dynamic-FS tracing เดิม 3 จุดใน `src/server/storage.ts` | ใช้ Cloud SQL + GCS mount `/data/uploads` และบันทึก tracing warnings เป็น debt ระดับต่ำที่รับทราบ | **พบ PR ที่ merge แล้ว; GCP persistence retest บน candidate ใหม่รอ `#57`** | PR `#28` (`2d9c29a`) | Local `a9d4cbd`: `npm run build` **PASS** (คงคำเตือน tracing เดิม 3 จุด); GCP restart/upload persistence บน candidate ใหม่ = **PENDING (`#57`)** |
| **L6-01** | Issues `#36`–`#38`, `#41` (Quevo UAT) | `F-01`–`F-04`, `AC-01`–`AC-12` | ทีมคู่ทดสอบ Quevo ทดสอบ Saan บน declared baseline `f1aa542` (`saan-uat-00001-5nm`) ได้ผล 5 PASS ไม่พบ defect จริงบน `main` | ยอมรับเป็นผล UAT รอบ Lab 6 แยกต่างหากจาก formal Sprint 1 student acceptance (`OD-03`) | **ยืนยันเส้นทางหลักซ้ำผ่านบน `a9d4cbd` (local); formal Sprint 1 acceptance ยังเปิดค้าง** | Baseline `f1aa542` / `saan-uat-00001-5nm` (ไม่มีแก้โค้ดจาก 5 เคสนี้) | Local `a9d4cbd`: `D2-S1-01A–F` (6/6) และ `check-http` (36/36) **PASS** (`2026-11-29 16:19 ICT`) |
| **L6-02 (A-06)** | **Lab 6 Controlled Exercise A-06**, PR `#46` (`cf4f412` → `4860c2e`) | `FR-04`, `AC-09` (การ์ดสถานะนัดฝั่งลูกค้า) | Defect จำลองที่ `cf4f412` บนสาขาฝึกแยก `codex/lab6-controlled-exercise` ตัดวันเวลานัดออกจากการ์ดสถานะลูกค้า (เหลือแค่ `"ร้านยืนยันแล้ว"`) | แก้ใน PR `#46` (`fa65e06` → merge `4860c2e` บน `codex/lab6-controlled-exercise` พร้อม `describe-order-status.ts`, `appointment-time.ts`, `tests/buyer-order-status.test.ts`); **ตรวจ git ancestry แล้ว: ทั้ง `cf4f412` และ `4860c2e` ไม่ได้อยู่ใน `staging` (`a9d4cbd`) หรือ `main` (`4a9d1cd`)** เพราะ `main`/`staging` ไม่เคยมี defect `cf4f412` อยู่ตั้งแต่ต้น | **Merge แล้วเฉพาะบนสาขาฝึก `codex/lab6-controlled-exercise` (`4860c2e`) — ยังไม่ได้เข้า `a9d4cbd`/`main`; ยืนยันพฤติกรรมจริงผ่านบน `a9d4cbd` (local)** *(หมายเหตุ: ยังไม่มีบันทึก partner retest ของ Quevo บน `4860c2e` และยังไม่ได้นำ unit test `tests/buyer-order-status.test.ts` เข้า `staging`/`main`)* | PR `#46` (`4860c2e` บนสาขาฝึกแยก); บน `a9d4cbd` โค้ด `src/app/orders/[id]/page.tsx` L58 แสดง `ร้านนัดเข้างาน ${formatWhen(order.scheduledAt)}` อยู่แล้ว | Local `a9d4cbd`: `D2-S1-01D` ลูกค้ารีโหลด `/orders/cmx1mohg7000hj6cc6j3i3sm2` แสดง **`"ร้านนัดเข้างาน พุธ 2 ธ.ค. 09:00 น."`** ตรงกับ DB `2026-12-02T02:00:00.000Z` (**PASS**, [ภาพ 05](screenshots/05-d2-buyer-reloaded-confirmed.png)) |
| **L7-01** | **Lab 7 Maintenance**, Issues `#39`–`#42`, PR `#43`–`#45` | `F-03`, `BR-02`, `AC-06` (booking lead time 1–7 วัน) | ขยายกฎวันจองล่วงหน้าเฉพาะร้าน (`bookingLeadDays` 1–7 วันปฏิทินไทย, default 1, แก้ได้เฉพาะเจ้าของร้าน verified, ปฏิเสธวันเร็วเกินกฎและ stale checkout โดยไม่เขียน DB, คงสิทธิออเดอร์เดิมที่บันทึกแล้ว) | Peer-reviewed contract PR `#43` (`27b22c1`) → TDD red `624412a` → fix PR `#44` (`60be265`) → release `main` PR `#45` (`4a9d1cd`) + merge เข้า `staging` (`a9d4cbd`) | **Merge เข้า `main` และ `staging` (`a9d4cbd`) แล้ว + รันทดสอบซ้ำผ่านบน `a9d4cbd` (local); GCP post-deploy โดย Supanut รอ `#57`** | PR `#43` (`27b22c1`), PR `#44` (`60be265`), PR `#45` (`4a9d1cd`, Deploy Run `#4` `saan-00020-pub`), อยู่ใน `a9d4cbd` แล้ว | Local `a9d4cbd`: `check-http` (live clock) **36/36 PASS** รวม `L7-T02`, `L7-T03`, `L7-T05` (`2026-11-29 16:19 ICT`) และเบราว์เซอร์จริง `D2-S1-01A/E` **PASS** (รวม stale checkout rejection 0 writes); *ข้อจำกัดที่พบ:* เมื่อรัน `check-http` ด้วย preload `docs/labs/lab-07/test-clock.cjs` (pinned `2027-01-01`) สะดุดที่ `F07-AC-03` (`TypeError: Date.parse is not a function` จากตัว preload ไม่ใช่บั๊กแอป) |

---

## 3. ผลการรัน `D2-S1-01` บน Integrated Staging SHA `a9d4cbd`

### 3.1 ข้อมูลการรันและขอบเขตความปลอดภัย

- **Tested Commit SHA:** `a9d4cbd86a7444264740152adc2df0153ed81b64` (`origin/staging` หลัง PR `#64`; PR `#67` ที่ `7436703` แก้เฉพาะไฟล์รายงาน)
- **เวลาที่รัน (ICT):** `2026-11-29 16:16:47 ICT` ถึง `2026-11-29 16:20:01 ICT`
- **Environment (Local / Staging-Parity Isolated):** Windows 11, Node `v24.14.0`, Next.js `16.4.5`, detached git worktree แยกชั่วคราว (ลบออกแล้วหลังรัน ไม่แตะ working tree หลัก), SQLite สังเคราะห์แยกต่อรอบ, loopback `next start`, headless Chrome `1280×900` ผ่าน CDP, `APP_ENV=staging`, `STAGING_TEST_MODE=true`, `PAYMENT_PROVIDER=mock`, `PAYMENT_MUTATIONS_DISABLED=false`
- **ข้อมูลสังเคราะห์และการปิดบังความลับ:** ใช้เฉพาะบัญชีสังเคราะห์ (`0801110001` Buyer A, `0801110002` Verified Shop A ตั้ง `bookingLeadDays=3` + บล็อกวัน `2026-12-04`, `0801110003` Unrelated Buyer B, `0801110004` Unrelated Verified Shop B), สินค้า ฿12,000 + บริการเสริมร้านเดียวกัน ฿2,500 = ยอดรวม ฿14,500, มัดจำ 30% = ฿4,350; **ไม่มี OTP, session cookie, credentials หรือข้อมูลลูกค้าจริงในหลักฐานใดๆ**

### 3.2 ชุดตรวจสอบอัตโนมัติ (Local Isolated — `a9d4cbd`)

| รหัสหลักฐาน | คำสั่ง | Expected | Actual | ผล | ไฟล์หลักฐาน |
|---|---|---|---|---|---|
| **EV-A-01** | `npx next typegen`, `npm run typecheck`, `npm run lint`, `npm run db:postgres:check` | Exit 0 ทุกคำสั่ง | Exit 0 ทุกคำสั่ง | **PASS** | [quality-and-tests-a9d4cbd.log](logs/quality-and-tests-a9d4cbd.log) |
| **EV-A-02** | `npm run test:unit` & `npm run test:integration` | ผ่านทั้งหมด 0 fail/skip | `test:unit` **34/0/0**, `test:integration` **69/0/0** (Exit 0) | **PASS** | [quality-and-tests-a9d4cbd.log](logs/quality-and-tests-a9d4cbd.log) |
| **EV-A-03** | `npm run build` & `node docs/coursework/check-css.mjs` | Build ผ่าน + `BLD-AC-01` pass | Exit 0 ทั้งคู่ (`PASS BLD-AC-01`; คง Turbopack tracing warning เดิม 3 จุดใน `storage.ts`) | **PASS** | [quality-and-tests-a9d4cbd.log](logs/quality-and-tests-a9d4cbd.log) |
| **EV-A-04** | `node docs/coursework/check-http.mjs` (live clock `2026-11-29 ICT`) | 36/36 pass (Sprint 1 + Lab 7 + F-05 + F-06 + F-07) | **36 passed, 0 failed, 0 skipped** (Exit 0; รวม `HTTP-01`–`HTTP-13`, `L7-T02/T03/T05`, `F05-AC-01`–`08`, `F06-AC-01`–`08`, `F07-AC-01`–`04`) | **PASS** | [http-live-a9d4cbd.json](logs/http-live-a9d4cbd.json) |
| **EV-A-05** | `NODE_OPTIONS='--require=./docs/labs/lab-07/test-clock.cjs' node docs/coursework/check-http.mjs` (`2027-01-01 00:30 ICT`) | ตรวจ rollover ข้ามปี | ผ่าน 17 เคสแรกแล้วหยุดที่ `F07-AC-03` เพราะ `test-clock.cjs` ไม่ได้ forward `Date.parse` (`TypeError: Date.parse is not a function`) — เป็นข้อจำกัดของ preload เก่าจาก Lab 7 ไม่ใช่ข้อบกพร่องของแอป | **FAIL (Harness Limitation)** | [http-pinned-clock-a9d4cbd.json](logs/http-pinned-clock-a9d4cbd.json) |

### 3.3 ตารางผล `D2-S1-01` (เบราว์เซอร์ Chrome จริง + Server Action + อ่านกลับฐานข้อมูลบน `a9d4cbd`)

- **SHA:** `a9d4cbd86a7444264740152adc2df0153ed81b64` · **Environment:** Local Isolated (`1280×900` Chrome CDP + SQLite) · **DB Readback JSON:** [d2-s1-01-browser-readback-a9d4cbd.json](logs/d2-s1-01-browser-readback-a9d4cbd.json)

| รหัสเคส | เวลา (ICT) | บทบาท | Expected | Actual + ผลอ่านกลับฝั่งเซิร์ฟเวอร์/DB | ผล | รหัสหลักฐาน & ภาพประกอบ |
|---|---|---|---|---|---|---|
| **D2-S1-01A** | `2026-11-29 16:19:48 ICT` | Customer (`Buyer A`) | เลือกสินค้า Verified Shop A (฿12,000) + บริการเสริมร้านเดียวกัน (฿2,500) + วัน `2026-12-02` (D+3 ผ่าน `bookingLeadDays=3`) → สร้างออเดอร์ `AWAITING_DEPOSIT`, `total=14500`, `deposit=4350`, `items=2`, `events=1`, `payments=0` | สร้างออเดอร์ **`SN-773715`** (`cmx1mohg7000hj6cc6j3i3sm2`); DB ยืนยัน `status=AWAITING_DEPOSIT`, `total=14500`, `deposit=4350`, `items=2`, `events=1`, `payments=0`, `preferredDates=["2026-12-02"]`; ปฏิทิน UI ปิด `2026-12-01` (`d2Disabled=true`) และขีดฆ่าวันบล็อก `2026-12-04` (`aria-disabled="true"`) | **PASS** | **EV-B-01**, **EV-B-02** · [01-d2-checkout-form-lead3.png](screenshots/01-d2-checkout-form-lead3.png), [02-d2-order-awaiting-deposit.png](screenshots/02-d2-order-awaiting-deposit.png) |
| **D2-S1-01B** | `2026-11-29 16:19:51 ICT` | Customer (`Buyer A`) | จ่ายมัดจำจำลอง ฿4,350 → เปลี่ยนเป็น `AWAITING_PROVIDER` โดยมีรายการ `Payment` (`DEPOSIT`, `PAID`, `gateway=mock`) **เพียง 1 รายการ** และยิง `payDeposit` ซ้ำไม่สร้างรายการเพิ่ม | หน้าเว็บหลังรีโหลดแสดง `รอร้านยืนยันและนัดวัน · จ่ายมัดจำแล้ว` และ `มัดจำ 30% จ่ายแล้ว ฿4,350`; DB ยืนยัน `status=AWAITING_PROVIDER`, `paidDepositCount=1` (`amount=4350`, `gateway=mock`, `method=PROMPTPAY`), duplicate `payDeposit` ไม่เพิ่มแถว | **PASS** | **EV-B-03** · [03-d2-order-deposit-paid.png](screenshots/03-d2-order-deposit-paid.png) |
| **D2-S1-01C** | `2026-11-29 16:19:54 ICT` | Owning Verified Shop (`Shop A`) | ร้านเจ้าของงานยืนยันวันนัด `2026-12-02 09:00 ICT` ที่ผ่านกฎวันว่างอนาคต → เปลี่ยนเป็น `CONFIRMED` และบันทึก `scheduledAt=2026-12-02T02:00:00.000Z` | UI แสดง `รับงานแล้ว เตรียมไปทำงาน · นัด พ. 2 ธ.ค. 09:00 น.`; DB ยืนยัน `status=CONFIRMED`, `scheduledAt=2026-12-02T02:00:00.000Z`, `events=3` | **PASS** | **EV-B-04** · [04-d2-provider-confirmed.png](screenshots/04-d2-provider-confirmed.png) |
| **D2-S1-01D** | `2026-11-29 16:19:55 ICT` | Customer (`Buyer A`) | ลูกค้าเปิด `/orders/cmx1mohg7000hj6cc6j3i3sm2` กลับมาใหม่ เห็นยอดรวม ฿14,500 มัดจำจ่ายแล้ว ฿4,350 สถานะ `CONFIRMED` และวันนัดเดิม (ยืนยันไม่มีอาการ A-06 บน `a9d4cbd`) | หน้าเว็บแสดงหัวข้อสถานะ **`"ร้านนัดเข้างาน พุธ 2 ธ.ค. 09:00 น."`**, ไทม์ไลน์ `นัดหมาย วันพุธที่ 2 ธันวาคม 2569 เวลา 09:00 น.`, ยอดรวม ฿14,500, มัดจำ ฿4,350 (จ่ายแล้ว) ตรง DB ทุกฟิลด์ | **PASS** | **EV-B-05** · [05-d2-buyer-reloaded-confirmed.png](screenshots/05-d2-buyer-reloaded-confirmed.png) |
| **D2-S1-01E** | `2026-11-29 16:19:58 ICT` | Customer (`Buyer A`) — **Negative Rule** | 1) Stale checkout UI (โหลดตอน `lead=1` เลือก `2026-11-30` แล้วเพิ่มเป็น `lead=3` ก่อนส่ง); 2) ยิง `createInstallOrder` ตรงด้วย `[2026-11-30]`, `[2026-12-01, 2026-12-02]`, `[2026-11-29]`, `["2030-02-30"]`, `[2026-12-04]` (บล็อก) → ปฏิเสธครบทุกเคสด้วย 0 writes | UI แสดงข้อความแดง **`"ร้านนี้รับนัดตั้งแต่ วันพุธที่ 2 ธันวาคม 2569 เป็นต้นไป"`**; Action probe ทั้ง 5 เคสคืน `ok: false`; DB counts ก่อน/หลังเท่าเดิมทุกตาราง (`orders=1, items=2, events=3`) | **PASS** | **EV-B-06** · [06-d2-negative-stale-leadtime-rejection.png](screenshots/06-d2-negative-stale-leadtime-rejection.png) |
| **D2-S1-01F** | `2026-11-29 16:20:01 ICT` | Unrelated Buyer B & Unrelated Shop B — **Negative Ownership** | บัญชีที่ไม่เกี่ยวข้องลองเปิด `/orders/[id]`, `/provider/orders/[id]` และเรียก `confirmOrder` บนออเดอร์ `AWAITING_PROVIDER` (`cmx1moq6e000zj6cco2kvs6am`) และ `CONFIRMED` → ปฏิเสธทั้งหมด ไม่มีข้อมูลส่วนตัวหลุด และ DB ไม่เปลี่ยน | ทั้ง Buyer B และ Shop B เห็นหน้า **`ไม่พบหน้านี้`** (`privateLeak=false` ไม่มีที่อยู่/หมายเหตุหลุดใน HTML); `confirmOrder` คืน `ok: false` (`กรุณาสมัครเป็นผู้ให้บริการก่อน` / `คุณไม่มีสิทธิ์ทำรายการนี้`); DB ยืนยันออเดอร์ `AWAITING_PROVIDER` ยังคง `scheduledAt=null`, `events=2`, `notifications=3` และออเดอร์ `CONFIRMED` ไม่เปลี่ยนวันนัด | **PASS** | **EV-B-07**, **EV-B-08** · [07-d2-negative-unrelated-buyer-404.png](screenshots/07-d2-negative-unrelated-buyer-404.png), [08-d2-negative-unrelated-provider-404.png](screenshots/08-d2-negative-unrelated-provider-404.png) |

### 3.4 แยกผล Local/Staging vs. Post-Deploy บน GCP

| สภาพแวดล้อม | เวอร์ชัน / Revision | ผลในรอบนี้ | ข้อจำกัดและสิ่งที่ยังต้องตรวจ |
|---|---|---|---|
| **Local / Staging Isolated (`a9d4cbd`)** | `a9d4cbd86a7444264740152adc2df0153ed81b64` | **PASS** (34 unit / 69 integration / 36 HTTP live / 6 browser+DB) | รันใน local isolated SQLite; `test-clock.cjs` preload ติด `Date.parse` ที่ `F07-AC-03` (แจ้งเป็นข้อจำกัดของ preload เก่า ไม่ใช่บั๊กแอป) |
| **GCP Cloud Run (Post-Deploy)** | ล่าสุดที่ deploy อยู่คือ `4a9d1cd` (`saan-00020-pub`, Deploy Run `#4` `46041064586`); **`a9d4cbd` ยังไม่ได้ merge ขึ้น `main` หรือ deploy ขึ้น GCP** | **SKIP / PENDING** | ไม่มีสิทธิ์เข้า GCP และยังรอ release PR `staging → main` + Cloud Run deploy ใน Issue `#57` — หลัง deploy ต้องตรวจ serving revision, `/api/health`, เส้นทางหลัก `D2-S1-01` และ persistence ข้าม restart บน GCP จริง |

---

## 4. รายการค้าง (Open Items / Remaining Decisions)

1. **Formal Sprint 1 Acceptance (`OD-03`) & Immutable Tag:** ยังยืนยันไม่ได้ — ต้องให้ทั้งสองคนรับรองร่วมกันและสร้าง Git tag ถาวร (และขอคำยืนยันจากอาจารย์/TA หากต้องการข้อยกเว้นย้อนหลังเรื่อง PR `#10`/`#11`)
2. **Existing-Code Reuse Eligibility (`OD-02`, Issue `#3`):** ยังยืนยันไม่ได้ — ต้องขอคำยืนยันเป็นลายลักษณ์อักษรจากอาจารย์ผู้สอน / TA
3. **Lab 6 A-06 Disposition & Partner Retest:** PR `#46` (`4860c2e`) อยู่เฉพาะบน `codex/lab6-controlled-exercise` (ไม่ได้เข้า `a9d4cbd`/`main`); แม้ `a9d4cbd` แสดงวันเวลานัดถูกต้องแล้ว แต่ยังไม่มีบันทึก retest อิสระจาก Quevo บน `4860c2e` และยังไม่ได้ตัดสินใจว่าจะนำ `tests/buyer-order-status.test.ts` เข้า `staging`/`main` หรือไม่
4. **Theme 4 Reporting Scope (`group_work_specs_v1.pdf` หน้า 6):** รอข้อสรุปการจัดขอบเขต catalog editing และ order/sales summaries ใน **Issue `#53`**
5. **Main Release & GCP Post-Deploy Verification (`Issue #57`):** รอ release `staging → main`, deploy Cloud Run revision ใหม่, และรัน post-deploy check บน GCP จริง
6. **Lab 7 `test-clock.cjs` Compatibility (Low Priority):** หากจะรัน `check-http.mjs` ทั้ง 36 เคสภายใต้ `docs/labs/lab-07/test-clock.cjs` ในอนาคต ควร forward `Date.parse` ใน `test-clock.cjs`

---

## 5. แยกความรับผิดชอบ (AI vs. Supanut)

- **ส่วนที่ AI รันและสรุปให้:** อ่าน Deliverable 1, ใบงาน Deliverable 2 ส่วน A, PR `#67`, Issues `#18`–`#22`, `#36`–`#42`, PRs `#43`–`#46`; ตรวจ git ancestry ของ `4860c2e`/`cf4f412` เทียบกับ `a9d4cbd`; รันชุดตรวจสอบอัตโนมัติ (34 unit / 69 integration / 36 HTTP live / build) และเบราว์เซอร์ Chrome จริง + DB readback (`D2-S1-01A–F`) บน isolated worktree `a9d4cbd`; จัดทำรายงานนี้และร่างคอมเมนต์ `#47`
- **ส่วนที่ Supanut ต้องตรวจด้วยตัวเองก่อนโพสต์ลง `#47`:**
  - [ ] เปิดตรวจภาพหน้าจอทั้ง 8 ภาพใน `screenshots/` (`01`–`08`) เพื่อยืนยันว่าอ่านชัดเจนและไม่มี OTP, session, credentials หรือข้อมูลจริง
  - [ ] ตรวจตาราง SHA, สถานะ `"ยังยืนยันไม่ได้"` ของ `OD-02`/`OD-03`, ตารางข้อค้นพบ Lab 5–7 และตารางผล `D2-S1-01`
  - [ ] เลือกว่าจะ commit โฟลเดอร์ `docs/coursework/reviews/supanut/deliverable-2-part-a/` ขึ้น repo เพื่อให้ลิงก์หลักฐานเปิดดูได้บน GitHub แล้วค่อยโพสต์คอมเมนต์ใน Issue `#47` ด้วยตนเอง
