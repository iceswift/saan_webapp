# System diagrams and selected execution

## System-level design views

The delivered interface uses App Router pages and authenticated Server Actions. Public routes query explicit projections. Mutations derive the actor from the session and enforce role and ownership at the server boundary.

```text
Customer / provider / admin web sessions
                 |
                 v
      Next.js pages + Server Actions
         |                       |
         v                       v
 Public projections       Session and permission checks
                                 |
                                 v
                            Domain services
                    +------------+--------------+
                    |                           |
                 Prisma               Mock payment adapter
                    |                   and money journal
           PostgreSQL on GCP
           SQLite for local tests

GitHub Actions --> CI / image digest --> Cloud Run candidate
                         migrations --> smoke --> promotion
```

```text
Buyer 1 --- * ServiceRequest 1 --- * Quote * --- 1 Provider
                   |                            |
                   +--- 0..1 Order * -----------+
                               |
             +-----------------+---------------+----------------+
             |                 |               |                |
           * Item            * Event        * Payment       * MoneyOperation
             :
             : product ID + saved unit price
             :
           Product * --- 1 Provider

Buyer 1 --- * Shrine       Buyer 1 --- * Vow
Buyer 1 --- * Address      Provider public address and approximate pin
```

The order snapshot preserves the accepted price when the product catalog is edited. Booking, fulfillment and payment transitions write their associated rows in guarded server operations. Private shrine, vow and customer address fields stay out of the public shop projection.

## Program demonstrations and screen dumps

All selected runs used synthetic accounts and isolated local application data. The release-candidate repetitions and deployed readbacks are tracked separately in Part E.

| Feature/AC | Role, initial state and procedure | Expected and observed on integrated staging source a9d4cbd |
| --- | --- | --- |
| F05-AC-05 · quote conversion | A buyer with two saved shop quotes opens the request, accepts one quote and retrieves the resulting order. | Expect the stored winning price, a 30 percent rounded mock deposit and a persisted order. PASS. SN-823644 recorded THB 2,593, THB 778 deposit and AWAITING_DEPOSIT. Buyer readback matched. |
| F06-AC-02 · delivery and settlement | Separate shop and buyer sessions operate a quote-derived repair order after the deposit. The shop marks delivery. The buyer checks the status, accepts and reopens the completed order. | Expect completion and one balance payment under concurrent submission. PASS. SN-276065 reached COMPLETED with one THB 778 deposit and one THB 1,815 balance. |
| F07-AC-01 · personal vow pin | An owner opens a synthetic vow without a pin, saves a location, reloads, tests invalid and unrelated-account attempts, and clears the pin. | Expect persistence, denial without writes, then both coordinates NULL. PASS. The row held 13.756123 and 100.501235 after reload. Invalid and unrelated attempts preserved the row. Clear stored NULL/NULL. |

The embedded #49, #50 and #54 execution records show the rendered-flow checks and underlying database observations, with the exact earlier run versions and outcomes. The embedded Part A handoff contains the original installation continuity example and the buyer screenshot after reload. F-08 includes a dated browser measurement and narrow-screen example.

## Selected source excerpts

Domain rule, F05-AC-05/F05-AC-07. A saved quote fixture is converted to an order before the harness reads pricing, deposit and items from the isolated database. The excerpt is from `docs/coursework/check-http.mjs`.

```javascript
assert.equal(saved.order.total, winner.price);
assert.equal(saved.order.deposit, Math.round(winner.price * 0.3));
assert.deepEqual(saved.order.items.map(({ price }) => price), [winner.price]);
```

Access restriction, F05-AC-06. The fixture request has two submitted quotes. The harness exercises the same action with a signed-out session, an unrelated customer and a shop session. It then confirms protected rows were preserved under the tested denials.

```javascript
for (const cookie of ['', outsiderCookie, providerCookie]) {
  assert.equal((await accept(quote.id, id, cookie)).result.ok, false);
}
```

Both checks passed in the recorded 24/24 green run on application SHA `8e5b5d63db542c5468ceeadab9b6826d4a818129` and in the 36/36 integrated run on staging `a9d4cbd86a7444264740152adc2df0153ed81b64`. The #49 record preserves the test-first commit, HTTP 500 in the competing-acceptance red run, and the subsequent structured outcomes. Keep the separate pinned-clock failure and local-vs-deployed distinction in Part A and Part E.

## Acceptance execution index

Part D identifies the governing requirements. Each F-05–F-07 row below represents implemented behavior and one executed and passing case in the built HTTP harness, `docs/coursework/check-http.mjs`, on `a9d4cbd`. The feature contracts give each case's planned inputs and expected result. Earlier fail-first runs remain in the individual evidence records. These results apply to the tested version and synthetic environment.

| Planned and actual case | Verified observation |
| --- | --- |
| F05-AC-01 | Owner repair request persisted; malformed and signed-out submissions denied. |
| F05-AC-02 | Two shops' saved quotes compared; an edit retained the quote ID. |
| F05-AC-03 | Forbidden reads omitted private fields; forbidden writes preserved rows. |
| F05-AC-04 | Closing a request removed it from the queue and blocked further quotes. |
| F05-AC-05 | Accepted price, deposit, order snapshot, quote states and notifications agreed. |
| F05-AC-06 | Foreign, stale and repeat attempts preserved protected data. |
| F05-AC-07 | One of two concurrent acceptances succeeded; reloaded order matched the winner. |
| F05-AC-08 | Closure and price edits serialized with quote acceptance. |
| F06-AC-01 | Quote-derived repair entered fulfillment; premature and foreign changes were denied. |
| F06-AC-02 | Delivery completed with one balance payment and stable state on retry. |
| F06-AC-03 | Direct installation completed and retained one owner-linked shrine. |
| F06-AC-04 | Unpaid order cancellation left no payment, journal or shop notice. |
| F06-AC-05 | Paid mock deposit retained its journal and showed the outstanding refund. |
| F06-AC-06 | Unauthorized and late cancellation were denied; one concurrent transition won. |
| F06-AC-07 | Participant and admin messages persisted. Cancelled-order history stayed readable and new writes were denied. |
| F06-AC-08 | The eligible buyer could submit one review, with one shop notice. |
| F07-AC-01 | Private vow pin saved, rejected invalid and unrelated changes, and cleared. |
| F07-AC-02 | Owner changed a vow's reminder and status and deleted the record. |
| F07-AC-03 | Shrine and linked care-history lifecycle respected ownership. |
| F07-AC-04 | Invalid calendar dates were denied without writes. |

| Planned case | Actual test or measurement and version |
| --- | --- |
| F08-AC-01 | Shop-directory integration and browser projection check on `a9d4cbd` passed. Only verified shops were listed. The approximate pin was rounded; the eight tested forbidden strings were absent. |
| F08-AC-02 | Provider-profile integration and browser/database round-trip on `a9d4cbd` passed. Owner writes, omission, clearing, invalid coordinates and unrelated-session denials matched the contract. |
| F08-AC-03 | Browser measurements on `a9d4cbd` covered eight route/theme/text combinations without overflow. The keyboard retest passed filtering, visible focus, return from the sheet and unpinned shop selection across four settings. [Keyboard evidence](F08-KEYBOARD-EVIDENCE.md) |
| F09-AC-01 | HTTP admin-application check on `45163ee` passed. Approved shop status and notice persisted; unauthorized attempts left state unchanged. |
| F09-AC-02 | HTTP finance and operations check on `45163ee` passed. Queue, journal and authorized responses matched the synthetic financial state. |
| F09-AC-03 | Isolated PostgreSQL restore on the `45163ee` application image passed. Occupied targets were refused. Bundle, selected records and restored upload matched. |

## Reproduction summary

Use the versions recorded with each run. Install Node and npm, then run `npm ci`. Keep browser and service testing on synthetic data. The SQLite flow uses a disposable `DATABASE_URL=file:...` and `PAYMENT_PROVIDER=mock`. Prepare a fixture via the local seed or the system test harness. Deployment secrets belong in the approved GitHub Actions environment.

```text
npm ci
npm run db:push
npm run db:seed
npm run build -- --webpack
npm run test:unit
npm run test:integration
node docs/coursework/check-http.mjs
```

The isolated recovery drill in the #56 evidence uses the project Dockerfile, Compose and PostgreSQL 16. The Lab 5 Cloud Run workflow publishes an immutable image tagged with the full main SHA, deploys by digest, applies database migrations, smokes the candidate revision and promotes traffic. The deployment job summary records the candidate revision and app URL. Independently check that the served revision matches the reviewed commit, then rerun a critical synthetic journey and reload its saved result. Keep the accepted Sprint 2 boundary, the integrated staging rehearsal and the submitted main revision identifiable.
