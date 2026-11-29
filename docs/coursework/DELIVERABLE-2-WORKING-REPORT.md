# Saan — Deliverable 2 working report

Team Shrine seller · EN-021_P4 · Theme 4

Suwiwat Sinsomboon and Supanut Sopha

[Repository](https://github.com/iceswift/saan_webapp)

**Pending for submission** — Obtain team acceptance of the Sprint 1 and Sprint 2 boundaries. Record the submitted main SHA/tag, application URL, serving revision and post-deployment results. The review PDF generator resolves contents page numbers at export.

## A — Sprint 1 continuity and changes

Deliverable 1 identifies 8984429 as the inspected baseline, 9377577 as the proposed Sprint 1 release and 4c55d7c as a browser rerun. Supanut submitted the Part A handoff through PR #68, which merged into staging at 45163ee. It records AI-assisted browser, server-action and database execution in an isolated local build of staging source a9d4cbd on 29 November 2026 at 16:16–16:20 ICT. The team-accepted Sprint 1 reference and eligibility to reuse existing code remain unconfirmed. [Part A handoff](reviews/supanut/deliverable-2-part-a/PART-A-HANDOFF.md) · [PR #68](https://github.com/iceswift/saan_webapp/pull/68)

| Finding | Existing reference and result | Submission evidence pending |
| --- | --- | --- |
| Lab 5 deployment | Issues #18–#22 and change register L5-01–03 in the handoff. Staging CI 46239330224 passed. The latest recorded successful Cloud Run release is 4a9d1cd. | Candidate CI, full main SHA and verified serving revision. |
| Lab 6 appointment status | A-06 and PR #46, merged at 4860c2e on the controlled exercise branch. D2-S1-01D showed the correct appointment on a9d4cbd. | Record the independent UAT retest or its absence. Keep the controlled-exercise fix and the staging observation traceable to their own SHAs. |
| Lab 7 booking lead time | PRs #43–#45. L7-T02/T03/T05 and D2-S1-01E passed on a9d4cbd. Five direct invalid-date submissions were denied and order/item/event counts remained 1/2/3. | Verify lead-time behavior and persistence on the submitted release. |
| Course scope | Deliverable 1 and Group Work Specification v1, p. 6 | Theme 4 names catalog management, ordering, fulfillment, simulated payments and order/sales summaries. Record the agreed reporting scope and sprint allocation in #53. |

### D2-S1-01 continuity evidence

| Case | Result on a9d4cbd | Evidence |
| --- | --- | --- |
| A–B. Customer order and mock deposit | PASS. Synthetic order SN-773715 stored two items totaling THB 14,500. Exactly one THB 4,350 mock deposit was PAID after a repeat action. | [Checkout](reviews/supanut/deliverable-2-part-a/screenshots/01-d2-checkout-form-lead3.png) · [Deposit readback](reviews/supanut/deliverable-2-part-a/screenshots/03-d2-order-deposit-paid.png) |
| C–D. Owning shop confirmation and customer reload | PASS. CONFIRMED with a persisted appointment on 2 December 2026 at 09:00 ICT. The customer reload showed the same date, time and amounts. | [Shop confirmation](reviews/supanut/deliverable-2-part-a/screenshots/04-d2-provider-confirmed.png) · [Customer reload](reviews/supanut/deliverable-2-part-a/screenshots/05-d2-buyer-reloaded-confirmed.png) |
| E. Stale or invalid dates | PASS. The old checkout was rejected after the shop changed its lead time. Five invalid probes returned structured denials and the database counts were preserved. | [Boundary screenshot](reviews/supanut/deliverable-2-part-a/screenshots/06-d2-negative-stale-leadtime-rejection.png) |
| F. Unrelated buyer and shop | PASS. The rendered responses returned HTTP 200 with the application's not-found view and no private address or note. Confirm actions returned a denial. Appointment, events and notices stayed unchanged. | [Buyer response](reviews/supanut/deliverable-2-part-a/screenshots/07-d2-negative-unrelated-buyer-404.png) · [Shop response](reviews/supanut/deliverable-2-part-a/screenshots/08-d2-negative-unrelated-provider-404.png) |

All six reported cases passed. The live-clock HTTP run passed 36/36. The separate pinned-clock run stopped after 17 passes and one failed assertion at the shrine/care readback, with server diagnostics that included `Date.parse is not a function`. Report it as a failed run with a harness limitation. GCP acceptance is pending in #57. [Browser and database readback](reviews/supanut/deliverable-2-part-a/logs/d2-s1-01-browser-readback-a9d4cbd.json) · [Live-clock HTTP results](reviews/supanut/deliverable-2-part-a/logs/http-live-a9d4cbd.json) · [Pinned-clock HTTP results](reviews/supanut/deliverable-2-part-a/logs/http-pinned-clock-a9d4cbd.json)

## B — Sprint 2 contracts and completion

| Feature | Contract and local evidence | Assessment evidence pending |
| --- | --- | --- |
| F-05 request and quote comparison | D2-F05-01, F05-AC-01–04. [Contract](F05-REQUEST-QUOTE-CONTRACT.md) and [execution](F05-ISSUE-48-EVIDENCE.md). PR #60 approved by ikmie and merged into staging at c516ff7 at 01:15 ICT on 29 November. | Re-run on the submitted candidate. |
| F-05 quote acceptance | D2-F05-02, F05-AC-05–08. [Contract](F05-QUOTE-ACCEPTANCE-CONTRACT.md) and [execution](F05-ISSUE-49-EVIDENCE.md). PR #62 merged into staging at cb3c82d. | Submitted candidate verification. |
| F-06 delivery and mock settlement | D2-F06-01, F06-AC-01–03. [Contract](F06-FULFILLMENT-CONTRACT.md) and [execution](F06-ISSUE-50-EVIDENCE.md). PR #63 merged into staging at 482de63. | Submitted candidate verification. |
| F-06 cancellation | D2-F06-02, F06-AC-04–06. [Contract](F06-CANCELLATION-CONTRACT.md) and [execution](F06-ISSUE-51-EVIDENCE.md). PR #65 merged into staging at d94458c. | Submitted candidate verification. |
| F-06 messaging and review | D2-F06-03/04, F06-AC-07–08. [Contract](F06-MESSAGING-REVIEW-CONTRACT.md) and [execution](F06-ISSUE-52-EVIDENCE.md). PR #66 merged into staging at 24aad41. | Submitted candidate verification. |

Selected demo 1 uses a Bangkok repair request and competing quotes. The buyer chooses a saved quote and compares the order amount and state to persisted records. The #49 record includes the unrelated actor denial, red/green execution and two test excerpts. Demo 2 uses the F-06 delivery, settlement and order readback in the #50 record. The review PDF includes captioned browser readbacks on the locally built application source matching the main checkpoint. [Browser results](D2-MAIN-LOCAL-BROWSER-EVIDENCE.md)

### Selected process chains

| Issue / PR | Author and teammate review | Staging integration |
| --- | --- | --- |
| #49 / [PR #62](https://github.com/iceswift/saan_webapp/pull/62) | iceswift. ikmie approved at 13:16 ICT on 29 Nov on 3e2493b after inspecting the shared request write boundary and red/green evidence. | cb3c82d at 13:16 ICT on 29 Nov. |
| #50 / [PR #63](https://github.com/iceswift/saan_webapp/pull/63) | iceswift. ikmie approved at 13:17 ICT on 29 Nov, checking balance payment consistency, authorization, and direct-install continuity. | 482de63 at 14:29 ICT on 29 Nov. |

### Theme 4 catalog and reporting coverage

D2-T4-01 verified that a shop can manage its own catalog and that later catalog changes preserve earlier order prices. D2-T4-02A verified shop-level access and state filtering for settlement summaries. The Sprint 3 review branch adds a calendar-month order and sales summary by order creation date in Bangkok time. The sales metric is the order total for work the customer accepted, before fees. D2-T4-02B checks date boundaries, eligibility and isolation between two shops. Team acceptance of this reporting definition is pending. [Audit and execution evidence](THEME-4-ISSUE-53-EVIDENCE.md)

## C — Sprint 3 progress and finish plan

| Scope | Acceptance to document and execute | Owner / target |
| --- | --- | --- |
| F-07 private shrine and vow records (#54) | [Contract](F07-PRIVATE-RECORDS-CONTRACT.md) and [local verification](F07-ISSUE-54-EVIDENCE.md). Passed owner pin save/reload/clear, invalid and unauthorized inputs, lifecycle checks and impossible-date rejection. PR #64 was approved and merged into staging at a9d4cbd. [Local candidate browser](D2-MAIN-LOCAL-BROWSER-EVIDENCE.md) confirmed a fresh vow pin after reload. **Pending** post-deployment evidence. | Suwiwat / checkpoint slice |
| F-08 shop discovery (#55) | Supanut's [checkpoint report](reviews/supanut/f08-shop-discovery/F08-VERIFICATION-REPORT.md) passed local projection, owner update and layout checks. The [keyboard addendum](F08-KEYBOARD-EVIDENCE.md) verifies filters, visible focus and unpinned shop selection at 325 px. **Pending** consolidated review and deployed check. | Supanut / 5 Dec |
| F-09 oversight and operations (#56) | F09-AC-01–03 passed in local isolated HTTP and PostgreSQL recovery runs. **Pending** teammate review and final acceptance. [Execution record](F09-ISSUE-56-EVIDENCE.md) | Suwiwat / 7 Dec |

### F-08 shop discovery contract and planned verification

FR-08, BR-05 and NFR-03. The authenticated shop owner updates the public address and business pin through the provider profile action. The address is optional and limited to 500 characters. Omission preserves it and an empty string clears it. A pin requires a complete Thai-bounds pair. The public directory shows verified shops, exposes business fields only and displays coordinates rounded to three decimals. The existing shop directory, detail, search and filters render the projection. Shops without a pin stay discoverable through the list.

| AC / test | Fixture, action and expected outcome |
| --- | --- |
| F08-AC-01 / D2-F08-01 | Put verified and pending stores, a verified store without coordinates, and private customer/vow coordinates in an isolated fixture. Query the directory and view public shop details. Verified shops appear; public pins are rounded; pending shops and private fields are absent. Run `tests/shop-directory.integration.test.ts` and the equivalent selected rendered-page check. |
| F08-AC-02 / D2-F08-02 | Change a synthetic public address and pin as the shop owner, reload both views, then attempt a write from an unrelated account. Verified writes persist. Invalid coordinates and non-owner mutations preserve the saved projection. |
| F08-AC-03 / D2-F08-03 | At 325 CSS px in normal and large text, verify no horizontal overflow with both themes, keyboard access to directory filters and selection, visible focus and 44 CSS px touch targets for primary controls. Test list fallback using a fixture without pins. Retain actual measurements and captioned images. |

### F-09 oversight contract and planned verification

FR-09, BR-04, BR-05, NFR-01 and NFR-05. The admin dashboard reviews provider applications with `setProviderStatus`. Finance and operations views require the administrator role and read persisted order, payment and money-operation state plus worker and backup health. An outstanding operation remains distinct from a completed return. Restore runs against an isolated empty PostgreSQL target and an empty upload destination, with checksum verification before any traffic changes.

| AC / test | Fixture, action and expected outcome |
| --- | --- |
| F09-AC-01 / D2-F09-01 | Use separate synthetic admin and ordinary-role sessions. Approve or reject a pending provider and read the stored status. Ordinary sessions cannot access the admin data or mutate provider status. The affected shop sees the actual state change and notification. |
| F09-AC-02 / D2-F09-02 | Seed succeeded, outstanding and aged pending money operations. Open the operations and finance views as admin. Verify queue selection, amounts/status against the journal, and the mock-mode notice using the approved synthetic setup. Ordinary responses omit the seeded finance identifiers. |
| F09-AC-03 / D2-F09-03 | Use a versioned synthetic backup and the isolated restore procedure from the operations guide. The occupied-target case refuses restore. The empty-target case verifies bundle checksums, selected table counts, upload SHA-256 values and readback after starting the matching version. Retain commands, versions, exact results and limitations. |

#59 tracks remaining defects, independent UAT retests, final video and release by 13 December. The [retest and video plan](SPRINT-3-RETEST-AND-DEMO.md) records the candidate checks, evidence to retain and sequence for recording. **Pending** — Confirm independent tester availability and enter actual execution results, the approved SHA and video link.

### Customer language stretch item

The Sprint 3 review branch adds Thai/English switching to browse, product detail, sign-in, request creation and quote comparison. The app defaults to Thai and keeps shop/customer content as entered. A first-party cookie persists the preference. F61-AC-02 passed for both languages, the guest sign-in return path, quote acceptance at its stored price and unrelated-account denial. Fourteen Chrome checkpoints at 325 CSS px passed. [Scope and browser evidence](F61-CUSTOMER-LANGUAGE-CONTRACT.md) · [Consolidated review results](SPRINT-3-REVIEW-RESULTS.md)

## D — Requirements, design and traceability

### Software requirements

Saan serves customers who browse verified shops, order services, compare quotes and manage private shrine and vow records. Providers quote and operate their jobs. Administrators oversee providers and operations. The assessed environment uses synthetic records and simulated payments. Production payment settlement, payout, SMS and launch readiness remain outside the assessed scope.

| ID | Requirement |
| --- | --- |
| FR-01 | Resolve the signed-in user and invalidate the active session on logout. |
| FR-02 | Show active products from verified providers, with saved product price and shop identity. |
| FR-03 | Persist an installation order and let its owner retrieve saved items and state. |
| FR-04 | Record a test deposit and allow the owning verified provider to confirm an appointment. |
| FR-05 | Let customers persist service requests, compare offers and convert an eligible offer to an order. |
| FR-06 | Let participants track progress and exchange messages. Allow a single eligible buyer review after completion. Verify fulfillment, mock receipt and cancellation under their state rules. |
| FR-07 | Let customers manage private shrine, care and vow records. |
| FR-08 | Let shop owners maintain public business details and let visitors discover approximate shop pins. |
| FR-09 | Let administrators review provider applications and inspect operational and financial queues. |
| BR-01 | Compute order amounts on the server from the selected active same-shop catalog or the accepted saved quote. The deposit is 30 percent, rounded to whole baht. |
| BR-02 | An installation request needs a supported service area and an available preferred Bangkok date that meets the shop's lead time. Lab 7 introduced the shop lead-time check. |
| BR-03 | Only the owning verified provider can confirm an order awaiting the provider. The appointment must be in the future and on an open Bangkok date. |
| BR-04 | Reject or safely reuse repeated and competing order or financial transitions so their final effects are unique. |
| BR-05 | Limit private records to their owners, authorized participants or explicitly authorized administrators. |
| BR-06 | Redeem OTP once. Consumption, expiry and lockout of the newest code must not revive an earlier code. |
| NFR-01 | The selected forbidden-access responses expose zero private fields. |
| NFR-02 | A failed confirmation preserves status, event and notification state. |
| NFR-03 | Check 44 CSS px touch targets and no horizontal overflow at 325 CSS px in selected flows with normal and large text. |
| NFR-04 | A clean synthetic setup reproduces the documented build and verification commands. |
| NFR-05 | Restore into an empty isolated target and compare selected records and upload hashes. |

### System design

The Next.js App Router calls session-backed Server Actions and server queries. Zod validates inputs. Prisma stores customer-owned requests, provider-owned quotes, and linked orders. A request/provider pair identifies one quote. A unique request link identifies one converted order. The request row serializes acceptance, closure and quote writes. The order and item store the accepted quote price. The quote dispositions, order, item, event and optional shop notice commit together. SQLite is used for the local runs below. Deployment uses PostgreSQL.

| Boundary | Data and responsibility |
| --- | --- |
| Identity | User and Session determine the actor. OtpCode tracks attempts, expiry and consumption. Only server code obtains the actor for writes. |
| Catalog and appointments | Provider, Product, ServicePackage and ProviderBlockedDate supply eligibility, pricing and Bangkok calendar rules. Catalog amounts are captured in OrderItem snapshots. |
| Requests and fulfillment | ServiceRequest, Quote, Order, OrderItem, OrderEvent, OrderMessage and Review store the buying journey and business history. Media uses stable upload references. Authorized server projections control read access. |
| Payments and delivery | Payment records visible baht amounts. MoneyOperation records satang amounts and unique operation keys. The mock adapter exercises the flow against synthetic records. Unconfirmed provider outcomes require reconciliation of the existing operation. |
| Personal and public data | Shrine, CareLog and Vow remain owner-scoped. Public shop details use a separate projection of verified providers' business fields. |
| Delivery and storage | GitHub Actions builds and checks the declared SHA. Lab 5 supplies the GCP release and smoke flow. The deploy image is immutable and stores persistent database and upload data outside itself. |

### Requirement-to-verification matrix

| Baseline requirement | Feature and sprint | Verification and status |
| --- | --- | --- |
| FR-01, BR-06 | F-01, S1 | AC-01–03 / TEST-01–03 in Deliverable 1. Candidate pending. |
| FR-02, BR-01 | F-02, S1 | AC-04 and CQ-01/02. Candidate pending. |
| FR-03, BR-01/02/05 | F-03, S1 | AC-05–07, HTTP-04/05/06/10/11/12 and L7-T03. Local #49 execution. Candidate pending. |
| FR-04, BR-03/04/05, NFR-02 | F-04, S1 | AC-08–12, HTTP-07/08 and L7-T05. Local #49 execution. Candidate pending. |
| FR-05, BR-01/04/05, NFR-01 | F-05, S2 | D2-F05-01/02, F05-AC-01–08 in docs/coursework/check-http.mjs. Local #48/#49 records. Candidate pending. |
| FR-06, BR-04/05 | F-06, S2 | D2-F06-01–04, F06-AC-01–08. Local execution records in #50–#52. Candidate pending. |
| FR-07, BR-05 | F-07, S3 | D2-F07-01, F07-AC-01–04. Local execution record in #54. Candidate pending. |
| FR-08, BR-05, NFR-03 | F-08, S3 | D2-F08-01–03 and F08-AC-01–03. Local integration, public projection and layout passed on the `a9d4cbd` app build. The keyboard retest measured visible focus across four theme/text settings. Candidate deployed checks pending. |
| FR-09, BR-04/05, NFR-01/05 | F-09, S3 | D2-F09-01–03 and F09-AC-01–03. Admin access, finance queues and isolated PostgreSQL restore passed on the staging application baseline. Final acceptance pending. [Execution record](F09-ISSUE-56-EVIDENCE.md) |
| NFR-04 | S1 and each release | Reproducible synthetic setup, build and test record. Candidate pending. |

**Pending for PDF layout** — Embed the system/data diagrams, actual per-AC excerpts and approved scope change references in the final PDF.

## E — Integrated release and reproduction

Run npm ci, configure an isolated DATABASE_URL and PAYMENT_PROVIDER=mock, generate the Prisma client, and run repository build and test commands. After building, node docs/coursework/check-http.mjs uses a loopback server with disposable SQLite data.

PR #70 was approved by ikmie and merged at `6683bc9bb4affd7b9c8e9ba0bfe46b33bd0f1bf0`. Docker, PostgreSQL and types/lint/integration jobs passed on that exact main commit. At the recorded check, the release job awaited ikmie’s `lab5-gcp` environment approval. The served revision, immutable submission tag and post-deployment readback remain pending. The earlier Lab 7 deployment is historical release evidence. [Deliverable 2 release run](https://github.com/iceswift/saan_webapp/actions/runs/46249941319) · [Lab 7 deployment run](https://github.com/iceswift/saan_webapp/actions/runs/46041064586)

### Staging verification, 29 November 2026 ICT

| Integration point | Verified results |
| --- | --- |
| Sprint 2 before the Sprint 3 slice. PR #66 merge, `24aad41cc9c38af997fa17830df9f89f38a79d36`. | Production build succeeded. Built HTTP harness passed 32, failed 0 and skipped 0. |
| Sprint 2 plus F-07. PR #64 merge, `a9d4cbd86a7444264740152adc2df0153ed81b64`. | Production build succeeded. HTTP 36/36, unit and security 34/34, SQLite integration 69/69. Zero failed or skipped in all three suites. The exact SHA passed the types/lint/integration, Docker and PostgreSQL checks. [Staging CI 46239330224](https://github.com/iceswift/saan_webapp/actions/runs/46239330224) |

On both staging SHAs the build used `node node_modules/next/dist/bin/next build --webpack` and the built app verification used `node docs/coursework/check-http.mjs`. The integrated staging SHA additionally ran `npm run test:unit` and `npm run test:integration`. Both staging checks used disposable databases and local synthetic sessions with mock payments.

| Selected check on a9d4cbd | Observed result |
| --- | --- |
| F05-AC-05, quote conversion | Synthetic order SN-823644 stored THB 2,593 with a rounded THB 778 deposit and AWAITING_DEPOSIT status. Buyer readback matched. |
| F06-AC-02, delivery and settlement | Synthetic repair SN-276065 reached COMPLETED with one THB 778 deposit and one THB 1,815 balance. Concurrent completion returned one success. |
| F07-AC-01, private vow pin | The owner re-opened the saved pin at 13.756123, 100.501235. Invalid and unrelated attempts preserved the row. Clearing the pin stored null coordinates. |

### Local integration rehearsal, 29 November 2026 ICT

Local merge fc17f7dfeb1d8889707b86db3bb904265e947cfb combined staging 482de63 with the proposed changes from #65, #66 and #64. The production Webpack build passed. HTTP had 36 passes, unit and security had 34 passes, and SQLite integration had 69 passes. Each suite reported zero failures and skips. HTTP included the direct-install path, F05-AC-01–08, F06-AC-01–08, F07-AC-01–04 and the Lab 7 lead-time regression. This run identifies the exact local merge and database mode. Candidate verification requires the final main SHA, its own CI run, captioned screens and deployed readback.

**Pending #57/#58** — Record successful and failed regression counts on the submitted SHA, verified GCP serving revision, post-deploy critical journey and readback, exact tested Docker/migration/seed/deploy commands, known defects and readiness decision. Export and verify the final PDF after the evidence and submission metadata are complete.
