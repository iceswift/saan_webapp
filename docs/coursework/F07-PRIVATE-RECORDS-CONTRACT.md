# F-07 private shrine and vow records

Issue #54, Sprint 3. FR-07 covers private records, BR-05 limits access to the record owner and NFR-01 covers private fields in denied responses. D2-F07-01 is the checkpoint demonstration.

| Surface | Interfaces and stored behavior |
| --- | --- |
| Shrine list, create and detail | `/shrines`, `/shrines/new` and `/shrines/[id]` use owner-scoped queries and `createShrine` / `deleteShrine`. The server derives ownership from the session. Creation requires a name, supported kind and area. Address, photo and installation date are optional. A completed installation can also create a linked shrine. Deletion removes its care logs and clears links from retained orders and service requests. The current shrine form registers and deletes records and has no general edit action. |
| Shrine care history | `addCareLog` and `deleteCareLog` require ownership of the parent shrine. The form records a title, calendar date and optional note/photo. A far-future date is rejected. |
| Vow list, create and detail | `/vows`, `/vows/new` and `/vows/[id]` use owner-scoped queries. `createVow` requires a place and offering promise, with optional wish, reminder and pin. `setVowStatus` accepts WAITING, GRANTED and FULFILLED. `setVowReminder` sets or clears the reminder and resets its delivery marker. `deleteVow` deletes the owner's row. |
| Vow pin | `setVowLocation` accepts a coordinate pair within the shared Thailand bounds or null to clear. Coordinates persist rounded to six decimals. A null pair in an existing row remains readable and can receive a pin. A rejected write preserves saved data. |
| Validation and errors | Date fields expect valid calendar dates in YYYY-MM-DD, persisted at Bangkok noon. The server returns a structured failure for invalid inputs and denied mutations. Private detail and list reads omit unauthorized rows. |

| AC | Executable verification on synthetic fixtures |
| --- | --- |
| F07-AC-01 | Create a vow without a pin, save a valid pin and reload the owner page. Assert the stored rounded coordinates and saved map link. Reject partial and out-of-range inputs, an unrelated read and write, and a signed-out update. Clear the pin and verify that place, wish and promise persist. |
| F07-AC-02 | Set and clear a reminder, change the vow status and delete the vow as owner. Deny the same mutations from an unrelated session. Read back the saved fields and ensure deletion removes the record from the owner list. |
| F07-AC-03 | Register and reopen a shrine, add and remove a care entry, deny reads and mutations from another session, then delete the shrine and verify that its attached care history is removed. |
| F07-AC-04 | Reject an impossible Bangkok calendar date for shrine installation, vow creation, reminder and care dates without writing changes. Verify a valid leap date where exercised. |

Run the production build and `node docs/coursework/check-http.mjs` against the local disposable SQLite fixture. Existing vow-location integration tests cover null coordinates, owner isolation and invalid coordinate shapes. Preserve the test version, real results, teammate review and candidate evidence. Attach captioned browser and deployed evidence for the selected slice before claiming it on the submitted candidate.
