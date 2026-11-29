# Issue #50 verification for Deliverable 2

Use this record with the F-06 contract in report Parts B, D and E.

Local run on 29 November 2026 ICT. Application staging SHA c516ff712ae18a5220a8d7b2b3d26e6ab91450eb and test harness SHA 41c1dfbdcf02e0f4cbb9e885821ad10bb5d36e0d. Used Node 22.17.0, built Next.js pages and actions, separate synthetic sessions, disposable SQLite data and the mock payment adapter.

## Part B — Acceptance and demonstration

| AC | Actual observation |
| --- | --- |
| F06-AC-01 | A repair request and saved quote produced an order. The buyer paid the deposit and the assigned shop confirmed. Premature delivery and settlement and foreign delivery were denied with order and attached state unchanged. |
| F06-AC-02 | The shop delivered and the buyer read DONE on reload. Foreign settlement returned a structured denial. Two simultaneous owner settlements returned success and wrote one balance payment, one succeeded balance journal, one receipt event and one provider notice. A later retry left the same rows. Owner readback showed completion and the unrelated response omitted the address. |
| F06-AC-03 | A direct installation proceeded from confirmed appointment to completed with one linked shrine owned by the buyer. The receipt retry preserved payment, journal, event, notices and shrine count. |

For the selected demonstration, start with a synthetic quote-derived repair. Use separate buyer and shop sessions to pay the deposit, confirm the appointment, deliver and accept. Re-open the buyer order and compare it with the following recorded totals. Show the unrelated actor denial before settlement and attach the structured result and before/after persistence assertions.

    PASS F06-AC-01 quote-derived repair rejects premature and foreign transitions
    {"test":"F06-AC-02","orderId":"cmx1aoyec002qiez8dimd0yhi","code":"SN-965343","status":"COMPLETED","payments":[{"kind":"BALANCE","amount":1815},{"kind":"DEPOSIT","amount":778}],"balanceOutcomes":[true,true]}
    PASS F06-AC-02 delivers and settles one mock balance on the quote-derived repair
    PASS F06-AC-03 direct installation still completes with one owned shrine
    RESULT 23 passed, 0 failed, 0 skipped

## Part D — Traceability

| Requirements | Feature / sprint | Test / result |
| --- | --- | --- |
| FR-06, BR-04, BR-05, NFR-01 | F-06 / Sprint 2 | D2-F06-01, F06-AC-01–03. All three passed in docs/coursework/check-http.mjs on the versions above. |

## Part E — Regression and remaining evidence

Executed the production Webpack build, node docs/coursework/check-http.mjs, npm run test:integration, and ESLint for the changed harness. Build and lint passed. SQLite integration passed 69, failed 0, skipped 0. HTTP passed 23, failed 0, skipped 0. The production flow passed as implemented on staging, so no change to application behavior or red/green implementation episode was required for this item.

**Pending** — Peer review and staging integration, run the combined #49/#50 workflow on the submitted candidate, and collect captioned browser images and deployed readback tied to its SHA. Cancellation, messaging and review have their own evidence in #51–#52.
