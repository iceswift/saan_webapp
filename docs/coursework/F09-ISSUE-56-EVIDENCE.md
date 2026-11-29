# F-09 oversight and recovery evidence

Issue #56, Deliverable 2 Parts C, D and E. F09-AC-01–03 map to FR-09, BR-04, BR-05, NFR-01 and NFR-05. Acceptance and the planned checks are in the [working report](DELIVERABLE-2-WORKING-REPORT.md).

The application and Dockerfile came from staging SHA `45163ee06f48953d4fb56a385fe54a5f385bd626`. Its application and dependency files match the built HTTP baseline `a9d4cbd86a7444264740152adc2df0153ed81b64`. The extended HTTP harness ran at `1258fc7c020f4b6202f7a248de19bb004cf857ef`. The recovery drill ran on 29 November 2026 ICT using Docker Desktop and WSL Ubuntu, with isolated PostgreSQL 16 projects.

| Check | Result and observations |
| --- | --- |
| F09-AC-01 | PASS. A synthetic admin approved an existing pending shop. The provider became VERIFIED, the shop received one status notice, and its authenticated page exposed the new state. Signed-out, buyer and provider attempts were denied. Invalid status was denied. The denied attempts left the saved provider and notifications unchanged. |
| F09-AC-02 | PASS. The operational queue included ACTION_REQUIRED at THB 330, UNKNOWN at THB 410 and an aged PENDING at THB 470. A fresh PENDING at THB 490 and SUCCEEDED at THB 330 remained visible in finance history. Finance rendered the amounts and statuses from the isolated mock journal. Ordinary role responses redirected without the order codes or financial references. Reading the pages preserved the journal. |
| F09-AC-03 | PASS. The existing scripts refused both an occupied database and a target with an upload sentinel. The source snapshot stayed unchanged and the occupied-upload attempt left the target database empty. All four bundle checksums passed. A fresh target restored two users and one record each for Provider, Order, Payment, MoneyOperation and OrderEvent. The appointment and totals matched, and the restored app returned a healthy DB check and the same image bytes over HTTP. |

## Execution record

The HTTP run used `node docs/coursework/check-http.mjs` with real built Server Actions, synthetic sessions and disposable SQLite data. It passed 38 of 38 cases with zero failures and skips. Targeted ESLint passed. Docker build passed with image ID `sha256:197d5660b2a18de4ba78151a6d454bb37e9c88f6ff1b6a34d8e07a43b3d97aad`.

    PASS F09-AC-01 approval is admin-only and reaches the shop
    PASS F09-AC-02 admin operations reconcile mock journal and protect private views
    RESULT 38 passed, 0 failed, 0 skipped
    Target database is not empty; refusing restore
    Target uploads must be empty
    database.dump: OK
    uploads.tar.gz: OK
    images.json: OK
    manifest.txt: OK
    SN-560003|CONFIRMED|1100|330|2030-01-02 02:00:00
    PASS restored app health and HTTP upload hash
    PASS F09-AC-03 isolated backup and restore

## Recovery reproduction

1. Build the repository image at the application SHA using `docker build --tag saan:f09-45163ee .`. Prepare two local Compose projects with separate scratch data directories, local-only services and generated test credentials. Copy the compose and backup/restore scripts into each scratch project and set its project name explicitly.
2. Start only PostgreSQL for each project using `sh compose.sh up -d --wait db`. In the source, run `sh compose.sh run --rm --no-deps -T app node node_modules/prisma/build/index.js migrate deploy --schema prisma/postgresql/schema.prisma`. Seed synthetic users, a verified shop, a confirmed repair order, a paid mock deposit, one money operation and one event. Put a disposable PNG in the source upload directory. Capture the row snapshot and file SHA-256.
3. Execute `sh backup.sh /absolute/scratch/bundles` in the source. Try `RESTORE_EMPTY_STACK=yes sh restore.sh /absolute/scratch/bundles/BUNDLE` against occupied targets first, then the empty target. Compare the same row counts and appointment, and verify the restored upload.
4. Start the recovered app via `sh compose.sh up -d --wait app`. From inside that container, fetch `http://127.0.0.1:3000/api/health` and the sample `/api/files/` path. The restored upload SHA-256 was `22056e41cc4106ac582c0cc793e17b2b138ad590685718c387c4d091ae8fa75d` on disk and over HTTP. Compose teardown left no drill containers or networks.

**Pending** — Peer review and final Sprint 3 acceptance. This recovery drill used local synthetic data and a dedicated temporary Compose setup. Cloud Run and the home installation were outside the drill scope.
