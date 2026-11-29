# Theme 4 catalog and finance verification

29 November 2026 ICT · [Issue #53](https://github.com/iceswift/saan_webapp/issues/53)

The Group Work Specification v1, p. 6, lists catalog management, order creation, order lifecycle, simulated payment status and order/sales summaries. This run verifies catalog maintenance and identifies the reporting functionality the current provider app covers. The working report links the separate order lifecycle and payment runs.

| Check | Observed result |
| --- | --- |
| D2-T4-01 · Catalog management | The shop owner created a product at THB 2,490 and edited its name and price to THB 2,890. The owner and public detail views reflected the update. Signed-out users, a customer and another shop could not change the saved record. Deactivation hid the public detail. An earlier order preserved its THB 2,490 item price and THB 2,590 total. |
| D2-T4-02A · Existing provider finance | Five synthetic orders across two shops exercised fully paid completed work, a successful mock payout, a cancelled order and work in progress. The two shops' outstanding payout summaries increased by THB 2,400 and THB 3,600 respectively. Successful payout totals increased by THB 1,300 and THB 0. Neither shop's finance response exposed the other shop's seeded order codes. |

The provider order detail shows an individual order's breakdown. The finance page shows paid, refunded and payable amounts per order, the outstanding payout for completed work and successful payouts in the displayed set. The finance query uses up to 100 eligible orders for the authenticated shop, ordered by most recently updated. Eligibility includes completed or cancelled orders and orders with money operations. Figures came from synthetic mock fixtures.

## Sprint 3 monthly sales summary

The review branch adds a monthly selector and three totals to the existing shop finance page. The Bangkok calendar month uses an inclusive start and an exclusive end on the order creation timestamp. The page counts all orders placed in the month, counts orders whose current state is `COMPLETED`, and sums the saved order total for those completed orders before fees. The grouped query uses the authenticated shop owner and covers the full selected month independently of the 100 settlement rows. Cancelled or incomplete orders contribute only to the overall order count. The other shop's data and a caller-supplied provider ID cannot change the summary.

D2-T4-02B seeds both sides of November 2025 Bangkok midnight and verifies three orders, two completed, THB 5,300 for Shop A. Shop B sees one completed order and THB 700, even with a foreign provider ID in the query. The previous and following Bangkok months contain THB 900 and THB 1,200 for Shop A. A customer receives no shop sales data. The team's acceptance of this definition and a repeat on the deployed candidate remain pending.

## Run record

Application build from `a9d4cbd`. The tested application, Prisma schema, dependencies and Next config match `45163ee` and the rebased review branch. Test harness run on `75184c37f5798441d0ce60b0e222f288c63b6d5c` before rebase. The harness used a fresh isolated SQLite fixture and a loopback production server with mock payments. Overall result was 38 passed, 0 failed, 0 skipped.

Run these from the repository root.

```powershell
npm ci
npm run build -- --webpack
node docs/coursework/check-http.mjs
```
