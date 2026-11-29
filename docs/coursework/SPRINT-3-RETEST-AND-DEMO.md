# Sprint 3 independent retest and video plan

Team Shrine seller · EN-021_P4 · [Issue #59](https://github.com/iceswift/saan_webapp/issues/59)

Use the final candidate and synthetic accounts in an approved test environment. Keep the tester's name, ICT time, full commit SHA, environment or served revision, observed result and evidence link on each run. Mark unrun checks Blocked or Pending and give the reason. The independent tester records the result from their own session.

## Retest queue

| Priority and planned owner | Check and expected observation | Evidence to retain |
| --- | --- | --- |
| P0 · Independent tester, to confirm with Quevo | A-06 / FR-04 / AC-09. Re-open a confirmed installation order as the buyer after provider confirmation. The status line and timeline display the saved Bangkok appointment. An unrelated account cannot open the order. | Buyer screenshots after reload, observed appointment compared with the fixture, and denial result. Label any Lab 6 controlled-branch retest with its separate SHA. |
| P0 · Suwiwat, independent tester to confirm | F-05 and F-06. Compare two repair quotes, accept one, record the deposit and balance in mock mode, and reopen the completed order. Confirm the selected shop, both amounts and final state. | Screens before acceptance, after mock settlement and after reload. Retain the order event and payment readback. |
| P0 · Suwiwat, independent tester to confirm | F-07. Save, reopen and clear a private vow location. Check that a distinct customer cannot read or change it. | Owner save/readback/clear results and unrelated response. Use synthetic coordinates in screenshots. |
| P0 · Supanut | F-08. Recheck a verified shop in the directory, a verified shop without a pin and a pending shop. Measure the narrow layout and use keyboard navigation. | Directory and shop detail, privacy observations, viewport and focus measurements. Pending #55 evidence. |
| P0 · Suwiwat | F-09. Repeat admin authorization and finance/ops queue selection on the candidate. Keep the restore drill tied to its tested image and isolated environment. | Candidate role/queue results and exact restore evidence. Pending review in PR #71. |
| P0 · Supanut and Suwiwat | Theme 4 reporting scope. Record the requirement decision and add a retest if it changes the assessed work. | Issue #53 decision with links to the tested catalog and finance behavior. |

By 8 December ICT, record each remaining defect or pending case with its severity, owner and target date in #59. Use 8–11 December for focused retests around exams. Assign the independent tester once availability is confirmed. Keep the latest successful internal run as supporting evidence when an independent retest remains unavailable.

Use one row per actual execution.

| Check | Tester | Time ICT | Full SHA and environment | Status | Observed result and evidence |
| --- | --- | --- | --- | --- | --- |
| Pending independent run | Pending | Pending | Pending candidate | Pending | — |

## Video sequence

1. Identify Saan, the team, candidate SHA and deployment environment. Explain that the demo uses synthetic data and mock payments.
2. Show Sprint 1 continuity. A customer places an installation order, pays the mock deposit and reloads the scheduled date after provider confirmation.
3. Show Sprint 2 quote comparison and acceptance. Use a second request so the quote path and direct-install path can be traced separately. Pause on the chosen quote and resulting order total.
4. Show Sprint 2 fulfillment and settlement. Capture delivery, customer acceptance, mock balance and the completed order with the saved totals.
5. Show Sprint 3 private records and shop discovery. Reopen a saved vow as its owner. Show a verified shop with a business address or pin and the list fallback when a pin is absent. Include the admin journal briefly if F-09 is accepted.
6. Close on the tested commit, known gaps and the evidence links. Use captions or timestamps to map the recorded scenes to the corresponding AC and test IDs. Crop credentials and browser account details.

A short local rehearsal recorded the calendar continuity, quote readback, completed repair and a persisted private vow pin. [Readback details and captioned frames](D2-MAIN-LOCAL-BROWSER-EVIDENCE.md)

## Freeze and package

By 12 December ICT, record the approved main SHA/tag, review and CI links, Cloud Run serving revision and post-deploy readback after a critical mock journey. Confirm the submitted report and video refer to that revision. By 13 December, capture any unresolved findings in #59 with impact and owner, verify the report links and PDF page numbers, and record the video link and access settings.
