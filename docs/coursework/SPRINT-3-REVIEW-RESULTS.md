# Sprint 3 consolidated review results

29 November 2026 ICT · application and HTTP harness `482f40a07458b342ff0bfb8b8683a8be82ee0b68`

The review branch brings together the original F-08, F-09, Theme 4 and retest PRs with the implemented monthly sales summary, keyboard corrections and Thai/English customer journey. The assessed Deliverable 2 main checkpoint is `6683bc9bb4affd7b9c8e9ba0bfe46b33bd0f1bf0`. Its separate Cloud Run release is tracked in the [existing workflow](https://github.com/iceswift/saan_webapp/actions/runs/46249941319).

| Check | Actual review build result |
| --- | --- |
| Production build and type checking | Next.js 16.4.5 Turbopack build completed and TypeScript passed. |
| Lint | Repository ESLint passed. |
| Unit/security and integration | 34/34 unit/security and 69/69 integration passed with zero failures and skips. |
| Built HTTP | 42/42 passed with zero failures or skips, including sales boundaries, bilingual quote actions and F-09 permissions. [Structured results](evidence/sprint-3-review/http-482f40a.json) |
| F-08 keyboard and width | The focused area chip was fully visible in four theme/text settings at 325 CSS px. Directory and browse measured 325 px in eight route/theme/text combinations. [Evidence](F08-KEYBOARD-EVIDENCE.md) |
| F-09 recovery | The earlier isolated PostgreSQL 16 drill refused occupied destinations and reproduced matching row counts and upload digest. [Exact recovery build and run](F09-ISSUE-56-EVIDENCE.md) |
| Theme 4 monthly settlement context | Calendar-month sales counts and completed-order value matched both shops independently, including fixtures on both sides of midnight ICT. [Reporting rules and evidence](THEME-4-ISSUE-53-EVIDENCE.md) |
| Thai/English | Fourteen browser checkpoints at 325 CSS px passed. The saved submit/quote path retained amounts, original shop/buyer wording, and role isolation. [Contract and evidence](F61-CUSTOMER-LANGUAGE-CONTRACT.md) |

Use a production build and disposable data.

```powershell
npm ci
npm run build
npm run lint
npm run test:unit
npm run test:integration
node docs/coursework/check-http.mjs
```

The checkouts used synthetic data and simulated payments. The remaining release record requires independent review, independent UAT on the final candidate, the approved main revision and Cloud Run readback, the independently accepted boundary/tag and the final demo video. [Retest and video plan](SPRINT-3-RETEST-AND-DEMO.md)
