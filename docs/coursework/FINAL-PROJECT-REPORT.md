# Final delivery · assessed commit a570071

Source narrative for the course PDF. Figures, identity details, restricted links and the video stay in the private submission. Page references and figure numbers refer to that edition. [Release checks](FINAL-PROJECT-LATEST-EVIDENCE.md) · [UAT](FINAL-UAT-AND-VIDEO.md) · [Baseline contracts](FINAL-PROJECT-BASELINE-CONTRACTS.md)

# A - Final working product

Saan is a Thai shrine-service ordering marketplace. A buyer can find a verified shop, place or request work and follow saved order states. Shops maintain their catalog, respond with stored offers and manage jobs. Administrators verify shops and monitor money operations. The coursework environment uses synthetic identities and simulated payment. Real SMS, real collection and payout, commercial onboarding and production launch are outside this assessment scope.

## Product completion table

Complete means the stated behavior passed the listed checks. Part D records exceptions on the assessed release and follow-up tests on a separate build.

| Feature and status | Delivered behavior | Verification on a570071 |
| --- | --- | --- |
| F-01 Identity and session · S1 · **Complete** | Synthetic account challenge, server-derived role, session and logout. | Final CI passes OTP tests. HTTP-01–03 and HTTP-09 exercise protected access on the release source tree. Team private UAT signed in. Public test login is disabled. |
| F-02 Catalog · S1 · **Image gaps** | Active products at verified shops, prices and eligible packages, with product details and filters. | CQ-01/02 pass in final CI. FIN-UAT-06 found five missing images in private UAT. |
| F-03 Installation order · S1 · **Complete** | The server stores item snapshots, calculated price, buyer and shop. Current Bangkok lead time and availability apply to new checkout. | HTTP-04/05/06/10–13 and L7-T02/03/05 cover persistence, denied access and rejection without writes on the release source tree. |
| F-04 Deposit and confirmation · S1 · **Complete** | Mock deposit advances the eligible order once. Only the owning verified shop can confirm an available future date. | HTTP-07/08 and F06-AC-06 on the release source tree. Final-image private UAT re-opened an existing confirmed appointment with its mock deposit after redeployment. |
| F-05 Request, quotes and conversion · S2 · **Complete** | Customer persists a request, compares eligible offers and accepts one. The order stores the winning offer price. | F05-AC-01–08 pass in the release-tree workflow run. Quevo confirmed the repair flow in FIN-UAT-03. |
| F-06 Work, settlement, cancellation, chat and reviews · S2 · **Complete** | Participants advance, settle or cancel eligible work, exchange messages and write one eligible review after completion. | F06-AC-01–08 pass in the release-tree workflow run. Quevo confirmed the repair flow in FIN-UAT-03. |
| F-07 Personal records · S3 · **Complete** | Owner-scoped shrines, care logs and vows, including optional private vow pins and reminders. | F07-AC-01–04 pass in the release-tree workflow run. The same pin and directions link reappeared after browser reload and Cloud Run redeployment. |
| F-08 Shop discovery and layout · S3 · **Layout defect** | Verified public business profiles, optional approximate pins and list fallback. Keyboard focus and filters at narrow width. | Final CI covers provider profile and directory queries. Public final browser verifies width, filters and focus. At 325 px the cards still looked cramped with data (FIN-UAT-06). |
| F-09 Admin oversight and operations · S3 · **Count defect** | Provider verification, finance and operations views with administrator checks. Isolated backup and restore workflow. | F09-AC-01/02 pass in the release-tree workflow run. Restore passed. Quevo saw a count of two for four rows (FIN-UAT-07). |
| Theme 4 catalog and monthly sales · adds to F-02/F-09 · **Complete** | Shop edits owned catalog. Bangkok-month totals count completed orders at stored prices. | D2-T4-01/02A/02B pass in the release-tree workflow run. |
| #61 Bilingual customer slice · S3 · **Partial checks** | Thai default. English for system copy on browse, product detail, login, new request and quote comparison. | F61-AC-02 passes the release-tree HTTP case for localized saved data and ownership. F61-AC-01–03 also have earlier browser coverage. The English switch was present on public final browse. |

## Selected execution of the assessed product

| Evidence ID | Role, fixture and action | Expected and observed result |
| --- | --- | --- |
| FINAL-A01 · F-04 / AC-09 | Synthetic buyer opens existing confirmed order `SN-595681` on both matching private revisions. | Saved appointment reappears at 29 November, 09:00 ICT. Order total THB 1,000, mock deposit THB 300. Readback passes after redeployment. |
| FINAL-A02 · F07-AC-01 | Synthetic buyer creates a vow and pin with the keyboard, saves and reopens it. The buyer retrieves the same record on the redeployed image. | Saved vow `synthetic-record` and its directions link survive reload and redeployment. |
| FINAL-A03 · F05-AC-05/07 | Competing quote acceptances submitted through built HTTP actions. Use a synthetic request with two offers and read the database after execution. | One accepted transition and one order with the winning saved quote price. Final-tree regression passed. |
| FINAL-A04 · L7-T03 / BR-02 | Buyer submits dates from a stale checkout after the shop raises its minimum lead time. | The server rejects the too-early date and keeps the order and dependent record counts unchanged. Final-tree regression passed. |
| FINAL-A05 · HTTP-06 / BR-05 | Unrelated customer and shop request the order and attempt provider confirmation. An unrelated synthetic account also requests the private calendar endpoint after redeployment. | Local backend omits private address and note, denies confirmation and leaves state at AWAITING_DEPOSIT. Final-image calendar endpoint returns the order-not-found JSON with no calendar or appointment data. |

The final-image team observations use IAP-protected `saan-uat-s3-a570071` and `saan-uat-final-persist-a570071` with the same isolated UAT PostgreSQL database. The automated release-tree run uses a fresh isolated SQLite database behind the same application routes and server actions. Part D identifies each environment and its verification limits.

Figures A01–A08 show the public grading URL and frames from the team's English screen recording. Browse, product details, sign-in, request creation and quote comparison are within the assessed release's native English scope. English display on remaining workflow pages comes from the recording's browser translation. Shop-entered and customer-entered text can retain its original language. The test table above records the outcomes of the separate functional, persistence and access checks.

## One installation from checkout to review

**A09–A16 · F-03, F-04 and F06-AC-08.** On 12 December the team used the Webpack build from the assessed archive, synthetic sessions and a new SQLite database. A separate copy of the HTTP test recorded database reads between actions. The application and its schema were unchanged. Windows Terminal shows selected lines from the saved observer log.

| Actor and action | Expected effect | Observed on SN-314872 |
| --- | --- | --- |
| Buyer requests 2 January 2030 | Save a THB 1,000 product and a THB 100 base | THB 1,100 total, THB 330 due, zero payments |
| Buyer pays the mock deposit | Enable shop confirmation | One paid row for THB 330 |
| Assigned shop confirms | Save one appointment | 06:00 UTC, or 13:00 Bangkok time |
| Buyer attempts late cancellation | Reject without a new event | Still confirmed, three events before and after |
| Shop marks work done | Await buyer acceptance | DONE with only the deposit paid |
| Buyer accepts and reviews | Collect THB 770 once and retain one review | COMPLETED, both payments paid, one five-star review after competing submissions |

A09–A16 · Prisma readback and HTTP results, a570071. Amounts are in baht. Each entry uses the same order code.

## Rejections and recovery

**A17 · BR-02, L7-T03.** With a three-day minimum, the server should refuse a request one day ahead and a mixed request containing an early date. Both failed. The arrays count orders, items and events in that order. The database retained 22 orders, 22 items and 20 events. To retry, the buyer must refresh availability and choose dates that all meet the minimum. The separate valid booking on the preceding page establishes the positive path.

**A18 · BR-05, NFR-01.** The same order calendar should return a calendar file only to its owner. The probe checked HTTP status, content type and the presence of appointment fields. The two denied responses contained no calendar or start time.

A17–A18 · Local a570071. Built Server Actions and three real GET responses on one synthetic order. Part D also shows Cloud Logging results on private UAT.

A second rejection occurred after confirmation of SN-314872. The server returned false for cancellation and retained the scheduled appointment. The shop could continue to delivery. The buyer subsequently settled the remaining THB 770.

## Catalog, finance and administration

| Check and setup | Expected and observed result on a570071 |
| --- | --- |
| A19 · D2-T4-01, shop edits its own product | The new price was THB 2,890. The earlier item kept THB 2,490 and the order kept THB 2,590. The inactive item disappeared from public results. |
| A20 · D2-T4-02B, two shops in November 2025 | Shop A had three orders, two completed for THB 5,300. Shop B had one completed order for THB 700. The test used Bangkok month boundaries. |
| A21 · F09-AC-01, pending shop | Four unauthorized attempts failed. Administrator approval produced VERIFIED and one notification. |
| A22 · F09-AC-02, five mock journal entries | Three required attention. The recent pending entry and successful entry stayed outside the queue. Amounts in the log are in satang. |
| A23 · F08-AC-03, shops without a pin | The private release allowed keyboard selection and profile access through the results list. See FINAL-UI-01 in Part D. |
| A24 · F06-AC-07, order messages | The buyer, shop and administrator messages persisted. The cancelled-order fixture retained its history. |

A19–A22 and A24 · Selected lines from the 12 December local run. The separate repair order SN-751529 settled THB 778 plus THB 1,815. One of the competing balance requests succeeded.

# B - Engineering process and team evidence

| Milestone | Record and released reference |
| --- | --- |
| Sprint 1 course baseline | `8984429` inspected. `9377577` proposed Sprint 1 release on main after #11. Formal Sprint 1 team/course acceptance still has no verified record. Later acceptance tests are labeled with their actual source. |
| Lab 7 change to Sprint 1 | #39 contracts and #43 review before #44 implementation and #45 release. Added owning-shop Bangkok lead-time configuration. Lab 7 release `4a9d1cd`. |
| Sprint 2 integrated coursework release | Reviewed F-05/F-06 work integrated through staging. #70 promoted main `6683bc9` to `saan-00022-ril`. The separate Deliverable 2 grading URL serves the pinned release. |
| Sprint 3 integration and final candidate | #75 approved and merged to staging at `0363bd1`. The release branch `ec68011` has the same Git tree. #77 review approved on 30 November at 00:36:51 ICT, main merge `a570071` at 00:36:59 ICT and Cloud Run promotion at 01:03 ICT. |

### Chain B01 · Sprint 2 quote acceptance

Issue #49 defined selected-quote acceptance and its race condition. Suwiwat implemented the work on `codex/s2-f05-accept-quote`. Supanut reviewed PR #62 at 13:16 ICT on 29 November. The approval identifies `3e2493b`, with substantive review of the shared request write boundary and retained red/green evidence. PR #62 merged to staging at `cb3c82d` and was carried through main releases #70 and #77. [Issue #49](https://github.com/iceswift/saan_webapp/issues/49) · [PR #62 review](https://github.com/iceswift/saan_webapp/pull/62#pullrequestreview-6101721104)

Competing acceptance returned HTTP 500 before the fix. The fixed application returned one successful result and one structured rejection. The winning price was verified against the saved order. The test commit was `3be922a` and the serialization fix was `8e5b5d6`. The screenshot shows selected lines opened directly from the original red and green logs.

### Chain B02 · Sprint 3 administrator and recovery

Issue #56 defined administrator ownership, queue and recovery checks. Suwiwat implemented the work on `codex/s3-f09-admin-restore`. Supanut’s substantive review checked role gates, the money-operation journal and the isolated restore procedure. The review describes evidence at `78a2612`. GitHub records approval on `9395a03` at 17:12 ICT on 29 November. The staging merge `fb321a7` was integrated into #75, then released to main through #77. [Issue #56](https://github.com/iceswift/saan_webapp/issues/56) · [PR #71](https://github.com/iceswift/saan_webapp/pull/71) · [PR #77](https://github.com/iceswift/saan_webapp/pull/77)

## From a requirement to a reviewed change

B05 · Sprint 2 issue #49 defines the price snapshot and concurrent acceptance checks. The contract commit d7b8104 preceded the test and implementation in chain B01.

B06 · Sprint 3 PR #71. The reviewer discusses administrator access and the isolated recovery test in chain B02.

## Release history and governance

B07 · Sprint 1 PR #11 reached main at 9377577 on 7 November. PR #17 later reached 8984429 that day. The merge history establishes chronology. Formal baseline acceptance remains unverified.

B08 · Sprint 2 PR #70. Review of staging before promotion to main at 6683bc9.

## Integration controls

B09 · GitHub history starting at a570071. PR #77 brought the integrated release into main.

B10 · Windows Terminal showing saved GitHub API results for main on 12 December. The rules require one approval, resolved review threads and three checks. The last line is the separate approval API result for run 46290597336. ikmie approved lab5-gcp.

B11 · Git history queried in Windows Terminal. In order, git rev-parse reported a570071, its tree and the a996a74 tree. The last rows are git shortlog -sn a570071, including merge commits and separate author aliases.

## Team evidence

B12 · Shared GitHub project on 12 December. The board retains its Sprint 1 name and holds work from later sprints. A closed task can still disclose an acceptance gap.

B13 · Supanut authored PR #73 and supplied shop-directory verification and measurements at 325 CSS pixels. The merge appears in the integrated history.

## Contributions and use of AI

| Student | Responsibility and result |
| --- | --- |
| Suwiwat Sinsomboon | Implemented the single-winner rule in #62 and the administrator and recovery checks in #71. Prepared #77 and verified saved records across UAT revisions (FINAL-PERSIST-01). |
| Supanut Sopha | Recorded Sprint 1 continuity in #68 and tested the directory at 325 px in #73. Reviewed the quote race and recovery changes in #62 and #71, checked integration in #75 and approved #77 and the protected deployment. |

AI tools assisted with implementation drafts, test execution, evidence organization and report assembly. Actual implementation and peer-review examples appear above. Independent UAT entries require the tester’s own execution record.

B14 · GitHub Insights, captured 12 December. The graph reflects the repository at capture time, including later activity. B11 counts only the history reachable from the assessed commit.

The contribution table identifies the work performed by each student. Commit totals also count merges and aliases, so they cannot establish the relative effort of the two students.

# C - Final requirements and verification traceability

## Final software requirements specification

**Product boundary.** Theme 4 e-commerce/service ordering supports customers, shop owners and administrators. Public browsing reads active products and verified provider projections. An authenticated buyer can create an installation order or service request, arrange work and manage personal records. Verified shops handle relevant jobs, sales and own catalog. Administrators manage provider verification and operational exceptions. Synthetic test accounts and mock financial operations define the coursework scope.

| ID and feature | Final requirement |
| --- | --- |
| FR-01 / F-01 | Establish server-derived identity and invalidate the active session at logout. |
| FR-02 / F-02 | Display active products from verified shops with saved price and shop identity. A shop can maintain its own catalog under Theme 4. |
| FR-03 / F-03 | Persist an installation order and let its owner retrieve the saved item snapshots and state. |
| FR-04 / F-04 | Record a simulated deposit and let the owning verified shop confirm an eligible appointment. |
| FR-05 / F-05 | Persist a service request, compare offers and convert one eligible offer to an order. |
| FR-06 / F-06 | Track progress, delivery, simulated settlement and cancellation, exchange participant messages and accept a single eligible review. |
| FR-07 / F-07 | Let customers manage private shrine, care and vow records. |
| FR-08 / F-08 | Let the shop owner maintain public business details and help visitors find verified shops with approximate pins and a list fallback. |
| FR-09 / F-09 | Let administrators review provider applications and inspect operational and financial queues. Theme 4 allows each shop to view its own monthly completed-sales summary. |
| BR-01 / F-02–F-05 | Calculate order amounts on the server from eligible catalog prices or the accepted saved quote. Deposit is 30%, rounded to whole baht. |
| BR-02 / F-03 | New installation bookings require a supported area and available Bangkok dates that meet the current shop lead time. |
| BR-03 / F-04 | Only the owning verified shop may confirm an order awaiting the provider. The appointment must be future and on an open Bangkok date. |
| BR-04 / F-04–F-06, F-09 | Repeated and competing state or payment actions yield one accepted final effect where required. Separate valid unpaid installation submissions are distinct buyer intents. |
| BR-05 / protected features | Limit private records and actions to the owner, authorized participant or explicitly authorized administrator. |
| BR-06 / F-01 | Redeem an OTP once. A newer consumed, expired or locked code cannot revive an older challenge. |
| NFR-01 | Selected unrelated-account responses expose zero private fields. |
| NFR-02 | A rejected confirmation produces no status, schedule, event or notification mutation. |
| NFR-03 | Selected flows fit 325 CSS px with normal and large text, with a 44 CSS px target on primary controls. Keyboard focus and selection remain usable. |
| NFR-04 | A clean synthetic setup reproduces dependency, build and test commands and the documented deployment. |
| NFR-05 | Restore into an empty isolated target and compare selected record counts and upload hashes. Refuse an occupied target. |

**Recorded changes.** Lab 7 extended BR-02 to a configurable per-shop lead time of 1–7 Bangkok calendar days with default 1 and no change to previously created bookings. Theme 4 shop catalog and monthly sales complete the e-commerce scope. #61 adds English to five discrete customer routes and preserves authored text. The feature completion table supplies the final inventory and implementation state.

## System-Level Software Design Specification

Next.js App Router renders route pages from server queries and calls session-backed Server Actions for state changes. Zod validates inputs. Prisma stores data in PostgreSQL on GCP and SQLite in selected local tests. The server obtains identity from Session and enforces ownership or a role before reading or mutating private data. Customer UI routes include `/browse`, `/products/[id]`, `/new`, `/requests/[id]`, `/orders/[id]`, `/shrines` and `/vows`. Shop and admin workspaces call separately authorized server actions and get role-specific projections.

| Boundary | Behavior and persistence |
| --- | --- |
| Authentication | User, OtpCode and Session track identity, code attempts and sessions. The public course release gates synthetic sign-in. The private verification service uses IAP plus a synthetic application identity. |
| Catalog and booking | Provider, Product, ServicePackage and the blocked-date records supply eligibility, availability and lead time. OrderItem stores independent immutable price/name snapshots. |
| Requests and orders | ServiceRequest has up to one Quote per provider and at most one converted Order. Request row serialization separates acceptance, quote edits and closure. The winner, order snapshots, audit event and quote dispositions commit together. Other actions check the stored order state before writes. |
| Work and money | Payment stores baht amounts and MoneyOperation tracks operation keys and satang amounts. Work events, order messages, reviews and notifications retain role and state ownership. Mock payment exercises domain transitions without moving money. |
| Personal and public data | Shrine, CareLog and Vow are owner-scoped. Public projections select verified providers and business fields only. A shop pin is rounded before public use. |
| Delivery and storage | GitHub Actions verifies and builds the reviewed commit, publishes an immutable digest, runs migrations, checks the Cloud Run candidate and then moves traffic. PostgreSQL and persistent upload storage live outside the image. Private UAT retains a distinct database. |

## Roles and order states

C03 · Selected use cases by actor. Verified shops act on their own listings and assigned work. Customers manage their own records.

C04 · Order state transitions. A buyer may cancel before confirmation when no unresolved operation prevents cancellation. A paid mock deposit remains recorded after cancellation.

## Quote conversion and storage

C05 · Repair order SN-751529, F06-AC-01/02. The quote amount sets the order total. The buyer pays the remainder after delivery.

C06 · Selected links from parent to child. An order can have many items, payments and journal entries. An item may refer to a catalog product. A direct installation has no service request.

## Deployment and access boundaries

C07 · The release workflow publishes the image, runs the migration and checks the candidate before promotion. The grading URL selects the assessed revision even after the default service changes.

### C08 · Access control matrix

| Resource | Buyer | Shop | Administrator |
| --- | --- | --- | --- |
| Published listings | Read active listings | Edit own catalog only | Review shop eligibility |
| Request and offers | Own request and eligible offers | Eligible requests and own offers | No general buyer identity |
| Order | Own deposit, receipt and review | Assigned confirmation and delivery | Authorized oversight |
| Appointment calendar | Owner access tested | See assigned work in shop workspace | No general calendar access assumed |
| Shrine and vow | Own records only | No access to a buyer’s journal | No access assumed |
| Sales and operations | No shop or platform totals | Own sales only | Platform finance and exceptions |

The server derives the actor from the session. Public visitors can browse. Protected reads and mutations check permissions again on the server. A18 and the HTTP-06 excerpt show the results for unrelated sessions.

## Final verification matrix

Release CI ran on `a570071`. **RT** denotes the 42 built HTTP cases verified on the assessed archive on 11 December and on the identical source tree at `a996a74`. The instrumented run on 12 December used separate records. D20–D22 repeat the unmodified tests on 13 December. The 42 results apply to that exact application tree and use local SQLite. **UAT-team** means the final image on private Cloud Run. This matrix distinguishes earlier measurements where a final run does not exist. Detailed fixtures and expected outcomes are in feature contracts.

| Requirement → feature / sprint | Target → planned and actual verification | Result and source |
| --- | --- | --- |
| FR-01, BR-06 → F-01 / 1 | AC-01–03 and TEST-01–03 → `tests/otp.integration.test.ts`, HTTP-01–03/09. Valid test login, invalid redemption and invalidated session. | PASS in final CI and RT. Synthetic sign-in observed in UAT-team. |
| FR-02 → F-02 / 1, 3 | AC-04 / TEST-04 → CQ-01/02 in `tests/coursework-queries.integration.test.ts`, D2-T4-01 catalog edit. | PASS in final CI and RT. Public final browse HTTP 200. |
| FR-03, BR-01 → F-03 / 1 | AC-05–07 / TEST-05–07 → HTTP-04/05/06/12/13, server amounts and eligibility. | PASS in RT. Order deposit and total re-opened in UAT-team. |
| BR-02 → F-03 / 1, Lab 7 | AC-06 / TEST-06 → HTTP-10/11 and L7-T02/03/05. | PASS in RT including stale lead-time denial. |
| FR-04, BR-03 → F-04 / 1 | AC-08–12 / TEST-08–12 → HTTP-07/08, L7-T05, F06-AC-06 and provider-order integration. | PASS in final CI / RT. Confirmed appointment was retrieved in UAT-team. |
| FR-05 → F-05 / 2 | F05-AC-01–08 / D2-F05-01/02 → same-named cases in `docs/coursework/check-http.mjs`. | PASS in RT. See Part D for Quevo’s browser checks. |
| FR-06, BR-04 → F-06 / 2; F-04, F-09 | F06-AC-01–08 / D2-F06-01–04 → `check-http.mjs`; final PostgreSQL payment constraints and money-operation checks. | PASS in RT and final CI. See Part D for Quevo’s browser checks. |
| FR-07 → F-07 / 3 | F07-AC-01–04 / D2-F07-01 → `check-http.mjs`, private-vow browser readback. | PASS in RT and selected UAT-team readback (FINAL-A02). |
| FR-08 → F-08 / 3 | F08-AC-01–03 / D2-F08-01–03 → `tests/shop-directory.integration.test.ts`, `tests/provider-profile.integration.test.ts`, 325 CSS px keyboard/browser geometry. | PASS in final CI for integration. Width passed 8/8 and keyboard 4/4. Private list fallback passed. Populated card readability remains open (Q2). |
| FR-09 → F-09 / 3 | F09-AC-01–03 / D2-F09-01–03 → `check-http.mjs`, isolated WSL PostgreSQL 16 restore of selected rows, files and hashes. Theme 4 monthly totals D2-T4-02A/B. | RBAC, journals and sales PASS in RT. Queue count FAIL (Q3). See NFR-05 for the recovery drill. |
| BR-05, NFR-01 → protected routes / 1–3 | AC-07/11, F05-AC-03/06, F07-AC-01–03, F09-AC-01/02 → HTTP-06 and named boundary cases. Target zero private fields. | PASS in RT for selected backend responses. See Part D for Quevo’s browser checks. |
| NFR-02 → F-04 / 1 | AC-10 / TEST-10 → HTTP-08 and provider confirm service tests. Target zero changes when rejected. | PASS in RT and final CI under the tested rollback case. |
| NFR-03 → F-08 / 3 | F08-AC-03 → FINAL-UI-01. Measure widths and keyboard actions. | PASS for geometry on a570071. See Q2 for populated cards. |
| NFR-04 → cross-cutting / 1–3 | Reproduction setup and clean CI → `npm ci`, tests, build, PostgreSQL migration and Docker, then protected deployment. | PASS in final CI and GCP workflow. |
| NFR-05 → F-09 / 3 | F09-AC-03 → FINAL-RESTORE-01. Verify restored data and occupied-target refusal. | PASS on the a570071 Docker image built locally. |
| #61 → F-02/F-05 customer slice / 3 | F61-AC-01–03 → F61-AC-02 HTTP case for localized saved quote persistence/ownership, browser language persistence and width. | Selected F61-AC-02 case PASS in RT. Seven public final browser checks passed, including English reload, filtered browse and the quote sign-in return path. Full authenticated browser locale sequence measured on review source `482f40a`. |

### C09 · Coverage and limits

The matrix accounts for nine functional requirements, six business rules and five non-functional requirements. Each has a passing check. FR-02 has an image delivery exception, FR-08 has a readability issue and FR-09 has a queue count defect (Q1–Q3). A passing check covers its stated fixture only. Quevo exercised seven cases with exceptions recorded in Part D. The final authenticated #61 browser sequence and owner-profile browser write have partial evidence.

### C10 · Non-functional targets

| ID | Target | Observed evidence |
| --- | --- | --- |
| NFR-01 | Zero private fields in forbidden responses | HTTP-06 omitted the address and note. A18 found no calendar data in either denial. |
| NFR-02 | Zero changes after rejected confirmation | HTTP-08 and service checks preserved state, schedule, events and notices. |
| NFR-03 | Fit 325 CSS px, primary controls at least 44 px | 8/8 widths fit. Minimum measured chip 44 px and filter button 48 px. Keyboard checks passed 4/4. |
| NFR-04 | Reproducible clean build and deployment | Three CI jobs passed and the migration completed. See D08–D14. |
| NFR-05 | Match recovered data and refuse occupied targets | Four checksums matched. The recovered file hash matched and both occupied targets were refused. |

# D - Final QA and Product Definition of Done

## Released build, tests and deployment

| Check | Exact version and observed outcome |
| --- | --- |
| Types, lint, build and Node suites | `a570071` · GitHub Actions job 141433090972. CI job passed, including `npm run build`. Unit 34 passed, 0 failed, 0 skipped. SQLite integration 69 passed, 0 failed, 0 skipped. Turbopack reported three build warnings and completed successfully. |
| PostgreSQL migrations and constraints | `a570071` · GitHub Actions job 141433090954. Connection, relations, unique money keys, deletion protection and transaction rollback passed. The job’s separate TAP check reported 1 passed, 0 failed, 0 skipped. |
| Docker and publish workflow | `a570071` · Docker build passed. Lab 5 protected deployment migrated, smoke-checked and promoted `saan-00025-daz` to 100% public traffic. Rechecked `/`, `/browse` and `/api/health`, all HTTP 200. |
| Built action regression | Fresh local Webpack build and `node docs/coursework/check-http.mjs` at `a996a74`, identical release tree `1bee4333`. The 30 November run passed 42, with 0 failed and 0 skipped. On 11 December, a fresh Webpack build from a clean archive of a570071 passed the same 42 checks, with 0 failed and 0 skipped. Real session-backed requests and a clean synthetic SQLite database. |
| Authenticated final-image team check | Cloud Run `saan-uat-s3-a570071` from the exact published image digest. Synthetic buyer read back appointment and mock deposit and reopened a new saved vow/pin. These checks are team verification. |

[Exact release workflow and CI](https://github.com/iceswift/saan_webapp/actions/runs/46290597336)

### Execution screenshots

The GitHub Actions captures below show the unit, integration, and build results for the assessed release. The Windows Terminal screenshots show selected lines from archived deployment and local logs. The Windows Terminal capture preserves the earlier same-tree run.

## From image to serving revision

D08 · Artifact Registry. The tag beginning a570071 resolves to the 54161c40d621 manifest. The 89c61d3 image above it belongs to the subsequent language update.

D09 · Cloud Run on 12 December. The selected revision saan-00025-daz receives requests through final-a570071. Its zero percentage applies to default traffic.

D10 · Cloud Run job saan-migrate-h6ksq completed its task on 30 November. D12 identifies the same execution. The grading URL returned HTTP 200 for /, /browse and /api/health on 12 December.

## Database and build verification

D11 · Cloud SQL on 12 December. The team enabled automated daily backups for saan-pg on the Standard tier. The window runs from 02:00 to 06:00 ICT with seven backups retained.

D12 · Windows Terminal showing archived GitHub Actions logs. Job 141433090673 built the CI image. Job 141433748580 published the release manifest and ran the migration. Timestamps are UTC.

D13 · Selected job 141433090954 output. Migrations succeeded. The PostgreSQL test checks receipt replay across processes and rejects changed requests.

## Readback across revisions

D14 · Logs Explorer filtered to HTTP 200 on /api/health for saan-00025-daz. These are service probes. The transaction checks below used authenticated test accounts.

| Saved object | First private revision | Replacement revision |
| --- | --- | --- |
| Environment | saan-uat-s3-a570071 | saan-uat-final-persist-a570071 |
| Order SN-595681 | Confirmed, 29 November at 09:00 ICT | Same appointment after sign-in |
| Mock receipt | THB 300 paid on THB 1,000 | Same paid amount and total |
| Private vow ending swxpiu | Owner saved the pin and opened directions | Owner reopened the same vow and directions link |

**D15–D16 · Team run, 30 November.** Both deployments used the same release image and isolated Cloud SQL database. D04 records the deployment context. FINAL-PERSIST-01 gives the complete identifiers. This comparison transcribes the recorded observations. The next page reproduces fields from the saved readback images.

D17 · Private Cloud Run calendar requests. The 30 November rows record 401 after logout and 404 for another buyer. A18 contains the positive control and body checks on local fixtures.

### Test execution summary

| Test suite | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| Unit and security | 34 | 0 | 0 |
| SQLite integration | 69 | 0 | 0 |
| PostgreSQL receipt replay | 1 | 0 | 0 |
| Built HTTP regression | 42 | 0 | 0 |

Each row counts a suite once. Repeat runs, browser observations and overlapping assertions are excluded from the totals. Independent user acceptance is recorded separately.

### Selected automated test assertions

Windows Terminal shows the test source retrieved from a570071 with Git. D-RUN06 records both passes in the 42-case run. The first test requires exactly one winner and checks the resulting order. The second checks that two unrelated users cannot see private fields or change the order state.

### Persisted values from the private deployment

D15–D16 · Crops of the original UAT readback screenshots. The amount column shows the THB 1,000 total, THB 300 deposit and THB 700 balance. Labels above the crops are English descriptions. The previous page compares the two revisions.

## Acceptance, remaining defects and release readiness

| Evidence or gap | Status, impact and next action |
| --- | --- |
| Team final-image UAT | **PASS for selected cases.** 30 November ICT, Suwiwat with AI assistance, Cloud Run `saan-uat-s3-a570071`. Appointment, mock receipt and new pinned vow readback. |
| Independent acceptance | Quevo returned seven results on 13 December after issue #59 closed. Saan rechecked the image, narrow layout and queue fixes on 1a2d7ad. Independent confirmation of that patch remains outstanding. |
| Durability across restart/redeployment | **PASS for selected Cloud SQL records.** Team re-opened the same stored order and vow on a separate revision of the same final image. See FINAL-PERSIST-01. |
| F-09 database and upload restore | **PASS on final source.** A Docker runtime from the exact `a570071` archive recovered synthetic PostgreSQL 16 records and upload bytes into disposable targets. The occupied targets were refused. See FINAL-RESTORE-01. |
| F-08 final 325 px keyboard and layout | **PASS for the measured layout and filter subset.** Chromium at 325 × 780 measured 8/8 widths at 325 CSS px with normal/large text and light/dark, plus 4/4 working keyboard filter sequences. Private final-image UAT passed unpinned list selection and keyboard focus. See FINAL-UI-01 for control sizes and test limits. |
| Formal Sprint 1 acceptance / reuse decision | **Historical decision record incomplete.** #9 records unverified Sprint 1 sign-off and #3 still tracks permission to reuse the previously developed baseline. #77 verifies the final release approval. |
| Public-user SMS and live payments | **Excluded from the assessed simulation.** Use only authorized private course handoff or local seed for protected demonstrations. |

### Debt and operational limitations

| Item | Impact | Next action |
| --- | --- | --- |
| Build warnings | Three warnings may complicate upgrades. | Review dependency traces and rerun production CI. |
| Cloud SQL backup verification | Automated backup 1797102000000 succeeded on 13 December at 04:15 ICT. | The managed backup has not been restored. See R07 and the separate local restore drill. |
| Five-route localization | Other role screens require Thai on a570071. | Assess PR #78 separately before adopting that version. |

### Prior independent acceptance

Quevo reported five passes on the Lab 6 baseline f1aa542. The controlled L6-02 exercise removed the appointment time on a separate branch. PR #46 restored it at 4860c2e. The exercise did not enter main. FIN-UAT-01 reuses A-06 to check the stored appointment on a570071. The team read it back successfully. Quevo confirmed the appointment again on 13 December in FIN-UAT-01.

## Acceptance and retest register

**Quevo (EN-046) · 13 December 2026 ICT.** The partner team exercised all seven cases on private UAT. Its report identifies saan-uat-s3-a570071 and commit a570071 from the brief. The testers did not independently verify the deployment against CI. The PDF names no individual tester.

**Source.** Saan_UAT_Run_Report_2026-12-13.pdf, 28 pages. Page references below identify the partner’s observations. These results are separate from Saan’s regression counts.

| FIN-UAT | Partner result and observation | Evidence and limits |
| --- | --- | --- |
| 01 · A-06 | PASS. SN-595681 retained 29 Nov, 09:00 ICT, total THB 1,000, deposit 300 and balance 700. | pp. 2–5. Confirms the appointment fix on reload. |
| 02 · BR-02 | PASS. The stale 14 Dec booking added no order. The 16 Dec retry created SN-125858. The shop setting was restored. | pp. 6–9. Rejection observed without a screenshot. Deposit still due. |
| 03 · F-05/06 | PASS. SN-114709 retained the THB 2,593 quote. Payments of 778 and 1,815 left zero due. | pp. 10–13. Extra simulated payout disclosed. No real transfer. |
| 04 · BR-05 | PASS for calendar access. Owner 200, other buyer 404, signed out 401. | pp. 14–16. Partial captures. Separate order and request URL denials were not documented. |
| 05 · F-07 | PASS by observation. The vow persisted, Buyer B saw no private fields and the removed pin stayed absent. | pp. 17–18. Only the blocked recapture was saved. The login screen listed only the admin account. |
| 06 · F-08/61 | PASS with defects. Keyboard use worked. Bangkok reduced eight items to six. English persisted on reload. | pp. 19–21. Five image requests returned 404. Cards were cramped at 325 CSS px. |
| 07 · F-09 | PASS with exceptions. Five finance records matched. Buyers were denied access and admin sign-out worked. | pp. 22–27. Four queue rows, two in the heading. Worker and backup indicators unverified. |

### Saan’s assessment of the findings

**Catalog · medium.** The original private revision lacked a persistent upload mount. Saan found seven missing product images and four missing shop images across the unfiltered catalog and directory. Quevo’s five failed image requests were observed during its narrower test.

**Operations · medium.** The [assessed query](https://github.com/iceswift/saan_webapp/blob/a5700714eb997ec01a5f980e4afae1b24ef8457e/src/app/admin/operations/page.tsx#L18-L40) counted only UNKNOWN and ACTION_REQUIRED. The list also included PENDING and PROCESSING entries older than 30 minutes.

**Scope.** The following screenshots preserve Quevo’s original results. Saan deployed and checked a separate correction in private UAT. The course release and the video still refer to a570071.

## Independent browser evidence

The following images come from Quevo’s report. The original interface language is preserved. English captions identify the checks and their limits.

U01 · Quevo E01-C, p. 5. After reload, the order still shows the scheduled appointment and the THB 300 deposit against a THB 1,000 total.

</div>

**U02 · Left and center.** Quevo E03-A/B, pp. 11–12. The completed repair and its payment history reconcile to THB 2,593. **U03 · Right.** E06-A, p. 20. Narrow product cards truncate content. The five HTTP 404 responses were reported separately in browser tools.

## Independent operations check

U04 · Quevo E07-D, p. 26. The operations screen lists four records under a count of two. Two pending deposits passed the 30-minute threshold. The successful deposit remained outside the queue.

### Defects and retests

| Finding and severity | Change and effect | Retest and disposition |
| --- | --- | --- |
| Concurrent quote acceptance · High | One losing request produced HTTP 500. Commit 8e5b5d6 serialized acceptance. | F05-AC-07 on a570071 produced one winner and one structured denial. Resolved. |
| Booking lead time · High | An old checkout could contain a date earlier than the newly configured minimum. Change 101284d validates the current rule at submission. | L7-T03 on a570071 refused both cases with zero writes. Resolved. |
| Narrow filter focus · Medium | A focused control could be outside the visible chip row. The integrated shop directory scrolls it into view. | FINAL-UI-01 on a570071 passed four keyboard sequences. Resolved for the measured paths. |

Severity reflects the potential impact on ordering or access. No critical defect was observed in these checks. The next pages document Saan’s response to the later partner findings.

## Saan retest · catalog and mobile layout

**13 December 2026 · FIN-UAT-06.** Saan restored the original seven product and four shop JPEGs under their existing keys in the UAT-only Cloud Storage directory. Both new revisions mount this directory at /data/uploads. No product or order records needed replacement.

</div>

**R01 · Before and after.** The left view shows two cramped columns and a missing photo. The right shows the restored Compact Chao Thi product. Below 400 CSS px, Browse now uses one column and wraps names. Edge reported 326 CSS px at the requested 325 px on this display. At 324 px with 19 px base text, all eight product links and title boxes fit without overflow.

**R02 · Main UAT after promotion.** Eight cards loaded. Seven photos decoded and the remaining product used its illustration. Filtering by Bangkok returned six products.

## Saan retest · directory and saved vow

**R03 · Shop directory.** All four uploaded thumbnails decoded at 88 px on the main UAT link. The directory retained five shops and two simulated pins.

**R04 · FIN-UAT-05.** Buyer A reopened Quevo’s original fictional shrine entry. The promise remained and the page offered to add a pin. Saan observed the cleared state on both the assessed and corrected builds. The buyer used the main UAT site. Only administrators use fin07.

Quevo’s original pin screenshots remain unavailable. The team’s separate F07-AC-01 test checked saving and clearing a pin. The regression suite also checked stale booking rejection and private order access. These checks do not replace missing independent captures for cases 02, 04 and 05.

## Saan retest · finance and managed backup

**R05 · FIN-UAT-07.** The count and list now use the same filter, cutoff and transaction. The regression first reproduced a count of two against three eligible rows. After the change it verified three rows, then four after a second deposit aged past 30 minutes. The page discloses the 50-row display limit when applicable.

**R06 · Admin-only UAT.** The heading and list both show four items. SN-F07-01 through 04 appear at THB 330, 410, 470 and 490. The successful SN-F07-05 is excluded. Buyer A returned to the home page when requesting Operations. No payment was submitted.

**R07 · Managed backup.** Cloud SQL reported SUCCESSFUL for automated backup 1797102000000 at 21:15 UTC on 12 December, or 04:15 ICT on 13 December. The terminal count of 11 refers to the restored UAT JPEGs. A managed restore was outside this retest.

The admin page now explains that its local backup indicator cannot verify Cloud SQL. UAT uses mock payments and keeps bank reconciliation disabled. Live charges, payouts, SMS, external alerts and production support configuration remain outside the course environment.

## Saan retest · build and deployment

The assessed release remains **a570071**. The team built [1a2d7ad](https://github.com/iceswift/saan_webapp/commit/1a2d7ad2b0c08854a81d666df6b8d6d31eed7da6) from the English-default main branch for [PR #80](https://github.com/iceswift/saan_webapp/pull/80). The changes were deployed only to private UAT. Saan requested review from ikmie on 13 December.

**R08 · [GitHub Actions 49074082298](https://github.com/iceswift/saan_webapp/actions/runs/49074082298).** All three jobs passed. Separate local runs passed 34 unit, 69 integration and 43 built HTTP checks. These runs are excluded from the assessed release totals.

**R09 · Cloud Run.** The main UAT URL routes 100% to saan-uat-q13-1a2d7ad. The time-limited fin07 tag targets saan-uat-q13a-1a2d7ad with zero default traffic. Both retain Google IAP and the isolated test database. Temporary verification URLs were removed.

| Release decision | Evidence boundary |
| --- | --- |
| Assessed product | Quevo tested a570071 with exceptions. The public grading URL still identifies that build. |
| Follow-up correction | Saan verified the layout, restored images and queue on 1a2d7ad. Quevo has not independently rerun this patch. |
| Data and recovery | Tests used synthetic records. A separate Buyer B setup vow remains. The Docker drill used a local backup. |

## Product Definition of Done review

**Decision on a570071.** The assessed build supports the core ordering journey. Three findings remain open on that build. The team found no critical blocker in the tested paths. Independent acceptance of the follow-up build is pending.

| Criterion | Status | Evidence and remaining work |
| --- | --- | --- |
| Required behavior | Exceptions | A09–A24 cover order creation, rejection and settlement. See Q1–Q3 below for catalog and operations issues. |
| Regression | Pass | D-RUN01–06. 34 unit, 69 integration and 42 HTTP cases passed. PostgreSQL checks ran separately. |
| Review and integration | Pass | B01–B11. The reviewed staging tree reached main through #77. PR #80 is a separate change. |
| Independent acceptance | Partial | Quevo ran FIN-UAT-01–07. The partner supplied team identification only. Request named confirmation for 06 and 07. |
| Deployment and recovery | Selected checks pass | D08–D17 and D-RESTORE01 show readback across revisions and a local restore. A managed restore remains untested. |
| Documentation and configuration | Included | Part C and the contracts appendix define behavior. The following pages cover local, Docker and private access. |
| Joint demonstration | Published | Part E identifies the recording and its limits. |

### Final defect register · partner findings

| ID and severity | Effect on a570071 | Team retest on 1a2d7ad · 13 December |
| --- | --- | --- |
| Q1 · Medium · FIN-UAT-06 | Missing UAT upload mount left catalog and shop photos unavailable. | R01–R03. After restoring the files and mount, seven product and four shop photos loaded. One card uses a drawing. |
| Q2 · Low · FIN-UAT-06 | Two columns left too little space for names at 325 px even when the page width fit. | R01. One column below 400 px. All eight titles fit at 324 px with larger text. |
| Q3 · Medium · FIN-UAT-07 | The heading omitted overdue deposits, understating the review queue by two. | R05–R06. The heading and list both showed four. The successful deposit stayed outside the queue. |

**Next check.** Quevo should repeat 06 with a populated catalog and 07 with overdue and successful deposits. Record the tester, revision, observed counts and screenshots. The release owner should retain the assessed URL and verify any subsequent promotion separately.

## Reproducible setup and safe access

Check out the full commit printed on the cover. Use Node.js 22 and the checked-in npm lockfile. Build and test on a clean working copy. For synthetic local development, create a fresh SQLite target and select the mock sandbox. Run the application's seed only against a disposable local database.

Local setup guide · Windows Terminal displays the reproducible steps. See D-RUN01–06 for execution results.

Local example `DATABASE_URL=file:./saan-coursework.db`, `PAYMENT_PROVIDER=mock`, and `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000`. Set `APP_ENV` and staging flags using the documented private UAT configuration and preserve its allowlist. Access test users using the local seed or the team’s private grader handoff. Keep actual credentials and access tokens in the authorized private channel.

The repository Dockerfile builds the same application and CI exercises the production image. PostgreSQL verification uses `npm run db:postgres:check`, `npm run db:postgres:generate`, `npm run db:postgres:deploy` and `npm run test:postgres`. The protected `.github/workflows/deploy-gcp.yml` publishes the reviewed main image, `saan-migrate` applies migrations, and live probes verify health and HTML before and after promotion. Runtime database access comes from Secret Manager. The selected image digest and serving revision are printed on the cover and pinned in the release record.

### Repeat run on the assessed source · 13 December

Every tracked file in the extracted source matched the Git archive of a570071. Unit and integration tests ran before the Turbopack build. The HTTP suite then started the built app with fresh SQLite data. Edge displays the original log files below.

**D20 · Unit and integration.** Left, 34 unit tests passed. Right, 69 integration tests passed. Neither suite skipped a case.

## Build and failure checks · a570071

**D21 · Build.** Next.js generated 45 pages. The build succeeded with three warnings and a workspace root notice for the nested checkout.

**D22 · HTTP.** All 42 checks passed. F09-AC-02 checked queue membership. It did not compare the heading count with the rows. The extra assertion in PR #80 covers that gap.

### Sign-in validation · F-01

**D23 · Public grading URL, 13 December.** A signed-out visitor entered 123 and requested a code. The form stayed on step one, returned focus to the number and requested ten digits. This records input validation. D17 shows separate backend denials. This frame comes from a supplementary recording outside the linked YouTube video.

### Docker reproduction

Use a disposable checkout and environment. Set an unused Compose project, `DATA_DIR` and `POSTGRES_PASSWORD` in local `deploy/deployment.env` based on `deploy/env.example`. Set `SAAN_IMAGE=saan:a570071` and keep the environment private. Build the image at the assessed Git SHA. The PostgreSQL migration uses the image's generated Prisma client.

Docker setup guide · Windows Terminal displays the command file. D18 shows the separate recovery drill.

D18 · Windows Terminal showing the recorded Compose log. Both isolated databases became healthy. The recovered application reached healthy status after migration and restore.

D19 · Cloud SQL Operations recorded the policy update as finished at 13:35 ICT on 12 December. The settings persisted after reload. The next morning’s successful run appears in R07. Point-in-time recovery remains disabled. The local restore drill above used a separate backup.

**Controlled access.** Use the pinned URL on the cover for public checks. It does not issue synthetic sign-in codes. The default private UAT address now serves the follow-up build. Use the assessed commit locally to reproduce the original behavior. For protected demonstrations, the private environment requires IAP access and an allowlisted test identity. Keep access details in the private course channel. The local HTTP suite creates an isolated database and synthetic users, runs a temporary server on port 3201 and stops it after execution.

# E - Demonstration video

| Video information | Details |
| --- | --- |
| YouTube title | EN-021_P4 |
| Presenters | Suwiwat Sinsomboon and Supanut Sopha |
| Viewing link | Supplied privately through the course platform. |
| Running time | 3 min 39 s |
| Assessed release | `a5700714eb997ec01a5f980e4afae1b24ef8457e` · [Assessed Cloud Run deployment](https://final-a570071---saan-ejyiswz5ca-as.a.run.app/) · `saan-00025-daz` |

Both students present together. The screen demonstration uses synthetic accounts and simulated payments. The timestamps below link to checkpoints in the uploaded video. Parts A and D document server rejections. The revision is documented in D01 and D08. The video does not show a server rejection explicitly.

| Video timestamp | Demonstration |
| --- | --- |
| 00:12 | Both presenters introduce the project together. |
| 00:44 | The customer browses shrine listings and available filters. |
| 01:20 | My Shrines displays saved maintenance history for an existing shrine. |
| 01:40 | The customer compares offers of THB 2,593 and THB 9,999. |
| 01:56 | The resulting order shows a THB 778 deposit, calculated as 30% of the selected THB 2,593 quote and rounded to whole baht. |
| 02:33 | The provider views another order with a paid mock deposit of THB 300 and a balance of THB 700. |
| 02:54 | The customer opens a saved vow and its details. |
| 03:14 | The provider account opens its own empty vow journal. |

**Access checked on 12 December.** A fresh browser without a YouTube account played the unlisted video. The empty journal at 03:14 shows the account switch. See D23 on page 50 for a separate sign-in validation example. The explicit HTTP refusals and the rejected cancellation are documented in A17–A18 and D17.

## Frames from the submitted video

E01 · Both team members present together at the opening of the uploaded recording.

E02 · At approximately 01:39 the buyer compares THB 2,593 and THB 9,999. The first offer produces a rounded deposit of THB 778.

E03 · The provider sees an empty personal journal around 03:12. This observation alone does not establish how the server responds to a direct request for another account’s data.
