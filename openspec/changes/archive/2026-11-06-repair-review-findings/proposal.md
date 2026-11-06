## Why

The architecture review found evidence loss on merges, stale asynchronous file completions, inconsistent document invariants, and graph identity collisions. Users need edits that preserve evidence and remain saveable, with reliable saved-state reporting.

## What Changes

- Resolve duplicate relationship metadata safely during person merges; reject incompatible evidence atomically.
- Track document identity/revision across open/save operations and ignore obsolete completions.
- Validate complete command results after inference, including marriage dates, duplicate pairs, ancestry cycles, and parent cardinality.
- Align position/date contracts between domain operations, YAML, and analysis scripts.
- Isolate synthetic graph identities from imported person IDs.
- Separate structural layout from transient graph presentation; bound expensive duplicate matching.
- Stabilize rendering-readiness tests, run script tests in verification, ignore generated output, and add subrepo CI and a production-subpath smoke check.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `family-tree-editor`: safe merge metadata, revision-aware I/O, atomic validated commands, collision-free presentation identities.
- `family-tree-automation`: inference preserves valid directed ancestry and parent cardinality.
- `family-statistics`: calendar validation agrees with editor dates.

## Impact

Only this subrepository changes. No parent website edits, parent submodule-pointer commits, deployment, or push. Each fix gets its own commit with progress and regression evidence. Keep schemaVersion 1, transient drag semantics, existing framework/dependencies, and legitimate shared ancestry.

Acceptance: regression tests demonstrate the reported failures before fixes; focused and full relevant suites pass afterward. Verification commands: `npm test`, `node --test scripts/*.test.mjs`, `npm run build`, `npm run test:e2e`, and OpenSpec validation.

Confirmed by the user on 6 November 2026: existing public domain/YAML/UI/script/browser test seams; reject incompatible relationship evidence; consistently enforce at most two parents; reject directed ancestry cycles without prohibiting marriages between relatives. No new schema or evidence-list UI is proposed.
