# Issue #52 messaging and review evidence

Deliverable 2 Parts B and D. D2-F06-03/04 cover FR-06, BR-04, BR-05 and NFR-01.
Local run on 29 November 2026 ICT. Application SHA c516ff712ae18a5220a8d7b2b3d26e6ab91450eb, HTTP harness SHA 88eb73283a6566accc84d39dcda188c244c23a98. Built Next.js pages and Server Actions, distinct synthetic sessions and isolated SQLite.

| AC | Actual observations |
| --- | --- |
| F06-AC-07 | Buyer, assigned shop and synthetic admin posts saved three messages under their actual session identities. Notifications reached the designated recipients. Fresh buyer and shop pages displayed the messages. The unrelated read omitted each message. Signed-out, foreign, blank and cancelled-order posts were denied without new rows. One historical message remained on the cancelled order. |
| F06-AC-08 | An eligible customer completed a direct installation via mock payment. Early, invalid, signed-out, unrelated, provider and admin review submissions were denied. Two simultaneous eligible attempts returned one success and one denial. Readback showed one five-star review and one provider notice, and another retry preserved both. Buyer and shop pages displayed the comment and an unrelated page omitted it. |

    {"test":"F06-AC-07","orderId":"cmx1dx5v10024iecwphkceh4s","messages":3,"cancelledOrderId":"cmx1dx6nq002wiecwd4dayxky","preservedMessages":1}
    PASS F06-AC-07 persists participant messages and enforces chat boundaries
    {"test":"F06-AC-08","orderId":"cmx1dx6x40038iecwgytx69ft","reviewId":"cmx1dx7iy0044iecwuawrdhxk","rating":5,"outcomes":[true,false],"newNotices":1}
    PASS F06-AC-08 completed order accepts exactly one eligible review
    RESULT 22 passed, 0 failed, 0 skipped

## Execution and remaining evidence

Ran node docs/coursework/check-http.mjs using the existing Webpack production build from staging c516ff7. Ran npm run test:integration and targeted ESLint on the HTTP harness. HTTP passed 22, failed 0, skipped 0. SQLite integration passed 69, failed 0, skipped 0. ESLint passed. The tested application already met the assessed rules.

**Pending** — Record teammate review, integration and candidate rerun. For report excerpts, use the unauthorized post assertions and concurrent review readback from the harness. Add captioned images when recording this workflow on the submitted candidate.
