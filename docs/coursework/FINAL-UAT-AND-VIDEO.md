# Saan final UAT and demonstration handoff

CPE 334 · EN-021_P4 · Suwiwat Sinsomboon and Supanut Sopha · [Final verification issue #59](https://github.com/iceswift/saan_webapp/issues/59)

This handoff follows Final Project Delivery v1, sections 3.4, 3.5 and 4. The overview mentions ten minutes. The specific Part E rubric gives a **four-minute maximum**, so the recording plan targets **3:45**. The joint demonstration is available on YouTube (3 min 39 s). Quevo returned its seven-case execution report on 13 December. The report identifies a570071. The follow-up deployment has separate team verification only.

## Release and access

| Item | Version or location |
| --- | --- |
| Current submission candidate | `a5700714eb997ec01a5f980e4afae1b24ef8457e` on `main`, from [reviewed PR #77](https://github.com/iceswift/saan_webapp/pull/77) |
| Public deployment | `saan-00025-daz` · [serving app](https://final-a570071---saan-ejyiswz5ca-as.a.run.app/) · [CI/deployment run](https://github.com/iceswift/saan_webapp/actions/runs/46290597336) |
| Original Quevo run | `saan-uat-s3-a570071` on 13 December before the update |
| Current private retest | `saan-uat-q13-1a2d7ad` · private Final UAT with Google Cloud IAP and a separate test database |
| Image digest for the assessed release and original Quevo run only | `sha256:54161c40d621dccf7c1296b3d76b7ab02e3ff2f2c56314d5f76805bf43fe3ca7` |

Before the session, the team confirms that the tester can reach the private UAT URL and provides the synthetic sign-in details privately. Use separate browser profiles or isolated contexts for the buyer, shops and unrelated account. Before entering test data, verify the private UAT hostname and the test-mode banner. Use mock payment throughout and avoid showing sign-in codes, headers, cookies, account details or access tokens in evidence. If the team deploys a fix, reconfirm the public and private version mapping before testing again.

The [deployment record](../DEPLOYMENT-STATUS.md) documents a team run on this image, including synthetic order `SN-595681` and a saved vow pin. Use that record to prepare fixtures. Independent results must come from the reviewer's own session. Historical Lab 6 results remain associated with their recorded versions.

## Independent test script

**Fixtures.** Use one buyer, one unrelated buyer, two verified shops that cover the same repair area, a verified installation shop with an available product and dates, and a clearly labeled test address. Create one run prefix such as `FINAL-UAT-YYYYMMDD-HHMM` and use it in the synthetic request, shrine and vow names. Before changing the installation shop's lead time, capture its original setting, coordinate with anyone using that account, and restore it afterward. For guided review across roles, the independent tester should still operate the browser and record their own observations.

| ID and priority | How to execute | Expected observation and evidence |
| --- | --- | --- |
| `FIN-UAT-01` · P0 · Lab 6 `A-06`, `AC-09` | Buyer opens `SN-595681` or a newly agreed confirmed fixture in **งานของฉัน**. Record the appointment and stored amounts after a full reload. | The status card and timeline show the scheduled date/time and the same amounts. For `SN-595681`, the team fixture showed 29 November 2026 at 09:00 Bangkok time, THB 1,000 total and THB 300 mock deposit. Save the appointment and amounts in a frame with the order code. |
| `FIN-UAT-02` · P0 · `BR-02`, `AC-06`, `L7-T03` | Use a verified shop with a one-day booking lead time. Buyer selects an otherwise available `D+1` Bangkok date and leaves the review step open. In another session the owning shop raises the lead time to three days in its shop profile. Submit the already-open checkout. Refresh and try an available `D+3` or later date with the same fixture. | The stale submission shows the server rejection and adds no order. The refreshed checkout accepts an eligible date. Capture the rejection, order counts before and after the denial and the successful order's persisted preference. Compare authoritative order, item and event counts in the team's server-side evidence when available. |
| `FIN-UAT-03` · P0 · `F05-AC-01/02/05`, `F06-AC-02` | Buyer submits a repair request. Two eligible shops quote distinct saved prices such as THB 2,593 and 3,491. Buyer reloads the request, compares and accepts the THB 2,593 quote. On the linked order the buyer records a mock deposit, the owning shop confirms and marks the job done, and the buyer confirms receipt with mock balance payment. | The accepted order keeps the selected quote's THB 2,593 total. Deposit rounds to THB 778 and balance is THB 1,815. The selected quote and final order persist on reload. Capture comparison, accepted order, completed order and payment readback. If the environment lacks a second eligible shop or mock payments, record that case as blocked and ask the team which fixture to use. |
| `FIN-UAT-04` · P0 · `BR-05`, `NFR-01`, `F05-AC-03` | Open the synthetic order and repair request URLs as the owner first. Reopen each URL from an unrelated buyer context. Open the confirmed order's calendar endpoint at `/orders/<id>/calendar` as the owner, as the unrelated buyer and while signed out of Saan but authenticated to IAP. | The unrelated session sees no private order or request data. The calendar endpoint returns `200` and downloads an appointment for the owner, `404` for the unrelated buyer and `401` without a Saan session. Capture the response status and a sanitized body for denials. Omit request headers and crop the IAP sign-in details. |
| `FIN-UAT-05` · P0 · `F07-AC-01` | Buyer creates a vow with a synthetic title, adds a pin and reloads the detail page. As the unrelated buyer, open the copied detail path. Return to the owner session, clear the pin and reload again. | Owner's pin link opens the expected directions target after the first reload. Unrelated buyer cannot read the vow. The owner's cleared pin stays cleared and the title and promise persist. Record the pin state before and after. |
| `FIN-UAT-06` · P1 · `F08`, `F61-AC-01/03` | Use keyboard only in the shop directory at 325 CSS px with large text. Find a verified shop with a public pin and another verified shop without one. Return to Browse, apply a filter, switch to English, reload and open a product. | Both shop records are reachable by keyboard, the narrow layout keeps focused controls visible, and the shop without a pin remains in the list. Browse keeps the filter and English persists across refresh and supported routes. The entered shop/product names remain as authored. Save the focused control and viewport measurement. |
| `FIN-UAT-07` · P1 · `F09-AC-02` | With an approved synthetic admin and preseeded mock exceptions, compare the finance history and operations queue with the fixture list. Repeat both visits as the buyer. Skip the admin portion if the approved account or fixtures are unavailable and note exactly what you could run. | Reconciliation exceptions appear in the operations queue. The finance history shows the stored amounts/statuses. The buyer sees neither the queue nor any private financial references. Capture redacted screenshots or a sanitized response from each verified role. |

Durability is a separate, team-operated Part D check. Before an approved restart or redeployment in private UAT, retain a synthetic order and vow ID and expected values. Capture the operation, old/new revision, matching digest or exact tested version, and a fresh owner session reading back both records afterward. A browser refresh alone verifies readback within the running release. Record the infrastructure event as well before claiming restart or redeployment evidence.

### Tester return sheet

Use `PASS`, `FAIL`, `BLOCKED` or `NOT RUN`. Give the actual visible result, including values when useful. Keep failed attempts and record re-tests on separate rows. Store private screenshots through the team handoff. Add only redacted evidence references to the assessment report.

| Case | Independent tester and team | Completed at ICT | Full SHA, revision, browser/device | Fixture IDs and expected result | Actual result and status | Redacted evidence ID, defect and retest SHA |
| --- | --- | --- | --- | --- | --- | --- |
| `FIN-UAT-01` | | | | | | |
| `FIN-UAT-02` | | | | | | |
| `FIN-UAT-03` | | | | | | |
| `FIN-UAT-04` | | | | | | |
| `FIN-UAT-05` | | | | | | |
| `FIN-UAT-06` | | | | | | |
| `FIN-UAT-07` | | | | | | |

If a case fails, record repeatable steps, impact, severity and which release was affected. Use blocker for a critical action the tester cannot complete or a private-data leak. Set these results alongside the final regression evidence in Part D. [Earlier Lab 6 and continuity references](reviews/supanut/deliverable-2-part-a/PART-A-HANDOFF-EN.md) · [Lab 7 red/green verification](../labs/lab-07/verification-record.md)

## Delivery

The private course submission includes the video link, the timing index and the evidence plates.
