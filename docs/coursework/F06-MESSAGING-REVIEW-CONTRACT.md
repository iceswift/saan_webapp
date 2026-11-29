# F-06 order messages and completed-order review

Issue #52. FR-06 covers communication and reviews. BR-04 covers duplicate review prevention, BR-05 covers participants, and NFR-01 covers private response fields.

| Interface | Rules and persistence |
| --- | --- |
| Order chat | Buyer and assigned shop detail pages load stored messages and sender roles. The authenticated `sendOrderMessage` action accepts an order ID, text up to 1,000 characters and an optional allowed upload URL. Trim whitespace and require text or an attachment. The order owner, assigned shop account and administrator can send on a non-cancelled order. Client input does not select the sender. Persist an OrderMessage with the session user and notify the other authorized participants when enabled. |
| Order review | The customer detail page offers the form after receipt. `submitReview` accepts an order ID, integer rating 1–5, optional trimmed comment up to 500 characters and up to four allowed image URLs. Only the order owner can create one review, and the order must be COMPLETED. A unique order link and the order transaction serialize duplicate attempts. The transaction persists the review and the optional provider notice together. |
| Read boundaries | Existing customer and provider order views include authorized chat and review details. Preserve historical messages after cancellation and reject new posts to that order. Responses sent to unrelated users omit the private content. |

| Test and AC | Executable verification |
| --- | --- |
| D2-F06-03 / F06-AC-07 | Post buyer, assigned shop and admin messages in separate sessions. Confirm stored sender/body, notification recipients and fresh reads by the buyer and shop. Deny signed-out, unrelated customer, foreign provider and whitespace-only messages and verify no extra rows. Cancel an unpaid order that already has a message. Retain history and reject further posts. |
| D2-F06-04 / F06-AC-08 | Reject an early review and invalid rating. Complete an order through mock settlement. Reject a signed-out user, a foreign customer, the assigned shop and an admin. Race two reviews by the owner, verify one saved review and one shop notice, and reject a subsequent repeat. Confirm stored comment shows on buyer and shop reload and is absent from an unrelated read. |

Run `node docs/coursework/check-http.mjs` against the built application with synthetic sessions and disposable SQLite. Retain actual version and outcomes, peer review, integration and candidate evidence. The existing review integration suite also checks rollback when notification insertion fails.
