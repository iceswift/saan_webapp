# Issue #49 local verification

D2-F05-02 covers F05-AC-05–08 on 29 November 2026 ICT. Uses Node 22.17.0, a built application, independent HTTP submissions with synthetic sessions, and isolated SQLite.

## History and outcomes

| Stage | Version and result |
| --- | --- |
| Contract | d7b8104 recorded the acceptance rules before implementation. |
| Red | Harness 3be922a7025d68b5bf986f7f406c67278ed051a1 on the unchanged #48 application build. Application source is identical between bba0ced (the existing build) and c516ff7 (staging). F05-AC-05 and 06 passed. F05-AC-07 received HTTP 500 from acceptQuote. Later cases did not run. |
| Green | Application 8e5b5d63db542c5468ceeadab9b6826d4a818129. All four acceptance tests and 20 existing HTTP cases passed. |

    FAIL Action acceptQuote must return a structured result (HTTP 500)
    PrismaClientKnownRequestError at prisma.order.create()

## Executed commands

    node node_modules/next/dist/bin/next build --webpack
    node docs/coursework/check-http.mjs
    npm run test:integration
    node node_modules/eslint/bin/eslint.js src/server/actions/customer.ts src/server/actions/provider.ts docs/coursework/check-http.mjs

Production build and targeted lint passed. Integration suite passed 69, failed 0, skipped 0. Local HTTP output follows.

    {"test":"F05-AC-05","requestId":"cmx193qvl002wieqctbdngl5w","quoteId":"cmx193qz0002yieqc3x7j6diy","orderId":"cmx193r5c0038ieqcbqe34vb5","code":"SN-315361","total":2593,"deposit":778,"status":"AWAITING_DEPOSIT"}
    PASS F05-AC-05 accepts the saved quote and reopens the priced order
    PASS F05-AC-06 denies foreign, stale and repeated acceptances without writes
    {"test":"F05-AC-07","requestId":"cmx193rsh003sieqc7y3kv7go","outcomes":[false,true],"orderId":"cmx193s170044ieqcfsbypum6","total":3491}
    PASS F05-AC-07 competing acceptances produce one structured winner
    {"test":"F05-AC-08","closureWon":true,"editCommitted":false,"acceptedTotal":2593}
    PASS F05-AC-08 acceptance serializes with request closure and quote editing
    RESULT 24 passed, 0 failed, 0 skipped

## Coverage and submission status

| AC | Actual observations |
| --- | --- |
| F05-AC-05 | A buyer converted a saved THB 2,593 quote to one order with THB 778 deposit. Readback matched the item, status, selected quote, declined competing quote, initial event and one selected-shop notice. |
| F05-AC-06 | Signed-out and unrelated accounts, an unverified shop quote, declined and closed cases, and repeated acceptance were denied. Stored order, quote and notification assertions passed. |
| F05-AC-07 | Simultaneous offers returned one success and one structured denial. Stored order and quote amounts reflected the winning offer. |
| F05-AC-08 | In this run closure won one race and acceptance beat the edit in the other. The request and order state agreed with the results returned to the actors. |

The domain and ownership checks below are excerpts from the passing HTTP harness. The domain check uses the database readback for the request and its linked order. The ownership check uses separate real synthetic sessions.

    assert.equal(saved.order.total, winner.price);
    assert.equal(saved.order.deposit, Math.round(winner.price * 0.3));
    assert.deepEqual(saved.order.items.map(({ price }) => price), [winner.price]);

    for (const cookie of ['', outsiderCookie, providerCookie]) {
      assert.equal((await accept(quote.id, id, cookie)).result.ok, false);
    }

Pending evidence includes the actual teammate review, merged staging run, PostgreSQL concurrency verification, and browser screenshots and deployed readback on the assessed candidate. The local HTTP run exercised rendered pages and Server Actions.
