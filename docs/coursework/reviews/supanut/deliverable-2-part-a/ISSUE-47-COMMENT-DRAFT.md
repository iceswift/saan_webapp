# ร่างคอมเมนต์สั้นสำหรับ GitHub Issue #47 (ให้ Supanut ตรวจและโพสต์เอง)

> ตรวจหลักฐานและภาพทั้ง 8 ภาพใน `docs/coursework/reviews/supanut/deliverable-2-part-a/` ด้วยตนเองก่อนโพสต์ครับ

---

อัปเดตหลักฐาน Part A สำหรับ Deliverable 2 บน integrated staging SHA **`a9d4cbd86a7444264740152adc2df0153ed81b64`** (อ้างอิงร่างรายงาน PR `#67` ที่ `7436703`) ครับ

**1. Sprint 1 Baseline & Governance Status**
- แยก SHA ชัดเจน: `8984429` (ซอร์สที่ Deliverable 1 ตรวจ) · `9377577` (Sprint 1 release ที่เสนอ) · `4c55d7c` (เวอร์ชันรัน browser ซ้ำ) · `f1aa542` (Lab 5 release / Lab 6 declared UAT baseline) · `4a9d1cd` (Lab 7 release บน `main` / Cloud Run `saan-00020-pub`) · `a9d4cbd` (integrated `staging` ล่าสุดสำหรับ Sprint 2 + F-07).
- **SHA ที่ทีมรับรอง Sprint 1 อย่างเป็นทางการ (`OD-03`)** และ **การอนุญาตใช้โค้ดเดิม (`OD-02`)**: ลงสถานะ **ยังยืนยันไม่ได้** (ยังไม่มี Git tag ถาวรและยังรอการรับรองร่วมกันของนิสิตทั้งสองคน / คำยืนยันเป็นลายลักษณ์อักษรจากอาจารย์-TA ตามลำดับ).
- ขอบเขต Theme 4 (`group_work_specs_v1.pdf` หน้า 6: catalog editing & order/sales summaries) ส่งต่อไปสรุปใน `#53` ตามร่าง PR `#67` โดยคง `Sprint 2 = F-05–F-06` และ `Sprint 3 = F-07–F-09`.

**2. สรุปสถานะ Lab 5–7 บน `a9d4cbd`**
- **Lab 5 (`#18`–`#22`, PR `#23`–`#35`):** merge & deploy บน `main` (`4a9d1cd`) แล้ว; บน `a9d4cbd` ผ่าน `typegen`/`typecheck`/`lint`/`db:postgres:check`/`build`/`check-css`/unit 34/integration 69 และ Staging CI `46239330224` — ยังรอ release ขึ้น `main` และ GCP post-deploy verification ใน `#57`.
- **Lab 6 A-06 (PR `#46`):** ตรวจ git history ยืนยันว่า `cf4f412` (defect จำลอง) และ `4860c2e` (PR `#46` fix) อยู่เฉพาะบนสาขาฝึก `codex/lab6-controlled-exercise` **ไม่ได้ merge เข้า `a9d4cbd` หรือ `main`**; โค้ดบน `a9d4cbd` แสดงวันเวลานัดฝั่งลูกค้าถูกต้องอยู่แล้ว (`D2-S1-01D` PASS: `"ร้านนัดเข้างาน พุธ 2 ธ.ค. 09:00 น."`), แต่ยังไม่มีบันทึก Quevo retest บน `4860c2e` และยังไม่ได้นำ `tests/buyer-order-status.test.ts` เข้า `staging`/`main`.
- **Lab 7 booking lead time (`#39`–`#42`, PR `#43`–`#45`):** อยู่ใน `a9d4cbd` แล้ว; ผ่านทั้ง `check-http` live clock **36/36** (`L7-T02/T03/T05`) และเบราว์เซอร์จริง `D2-S1-01A/E` (รวม stale checkout rejection 0 writes). *(หมายเหตุ: เมื่อลองรันด้วย preload เก่า `test-clock.cjs` สะดุดที่ `F07-AC-03` จาก `TypeError: Date.parse is not a function` ซึ่งเป็นข้อจำกัดของตัว preload ไม่ใช่บั๊กแอป)*

**3. ผล `D2-S1-01` (Isolated Local บน `a9d4cbd`, `2026-11-29 16:16–16:20 ICT`, ข้อมูลสังเคราะห์ + mock payment)**
- Automated: `test:unit` **34/0/0**, `test:integration` **69/0/0**, `check-http` (live clock) **36/0/0**, build & `check-css` **PASS**.
- Browser + Server Action + DB readback (`D2-S1-01A–F`): **6/6 PASS** — ออเดอร์ `SN-773715` (฿12,000 + บริการเสริมร้านเดียวกัน ฿2,500 = ฿14,500, มัดจำ 30% = ฿4,350, `bookingLeadDays=3`, วัน `2026-12-02`) → จ่ายมัดจำจำลอง 1 รายการ (`gateway=mock`, `PAID`) → ร้านยืนยัน `2026-12-02 09:00 ICT` → ลูกค้ารีโหลดเห็นยอด/สถานะ/วันนัดตรง DB → เคสลบวันผิดกฎ/stale checkout/วันบล็อก/วันปฏิทินผิดปฏิเสธด้วย 0 writes และบัญชีลูกค้า/ร้านที่ไม่เกี่ยวข้องถูกปฏิเสธโดยไม่มีข้อมูลส่วนตัวหลุดและ DB ไม่เปลี่ยน.
- **GCP Post-Deploy Verification:** **SKIP/PENDING** — `a9d4cbd` ยังไม่ได้ release ขึ้น `main` / deploy ขึ้น Cloud Run (รอทำต่อใน `#57`).

**หลักฐานประกอบ:**
- รายงาน Part A ฉบับเต็ม: `docs/coursework/reviews/supanut/deliverable-2-part-a/PART-A-HANDOFF.md`
- Logs & DB readback JSON: `docs/coursework/reviews/supanut/deliverable-2-part-a/logs/` (`quality-and-tests-a9d4cbd.log`, `http-live-a9d4cbd.json`, `http-pinned-clock-a9d4cbd.json`, `d2-s1-01-browser-readback-a9d4cbd.json`)
- ภาพเบราว์เซอร์ 8 ภาพ (`01`–`08`): `docs/coursework/reviews/supanut/deliverable-2-part-a/screenshots/`

*(หมายเหตุความรับผิดชอบ: AI ช่วยรันชุดทดสอบอัตโนมัติ/เบราว์เซอร์บนเครื่อง local และรวบรวมตาราง ส่วนผมตรวจความถูกต้องของผลลัพธ์ ภาพหลักฐาน และการไม่เปิดเผยข้อมูลอ่อนไหวด้วยตนเองก่อนโพสต์ครับ)*
