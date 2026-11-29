# Saan — Deliverable 2 working report

Team Shrine seller · EN-021_P4 · Theme 4

Suwiwat Sinsomboon and Supanut Sopha

[Repository](https://github.com/iceswift/saan_webapp)

**Pending for submission** — Confirm both student IDs from Deliverable 1, the accepted Sprint 2 SHA, submitted main SHA/tag, application URL and serving revision. Insert PDF page numbers after layout.

## A — Sprint 1 continuity and changes

Deliverable 1 identifies 8984429 as the inspected baseline, 9377577 as the proposed Sprint 1 release and 4c55d7c as a browser rerun. **Pending #47** — Confirm the accepted Sprint 1 SHA and capture D2-S1-01 on the candidate. Show a customer ordering installation, paying the mock deposit, and re-opening the saved appointment after the shop confirms. Record owner and unrelated-account outcomes.

| Finding | Existing reference | Candidate evidence needed |
| --- | --- | --- |
| Lab 5 deployment | Issues #18–#22 | CI, commit and verified serving revision. |
| Lab 6 appointment status | A-06 and PR #46 | Check candidate ancestry and record the UAT retest. |
| Lab 7 booking lead time | PRs #43–#45 | Local L7-T02/T03/T05 results are in the #49 run. Record candidate regression and actual approval. |
| Course scope | Deliverable 1 and #53 | Record approved revisions and the Theme 4 reporting decision. |

## B — Sprint 2 contracts and completion

| Feature | Contract and local evidence | Assessment evidence pending |
| --- | --- | --- |
| F-05 request and quote comparison | D2-F05-01, F05-AC-01–04. [Contract](F05-REQUEST-QUOTE-CONTRACT.md) and [execution](F05-ISSUE-48-EVIDENCE.md). PR #60 approved by ikmie and merged into staging at c516ff7 at 01:15 ICT on 29 November. | Re-run on the submitted candidate. |
| F-05 quote acceptance | D2-F05-02, F05-AC-05–08. [Contract](F05-QUOTE-ACCEPTANCE-CONTRACT.md) and [execution](F05-ISSUE-49-EVIDENCE.md). | Peer review, integrated release and candidate verification. |
| F-06 delivery and mock settlement | #50. Confirmed → work done → buyer confirms and settles → completed. | Full contract and STS, persisted state/event/ledger checks, and reviewed change history. |
| F-06 cancellation, messaging and review | #51–#52. | Full contracts and STS, executed normal and denied actions, and review. |

Selected demo 1 uses a Bangkok repair request and competing quotes. The buyer chooses a saved quote, re-opens the order and compares the amount and state to persisted records. Include an unrelated actor's structured denial and red/green evidence. The #49 record contains local HTTP and database results. **Pending** — Add captioned browser views on the assessed SHA and two actual test excerpts for domain behavior and access control. Demo 2 covers F-06 delivery and settlement. **Pending #50** — Add transition, ledger, and rejection evidence. Include two Issue/PR review and integration chains with dates and versions.

## C — Sprint 3 progress and finish plan

| Scope | Acceptance to document and execute | Owner / target |
| --- | --- | --- |
| F-07 private shrine and vow records (#54) | Save and reload a synthetic vow location. Reject out-of-bounds coordinates and unrelated reads/writes. Verify legacy records and remaining lifecycle. **Pending** full contract and candidate demo. | Suwiwat / checkpoint slice, remaining by 3 Dec |
| F-08 shop discovery (#55) | Public profile and approximate map pin without private fields. Check keyboard, both themes, 325 CSS px at normal and large text, and 44 CSS px targets. **Pending** full contract and measurements. | Supanut / 5 Dec |
| F-09 oversight and operations (#56) | Admin authorization, reconciliation and isolated restore. Compare row counts and upload hashes and reject an occupied target. **Pending** full contract and results. | Suwiwat / 7 Dec |

#59 tracks remaining defects, independent UAT retests, final video and release by 13 December. #61 tracks the stretch item for the English customer journey.

## D — Requirements, design and traceability

Saan serves customers who browse verified shops, order services, compare quotes and manage private shrine and vow records. Providers quote and operate their jobs. Administrators oversee providers and operations. The assessed environment uses synthetic records and simulated payments.

The Next.js App Router calls session-backed Server Actions and server queries. Zod validates inputs. Prisma stores customer-owned requests, provider-owned quotes, and linked orders. A request/provider pair identifies one quote. A unique request link identifies one converted order. The request row serializes acceptance, closure and quote writes. The order and item store the accepted quote price. The quote dispositions, order, item, event and optional shop notice commit together. SQLite is used for the local runs below. Deployment uses PostgreSQL.

| Baseline requirement | Feature and sprint | Verification and status |
| --- | --- | --- |
| FR-01, BR-06 | F-01, S1 | AC-01–03 / TEST-01–03 in Deliverable 1. Candidate pending. |
| FR-02, BR-01 | F-02, S1 | AC-04 and CQ-01/02. Candidate pending. |
| FR-03, BR-01/02/05 | F-03, S1 | AC-05–07, HTTP-04/05/06/10/11/12 and L7-T03. Local #49 execution. Candidate pending. |
| FR-04, BR-03/04/05, NFR-02 | F-04, S1 | AC-08–12, HTTP-07/08 and L7-T05. Local #49 execution. Candidate pending. |
| FR-05, BR-01/04/05, NFR-01 | F-05, S2 | D2-F05-01/02, F05-AC-01–08 in docs/coursework/check-http.mjs. Local #48/#49 records. Candidate pending. |
| FR-06, BR-04/05 | F-06, S2 | D2-F06-01–04. Pending contract and execution links. |
| FR-07, BR-05 | F-07, S3 | D2-F07-01. Candidate pending. |
| FR-08, BR-05, NFR-03 | F-08, S3 | Public projection and layout measurements. Pending. |
| FR-09, BR-04/05, NFR-01/05 | F-09, S3 | Admin access and recovery drill. Pending. |
| NFR-04 | S1 and each release | Reproducible synthetic setup, build and test record. Candidate pending. |

**Pending** — Incorporate the complete current SRS and System-Level SDS from the baseline and verified changes. Embed system/data diagrams, exact per-AC test results, and approved scope decisions. Add remaining full feature contracts.

## E — Integrated release and reproduction

Run npm ci, configure an isolated DATABASE_URL and PAYMENT_PROVIDER=mock, generate the Prisma client, and run repository build and test commands. After building, node docs/coursework/check-http.mjs uses a loopback server with disposable SQLite data.

**Pending #57/#58** — Record successful and failed regression counts on the submitted SHA, verified GCP serving revision, post-deploy critical journey and readback, exact tested Docker/migration/seed/deploy commands, known defects and readiness decision. Export and verify the final PDF after the evidence and submission metadata are complete.
