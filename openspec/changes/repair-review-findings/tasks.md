## 1. F1 Preserve relationship evidence

- [x] 1.1 Observe failing merge regressions through mergePersons for compatible metadata and conflicting sources/dates/statuses using focused Vitest runs.
- [x] 1.2 Preserve compatible evidence, reject conflicts atomically, run person and complete unit tests, update FIX_PROGRESS.md and commit only F1.

## 2. F2 Revision-aware file operations

- [x] 2.1 Observe rendered-UI regressions for edits during delayed save/open and obsolete completions after New/Open.
- [x] 2.2 Guard operation identity/revision and replacement consent, run focused UI and full unit tests, update progress and commit F2.

## 3. F3 Atomic valid person edits

- [x] 3.1 Observe a failing public-command regression for a death edit invalidating a marriage.
- [x] 3.2 Reject the invalid candidate with a field error, verify domain/YAML suites and full unit tests, update progress and commit F3.

## 4. F4 Duplicate marriages

- [x] 4.1 Observe a failing YAML import regression for same-direction duplicate marriages.
- [x] 4.2 Validate normalized pair uniqueness, run YAML and relationship tests, update progress and commit F4.

## 5. F5 Ancestry and inference

- [x] 5.1 Observe failing public-command/import/inference regressions for cycles, self-inference and the confirmed parent limit policy.
- [x] 5.2 Apply the same graph invariants before committing results, verify inference/domain/YAML and full unit suites, update progress and commit F5.

## 6. F6 Consistent value validation

- [x] 6.1 Observe failing round-trip regression for fractional positions and script regression for invalid calendar days.
- [x] 6.2 Share valid calendar rules and position contract, run unit tests, script tests and build, update progress and commit F6.

## 7. F7 Graph identity

- [x] 7.1 Observe a projection regression demonstrating person/group ID collision.
- [x] 7.2 Separate graph identities and adapt interaction mappings, run projection/UI/browser tests, update progress and commit F7.

## 8. A1 Application boundary

- [x] 8.1 Exercise successful mutations and invalid candidates through existing public command/UI tests before extracting orchestration.
- [x] 8.2 Consolidate synchronization/validation and repeated state cleanup without behavior changes, run full unit/browser suites and build, update progress and commit A1.

## 9. A2 Graph computation

- [x] 9.1 Capture duplicate-matching semantics and structural projection invariance through existing public interfaces.
- [x] 9.2 Separate layout from selection/position decoration and remove unbounded token backtracking; verify semantic tests and representative local performance probes, update progress and commit A2.

## 10. T1 Rendering readiness

- [x] 10.1 Replace unrelated status readiness with expected canvas-node readiness in the intermittent component test, verify focused and full suite runs, update progress and commit T1.

## 11. T2 Verification and delivery

- [ ] 11.1 Add combined verification/script commands, CI, production-subpath smoke coverage and test documentation; ignore disposable tracked outputs; verify commands and production browser check, update progress and commit T2.
- [ ] 11.2 Validate OpenSpec, finish task/progress records, verify commit separation and clean subrepo; confirm no parent website or pointer commit.

## 12. Final command-boundary audit

- [x] 12.1 Observe source-less automatic-origin and empty-generated-ID regressions, reject invalid metadata before committing command results, and verify full unit/script/build checks.
