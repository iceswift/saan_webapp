# Customer language support · Issue #61

The bilingual slice covers `/browse`, `/products/[id]`, `/login`, `/request/new` and `/requests/[id]`. The existing routes, links, query parameters and sign-in return path remain canonical. English applies to Saan interface copy, built-in categories, dates and THB amounts. Product names, shop copy, addresses and other authored content retain their entered language.

Thai is the default. The language button stores an allowlisted `th` or `en` preference in a first-party cookie for one year. The server renders covered URLs in the selected language on direct visits. The client applies the matching document language when navigating between covered and Thai-only routes. Unknown or missing preferences render Thai. The switch works before sign-in and persists after sign-in. It does not alter the session, database or request payloads.

| Check | Expected outcome |
| --- | --- |
| F61-AC-01 | Switch on browse with active filters. The current page, filter selection and subsequent covered routes keep the selected language. Reload and direct navigation use the same language and document marker. |
| F61-AC-02 | Run browse, product detail, sign-in return, request entry and quote comparison in both languages. Verify labels, validation, dates and THB formatting. Authored text and saved data keep their original values. |
| F61-AC-03 | Check 325 CSS px in both languages. Confirm existing owner isolation and direct-link behavior. Link to a Thai-only route, then return to a covered route and confirm the preference persists. |

The provider and admin workspaces, payment and order detail, and the rest of the customer app remain Thai. Live candidate and teammate acceptance are recorded separately from the local run.

## Review build verification

The production build at `482f40a07458b342ff0bfb8b8683a8be82ee0b68` passed the local HTTP action run and 14 Chrome checkpoints at 325 CSS px. The browser switched languages with filters active, reloaded, followed a product link, signed in through the requested return path, submitted a request, and rendered a saved comparison in both languages. It measured 325 px of document width in all 14 checkpoints. The English comparison displayed THB 2,593 and THB 3,491, the Gregorian date and unchanged Thai authored text. The Thai comparison displayed ฿2,593 and ฿3,491. Navigation outside the supported routes restored Thai, and going back restored the saved English preference. [Measurements](evidence/sprint-3-review/f61-browser.json) · [English comparison](evidence/sprint-3-review/f61-quotes-en-325.png) · [Thai comparison](evidence/sprint-3-review/f61-quotes-th-325.png)
