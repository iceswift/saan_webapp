# Deliverable 2 main checkpoint · local browser readback

29 November 2026 ICT. The isolated production build used staged application source `a9d4cbd86a7444264740152adc2df0153ed81b64`. A Git tree comparison verified that `src`, `prisma`, the dependency manifests and the Next.js configuration match approved main checkpoint `6683bc9bb4affd7b9c8e9ba0bfe46b33bd0f1bf0`. Chrome/Playwright used the disposable SQLite fixture populated during the earlier HTTP run and a synthetic buyer. Cloud Run verification has its own run record.

| Check | Local browser observation |
| --- | --- |
| Sprint 1 continuity | Reopened a confirmed installation, SN-520708. The appointment was shown on the buyer page and corresponded to 30 November 2026 at 10:00 ICT in the fixture. [Screen 1](evidence/d2-main-local/01-install-appointment.png) |
| F05-AC-05 · quote conversion | Reopened the request after choosing a shop. The chosen THB 2,593 quote and the declined THB 3,491 quote remained visible with their saved states. [Screen 2](evidence/d2-main-local/02-quote-readback.png) |
| F06-AC-02 · delivery and settlement | Reopened completed repair SN-276065. The browser showed THB 2,593 total, THB 778 deposit and THB 1,815 balance. The isolated database held exactly those two paid records. [Screen 3](evidence/d2-main-local/03-settlement-readback.png) |
| F07-AC-01 · private vow pin | Created a new synthetic vow in the browser, placed a pin with Enter, saved and reloaded. The directions link remained visible after reload. SQLite held the saved coordinates 13.756393, 100.5019. [Screen 4](evidence/d2-main-local/04-vow-pin-reloaded.png) |

The local rehearsal video captures these same browser views after sign-in and has no audio. Final recording and candidate UAT remain in #59. Test credentials and sign-in codes are outside the media.
