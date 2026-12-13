# Baseline feature contracts

## Sprint 1 · Identity, catalog, installation and deposit

### F-01 Identity and session

FR-01, BR-05/06 and NFR-01/04. A seeded buyer requests a test challenge and submits the six-digit code. `requestOtp({phone})` returns an eligible synthetic test challenge. `verifyOtp({phone, code})` returns the role and establishes the database-backed session. The server reads the actor from the cookie-backed session. Logout removes it. Invalid, expired, superseded, used or locked challenges cannot establish a new session. Disallowed accounts cannot receive a test code. The coursework release keeps public synthetic login disabled. Data owner: User, OtpCode and Session. No external SMS is required.

### F-02 Catalog and shop pricing

FR-02 and BR-01. Browse and product detail expose active products at verified shops with authoritative prices and same-shop package eligibility. Filters preserve the relevant selection and allow loading, unavailable and empty results. Stale product and provider state are checked again at checkout. The shop edits its own catalog only. Previously saved order prices stay unchanged after catalog edits. The app uses product and public-shop projections to avoid exposing private records.

### F-03 Installation order creation

FR-03, BR-01/02/05 and NFR-01/04. An authenticated buyer selects a product and optional packages, provides the site and one to three requested dates, and can add a note or validated coordinate pair. `createInstallOrder` accepts `productId`, `packageIds`, `placeType`, `area`, `address`, `preferredDates`, optional note and geo. Identity and price come from the server. The input accepts up to ten package IDs. Packages are deduplicated and must be active at the selected verified shop. Validate site type, service area, an address of 5–500 characters after trimming and a note of at most 1,000 characters. If the shop defines a pin and service radius, reject out-of-radius sites. The Bangkok date must be a real ISO calendar date and meet the current shop’s 1–7 day lead time. All-blocked or mixed early dates reject before writes. Ineligible or stale catalog state rejects before writes. Success creates one owned order, snapshots and the first event. The total derives from the active catalog, with the 30% deposit rounded to whole baht. Separate valid sequential unpaid submissions are distinct purchase intents.

### F-04 Simulated deposit and shop confirmation

FR-04, BR-03–05 and NFR-01/02. `payDeposit({orderId, method})` checks the buyer session and delegates to the customer-payment service. It records one mock financial effect and advances AWAITING_DEPOSIT to AWAITING_PROVIDER. `confirmOrder({orderId, scheduledAt})` obtains the provider identity from session and passes the offset-aware appointment to `confirmProviderOrder`. The service checks owning verified provider, held state, future date and no blocked Bangkok date. It commits order state, schedule, one event and one notice together. Invalid confirmation or a cancellation race may reject. Only the winning mutation may change the stored state.

### Sprint 1 acceptance criteria and test specification

| AC / planned test | Level and fixture | Observable outcome and actual case |
| --- | --- | --- |
| AC-01 / TEST-01 | UI and HTTP, seeded identity | A valid test login resolves the intended session-backed buyer. HTTP-03. |
| AC-02 / TEST-02 | Integration and HTTP, synthetic challenge rows | Invalid, expired, used and superseded codes fail. No session is established. OTP integration and HTTP-02. |
| AC-03 / TEST-03 | Authenticated HTTP, eligible buyer | Logout invalidates stored session. Fresh unauthenticated and replay requests expose no private data. HTTP-01/09. |
| AC-04 / TEST-04 | Query/UI, verified and unverified products | Only eligible records are projected and their stored prices displayed. CQ-01/02. |
| AC-05 / TEST-05 | Action/DB, active product and package | Persist correct owner, price, deposit, items and event. Reload retrieves the same order. HTTP-04, CQ-03. |
| AC-06 / TEST-06 | Action/DB, area/date/catalog boundaries | Reject invalid, stale, mixed-shop or all-blocked inputs. No order writes. HTTP-05/10/11/12 and L7-T03. |
| AC-07 / TEST-07 | Action/query/HTTP, unrelated buyer and shop | Reject read/write and omit private address and notes. CQ-04, HTTP-06. |
| AC-08 / TEST-08 | Action/DB, unpaid owned order | Repeated mock deposit yields one stored financial effect. HTTP-07 and payment integration. |
| AC-09 / TEST-09 | Action/DB, owning verified shop | Allow an eligible future appointment once. One stored appointment, event and notice. HTTP-08 and provider-order integration. |
| AC-10 / TEST-10 | Action/DB, blocked Bangkok day | Reject and preserve schedule, state, events and notices. HTTP-08 and provider-order integration. |
| AC-11 / TEST-11 | Action/DB, unrelated or unverified actor | Reject confirmation and keep order unchanged. HTTP-06 and provider-order integration. |
| AC-12 / TEST-12 | Concurrent action/DB, eligible paid order | Competing cancellation/confirmation has one winner. F06-AC-06 and provider-order integration. |

## Sprint 3 · Shop discovery and operational oversight

### F-08 Shop discovery

FR-08, BR-05 and NFR-03. The verified shop owner edits only their public business profile. Public address is optional and limited to 500 characters. Omission preserves it and an empty value clears it. A public pin needs both coordinates within supported Thai bounds. The public directory reads only verified shop business fields and uses three-decimal approximate pins. An unpinned verified shop stays available through the result list. Customer and personal record coordinates remain private. Public directory and detail support selection, filters and keyboard focus.

| AC / test | Level, setup, action and expected outcome |
| --- | --- |
| F08-AC-01 / D2-F08-01 | Query/integration and browser. Seed verified, pending and unpinned shops with separate private records. Directory returns only verified shops and business fields. Pins are rounded and the unpinned shop remains selectable. |
| F08-AC-02 / D2-F08-02 | Action/DB and browser. Owner saves an address and pin, then opens the rendered profile. Both persist. An unrelated actor or invalid coordinates leave them unchanged. |
| F08-AC-03 / D2-F08-03 | Browser. At 325 CSS px in normal/large text and both themes, verify width, 44 CSS px control target, visible keyboard focus and application of an area filter. Verify list selection with an unpinned fixture. |

### F-09 Provider approval, finance and recovery

FR-09, BR-04/05 and NFR-01/05. The administrator reviews providers using `setProviderStatus`. Finance and operations views require administrator authorization and use stored order, payment, worker, backup and journal state. Open operations and completed returns remain distinct. Theme 4 shop monthly sales are separately scoped to the owning shop and aggregate completed orders by Bangkok month. Restore runs only against an isolated empty target and verifies backups before starting the recovered application.

| AC / test | Level, setup, action and expected outcome |
| --- | --- |
| F09-AC-01 / D2-F09-01 | Action/DB. Use an admin plus ordinary roles. Admin verifies a pending shop and the shop sees its new state and notice. Unauthorized calls preserve the pending record. |
| F09-AC-02 / D2-F09-02 | Integration/HTTP. Seed outstanding, succeeded and aged pending money operations. Admin queue and finance show correct amounts and states. Ordinary responses omit the private finance identifiers. |
| F09-AC-03 / D2-F09-03 | Isolated system restore. An occupied target refuses restore. The clean target restores the versioned bundle, matches expected table selected counts and upload digests, then opens these results in the matching application version. |
| Theme 4 / D2-T4-02A/B | Integration/HTTP. Two synthetic shops with completed and unsettled orders at Bangkok month boundaries. Each shop sees its own eligible stored totals only. |

Definition of Done for the preceding contracts requires traceable approved or disclosed scope, implemented role/state boundaries, executed verification with version and limitations, peer-reviewed integration and a reproducible deployment. Part C maps each set to its tested release provenance. Parts A and D state final implementation and acceptance gaps.
