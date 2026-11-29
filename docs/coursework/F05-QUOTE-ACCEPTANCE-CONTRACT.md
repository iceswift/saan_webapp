# F-05 quote acceptance contract and test specification

Issue #49 completes the quote-to-order part of FR-05. BR-01 governs the server price snapshot, BR-04 governs competing transitions, and BR-05 and NFR-01 govern ownership. The request and comparison contract is in F05-REQUEST-QUOTE-CONTRACT.md.

## Workflow and interfaces

The signed-in request owner selects a sent quote from a verified shop while the request is open. The existing detail page submits the quote ID through acceptQuote and opens the returned order. The server uses the current saved quote amount in whole baht for the order and its single item. The deposit is Math.round(total × DEPOSIT_RATE). The order starts AWAITING_DEPOSIT.

Acceptance changes the request and selected quote to ACCEPTED, declines competing quotes, creates one linked order, item and initial customer event, and creates one notice for the selected shop if it permits quote notifications. These effects commit together. A repeat or losing concurrent submission receives a structured Thai error. Acceptance, closure and quote writes serialize on the same request. A quote edit that commits first contributes the saved price. A quote edit that loses cannot change the selected terms or restore a declined offer. The existing request uniqueness on Order and request/provider uniqueness on Quote remain in place.

No schema or UI change is needed. The server returns the existing ActionResult shape. Unauthorized sessions receive the existing permission response.

## Acceptance criteria and software test specification

D2-F05-02 uses the built Next.js server, synthetic sessions and isolated SQLite. Run node docs/coursework/check-http.mjs after the production build.

| AC | Case and expected result |
| --- | --- |
| F05-AC-05 | Accept an eligible quote priced at 2,593 baht. Order readback shows an authoritative total of 2,593 and a rounded deposit of 778. Verify the request, both quote states, order item, initial event, selected-shop notice and owner order page. |
| F05-AC-06 | Try a signed-out or unrelated user, a closed request, a non-sent quote, a shop whose verification was revoked, and a repeated acceptance. Each returns a structured denial without extra order, quote, event or notice changes. |
| F05-AC-07 | Send independent requests concurrently to accept two competing quotes. Exactly one succeeds. Reload request and order and assert that the winner's price, quote, order and notice agree. |
| F05-AC-08 | Race acceptance against closure and against an edit of the selected quote. Verify that closure and acceptance cannot both succeed and that the accepted order reflects the quote terms committed before acceptance. |

Definition of Done requires actual test results and tested SHA, a substantive teammate review, integration and verification on the submitted candidate. Preserve the contract and executed test history. Record manual browser, PostgreSQL-specific concurrency, and candidate evidence as pending until collected.
