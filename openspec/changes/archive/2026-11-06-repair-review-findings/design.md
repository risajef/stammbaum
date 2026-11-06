## Context

See proposal.md for motivation and scope. The subrepo has immutable domain operations and established public test interfaces, but React coordinates inference and state cleanup inconsistently. Schema version 1 stores a single source URL per relationship.

## Goals / Non-Goals

**Goals:** preserve evidence, make successful mutations saveable, isolate file completions by identity/revision, and remove collisions and redundant graph work.

**Non-Goals:** schema migration, a new evidence editor, backend storage, parent-site changes, or deployment.

## Decisions

- Consolidate compatible relationship dates/comments/sources. Reject conflicting nonempty sources, incompatible dates or incompatible manual statuses rather than selecting one by array order. Manual provenance takes priority over derived provenance without discarding metadata. A schema migration to multiple evidence records is unnecessary for this repair.
- Track file operations against document identity/revision, with stale completions unable to clear newer dirty state. Guard replacement after delayed reads. Reuse the injected browser file environment for controlled delayed-I/O tests.
- Use a small application command boundary for candidate synchronization and whole-document validation. Preserve field-specific errors in domain operations; do not introduce a general command bus or state library.
- Use keyed relationship/person indexes for invariants. Reject directed parent cycles and apply the confirmed parent policy after inference. Shared ancestry remains valid.
- Accept finite fractional legacy positions consistently, because the domain already permits them and display positions remain transient. Share calendar parsing with Node scripts using the existing TypeScript toolchain/runtime rather than duplicating date rules.
- Allocate virtual group identities against all imported person IDs and other marriage base IDs, with deterministic suffixes. Keep existing person IDs and interaction mappings unchanged. This is smaller than renaming every person node while still guaranteeing distinct visible identities; projection canonicalizes supplied active-group IDs.
- Separate structural projection/layout from selection and position decoration. Replace token backtracking with bounded matching and group duplicate candidates before comparisons where compatible with current name semantics.
- Keep each finding in a separate commit with its own progress update. Fold reusable infrastructure into the first fix that requires it, and keep subsequent refactoring separately reviewable.

## Risks / Trade-offs

- Stricter invariant checks can reject previously accepted files → use clear error messages, keep schema version 1, and confirm parent compatibility policy before implementation.
- Rejecting source conflicts requires users to reconcile evidence before merging → preserve both original people/documents atomically and explain the conflict.
- Graph ID changes affect handlers/tests → cover collapse, drag, selection, navigation and connections through public projections/UI.
- Browser rendering has asynchronous readiness → wait for the expected nodes, not an unrelated status label; do not hide failures with retries.

## Migration Plan

Apply independent commits in finding order with regression-first verification. No deployment is part of this request. Each commit can be reverted independently, subject to normal dependencies on earlier shared validation infrastructure.

Performance implementation: pure layout was extracted under existing regression coverage; the public one-shot projection remains stateless. React memoizes a prepared projector per document/filter/group revision. Repeated-name nontermination was demonstrated with an eight-second external cutoff before replacing backtracking. Force simulation updates presentation and manual pins separately from structural initialization.
