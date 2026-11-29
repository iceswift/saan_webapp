# F-06 delivery and simulated balance settlement

Issue #50, test plan D2-F06-01. FR-06 covers customer work tracking. BR-04 covers repeated transitions, BR-05 covers order participation, and NFR-01 covers private responses. Scope is the existing `mock` payment environment. Cancellation, messaging and review have separate acceptance criteria in #51–#52.

| Starting state | Authorized action | Persistent outcome |
| --- | --- | --- |
| CONFIRMED | Owning verified shop sends `markOrderDone` with order ID and optional validated photo URL. | DONE with a provider event and a customer notice if enabled. |
| DONE | Order owner sends `confirmCompletion` with order ID and payment method. | The server pays the difference between the stored total and paid amounts. With a positive balance, one succeeded money operation in satang and one paid BALANCE row in baht record the same mock authorization. Completion writes COMPLETED, a customer event and an optional shop notice. |
| COMPLETED | Order owner retries completion. | Success with the same payment, journal and event state. |
| Any other state or actor | Submit a premature transition, or use an unrelated actor. | Structured denial with the protected records unchanged. |

The existing provider order page and customer detail page are the UI boundaries. The two existing Server Actions return the standard structured result. Prisma persists the order, event, notification, payment and money journal. Completed direct installations also link one owned shrine. Completion of a repair request does not create a new shrine. The existing service handles zero balances and pending gateway outcomes. This contract's selected demonstration uses a positive balance in mock mode.

| AC | Setup and verification |
| --- | --- |
| F06-AC-01 | Create a repair request, submit and accept a stored quote, pay the deposit and confirm as the assigned shop. Reject signed-out, foreign or premature delivery/settlement as applicable. Compare persisted order, event, notification and financial state before and after denial. |
| F06-AC-02 | Deliver as the owning shop and reload as the buyer. Race two buyer completion submissions, verify one paid balance and one succeeded journal row, then retry and verify identical persisted state. Check the resulting buyer view and ownership restriction. |
| F06-AC-03 | Complete an existing direct installation after its deposit and appointment. Verify one linked customer-owned shrine, a matching payment journal, and repeated receipt without duplicate writes. |

Run the built HTTP harness with synthetic sessions and an isolated SQLite database. Record the tested SHA and outcomes, peer review, candidate screenshots and deployment checks. The payment integration suite provides additional service-level evidence.
