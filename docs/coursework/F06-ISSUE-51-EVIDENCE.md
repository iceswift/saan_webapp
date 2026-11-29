# Issue #51 cancellation evidence

Deliverable 2 Parts B, D and E. D2-F06-02 covers FR-06, BR-04, BR-05 and NFR-01.
Local verification on 29 November 2026 ICT using application SHA c516ff712ae18a5220a8d7b2b3d26e6ab91450eb, harness SHA 84c5f757733625c37e3053cd1af49d0a5b82b039, Node 22.17.0, synthetic sessions and disposable SQLite.

| AC | Actual result |
| --- | --- |
| F06-AC-04 | An unpaid order was CANCELLED, with one customer event and no payment, journal row or shop notice. The customer page showed cancellation. A retry preserved the outcome and a later deposit was denied. |
| F06-AC-05 | A paid mock deposit of THB 330 remained PAID, with its original succeeded operation for 33,000 satang. Concurrent cancellation and a later retry produced one customer event and one shop notice. The page indicated an outstanding refund. Zero refund operations were created in the mock run. |
| F06-AC-06 | Signed-out, unrelated customer and provider sessions were denied. The unrelated read omitted the order address. A confirmed order remained unchanged after its owner tried cancelling. In the concurrent run, cancellation won and confirmation was denied with one new event and unchanged payment records. |

    PASS F06-AC-04 cancels an unpaid order without starting a payment
    {"test":"F06-AC-05","orderId":"cmx1b6dls001qief8n3nn7cay","code":"SN-712922","state":"CANCELLED","paymentStatus":"PAID","amountBaht":330,"refundOperations":0}
    PASS F06-AC-05 paid cancellation preserves the mock deposit and journal
    {"test":"F06-AC-06","raceOrderId":"cmx1b6eki002qief814bo8uec","acceptedCancellation":true,"acceptedConfirmation":false,"state":"CANCELLED"}
    PASS F06-AC-06 rejects unauthorized or late cancellation and serializes confirmation
    RESULT 23 passed, 0 failed, 0 skipped

## Reproduction

    node node_modules/next/dist/bin/next build --webpack
    node docs/coursework/check-http.mjs
    npm run test:integration
    node node_modules/eslint/bin/eslint.js docs/coursework/check-http.mjs

Production build and targeted ESLint passed. HTTP 23 passed, 0 failed, 0 skipped. SQLite integration 69 passed, 0 failed, 0 skipped. The existing payment integration suite also checks in-flight, pending and uncertain payment boundaries. The tested production flow already met the mock cancellation contract.

**Pending** — Teammate review, integration and repeat on the submitted candidate. Record assessed SHA and actual screenshot or event readback references in the main PDF. This evidence describes mock cancellation and outstanding amounts.
