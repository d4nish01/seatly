# Local verification report

Run December 11, 2026 on Node.js 22.23.5 with Vitest 3.2.7.

| Check | Result |
| --- | --- |
| Backend automated tests | 211 passed across 8 files |
| Frontend automated tests | 20 passed in 1 file |
| Backend line / branch coverage | 86.42% / 86.42% |
| Backend function coverage | 97.22% |
| Backend TypeScript build | Passed |
| Frontend TypeScript and Vite build | Passed |

Chrome smoke test against a temporary file-backed SQLite database: created a local admin and sample catalogue, registered and signed in as a guest, searched for an event, booked two tickets, checked the booking appeared, cancelled it, and signed in as admin to open the event dashboard. Also checked the sign-in page at 390px without horizontal overflow. The five screenshots were captured from the running app and visually checked. The smoke test did not perform deployment or remote CI.

Re-run `npm run test:coverage` and `npm run build` from `backend/`, and `npm test` and `npm run build` from `frontend/`. See the root README for startup and administrator provisioning.
