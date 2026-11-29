# Issue #54 evidence for Deliverable 2

Report Parts C and D. D2-F07-01, F07-AC-01–04. FR-07, BR-05, NFR-01. Executed 29 November 2026 ICT on Node 22.17.0 with a real built application, separate synthetic sessions and isolated SQLite.

## Contract, red run and correction

Contract and STS were recorded in 625d87f.
Harness c547cf32aac00285638bbcdc9f474b35bda5b789 ran the unchanged application built on staging c516ff7. F07-AC-01–03 passed. F07-AC-04 failed at the first invalid-date assertion. The createShrine action accepted 2025-02-29.

    FAIL createShrine must reject 2025-02-29
    true !== false

Application b2e1977d00eac1435e7eacd1d85fad3d4fcac66a uses calendar-aware validation for optional shrine/vow dates, vow reminders and care-log dates. The four invalid-date attempts left stored data unchanged. A valid leap date was accepted in the lifecycle cases.

## Results and selected program demonstration

    {"test":"F07-AC-01","vowId":"cmx1b18kf001uieg8voohdkxr","saved":[13.756123,100.501235],"invalidAndForeignPreservedPin":true,"cleared":[null,null]}
    PASS F07-AC-01 private vow pin persists, validates, and clears
    PASS F07-AC-02 owner controls vow status, reminder and deletion
    PASS F07-AC-03 shrine and care history are scoped to the owner
    PASS F07-AC-04 invalid calendar dates do not write personal records
    RESULT 24 passed, 0 failed, 0 skipped

The owner created a vow without a pin and later saved one. A fresh page request included the rounded coordinates and map link. The unrelated list and detail responses omitted the place, wish, promise and coordinate values. Unauthorized writes and invalid inputs did not change the row. The owner then cleared the pin while preserving the text.

For the candidate demo, capture the legacy/no-pin view, the saved owner view after a reload, the denied update from a second account and the paired database comparison. Use the candidate run to supply the actual IDs and results.

## Commands and remaining evidence

    node node_modules/next/dist/bin/next build --webpack
    node docs/coursework/check-http.mjs
    npm run test:integration
    node node_modules/eslint/bin/eslint.js docs/coursework/check-http.mjs src/server/actions/customer.ts src/server/actions/extras.ts

Build and lint passed. SQLite integration passed 69, failed 0, skipped 0. HTTP passed 24, failed 0, skipped 0.

**Pending** — Teammate review, integration, and candidate verification with captioned browser screenshots and post-deploy readback. Record the resulting integration and release versions in the main report.
