# Stammbaum review fixes

Source: parent repository `STAMMBAUM_REVIEW.md`, reviewed 6 November 2026 at `c24810e`.
Scope: this subrepository only. Do not update parent website files, stage/commit the parent submodule pointer, publish, or push.
Each fix receives a separate commit with its regression evidence and progress update. Commit subjects identify the fix; `git log --oneline` records hashes.

| Finding | Status | Evidence |
| --- | --- | --- |
| F1 Relationship evidence lost on merge | Done | Red: compatible evidence and conflicting source/status regressions failed. Green: all 195 unit tests pass; compatible dates/comments/sources preserved, conflicts rejected in both relationship orders. |
| F2 Asynchronous file revision races | Done | Delayed-save regression red then green; newer edits remain dirty; stale New/Open completions ignored; late-open discard consent covered. All 199 unit tests pass. |
| F3 Successful edits produce unsaveable documents | Done | Marriage/death edit regression red then green; synchronized candidates validated before acceptance with deathYear field error. All 200 unit tests pass. |
| F4 Duplicate marriages accepted on import | Done | Same-direction YAML duplicate regression red then green; unordered marriage/directed parent pairs indexed without repeated scans. All 25 YAML/relationship tests pass. |
| F5 Invalid ancestry/inference and inconsistent parent limits | Done | Cycle/self-parent/third-parent regressions red then green. Imports and commands enforce directed DAG and two-parent invariants; inference skips unsafe suggestions. The old three-parent UI fixture now correctly tests import rejection. All 207 unit tests pass. |
| F6 Domain/YAML/script validation disagreement | Done | Fractional-position and impossible-calendar regressions red then green; YAML accepts finite fractions; statistics uses the editor date parser. YAML suite, both script files and production build pass. Scripts require Node 22.18+ for native TypeScript stripping. |
| F7 Synthetic graph ID collisions | Done | Collision regression red then green; deterministic group IDs avoid imported IDs and other marriage bases; projection canonicalizes supplied groups. All projection/connection tests and 32 browser tests pass. Full suite exposed another pre-existing canvas-readiness race (T1). |
| A1 Application command and state boundaries | Done | Public relationship-command synchronization regression red then green; all mutation commands use finalizeDocument; parsed imports revalidated after inference. Common React mutation cleanup centralized. All 210 unit tests, production build and 32 browser tests pass. |
| A2 Structural layout and duplicate matching cost | Done | Repeated-token mismatch exceeded 8s before fix; now completes in the unit suite. Canonical token counts replace permutations; surname buckets reduce pair scans. Pure family-layout module and prepared projector separate structure from selection/drag; force updates pin live nodes without rebuilding on presentation changes. All 212 unit tests, build and 32 browser tests pass. Local probes: 1,000-node preparation 16ms; 100 decorations 16ms total; 10,000 distinct-surname duplicate scan 9ms (machine-specific, not capacity guarantees). |
| T1 Intermittent canvas readiness test | Done | Full-suite failure reproduced in the filter/save test after only file-label readiness. Loaded-canvas helper and awaited person queries now guard node interactions. All 209 unit tests and a separate 33-test App run pass. Original three-parent merge fixture was superseded by import rejection in F5. |
| A3 Final command-boundary audit | Done | Source-less automatic-origin and empty-generated-ID regressions red then green; finite document coordinates also checked at the shared validator. All 214 unit tests, both script-test files and build pass. |
| T2 Verification commands, CI, production smoke, generated output and test docs | Done | npm test includes script tests; npm run verify passes 214 unit tests, both script files and build. Subrepo push/PR CI uses Node 24 and Chromium; production subpath download/upload smoke and all 32 development browser tests pass. Disposable tracked outputs removed from index and ignored; exact commands documented in tests/README.md. Specs synchronized and review change archived. |

## Policy and test boundaries

Confirmed: preserve compatible metadata and reject conflicting relationship evidence; apply consistent ancestry and parent policies; test public domain operations, YAML round trips, rendered application workflows, exported script functions and browser behavior. Confirmed by the user on 6 November 2026.

## Starting state

Subrepo clean at `c24810e5122d20f3a93ecf3bde0be11d0940cc36`. Existing review: build passes; 191 unit tests pass on rerun after one intermittent rendering-readiness failure; both script-test files and all 32 Chromium tests pass.

## Commit map

- F1: `7a62936` — preserve relationship evidence during person merges.
- F2: `98726bf` — guard file workflows with document revisions.
- F3: `6092bf5` — validate complete documents after person edits.
- F4: `522cccf` — reject duplicate marriage pairs on import.
- F5: `bacc825` — enforce safe ancestry, inference and parent limits.
- F6: `447088a` — align YAML positions and calendar validation.
- F7: `004c240` — allocate collision-free virtual child groups.
- T1: `284a6cc` — wait for canvas readiness.
- A1: `0e8b924` — centralize validated document commands and mutation cleanup.
- A2: `601c0fc` — reuse structural layout and bound duplicate matching.
- A3: `830b8b9` — reject incomplete command metadata.
- T2: final `ci: verify subrepo workflows and production subpath` commit (see Git log).

## Final verification and limits

- `npm run verify`: 214 unit/component tests, both Node script-test files, and TypeScript/production build pass.
- `npm run test:e2e`: all 32 Chromium workflows pass.
- `npm run test:production`: built relative assets and YAML round trip pass under `/assets/apps/stammbaum/`.
- OpenSpec change validates strictly; main specs are synchronized before archival.
- Local source and browser checks passed. The GitHub Actions job will run after these commits are pushed; no remote execution, push, deployment, parent-site edit or parent pointer commit is part of this work.
- Vite's roughly 636 kB JavaScript chunk warning and nonfatal React Flow development warnings remain. Large same-surname families can still produce quadratically many legitimate duplicate pairs; no arbitrary document-size limit was introduced.
