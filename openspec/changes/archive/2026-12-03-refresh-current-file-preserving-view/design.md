## Context

See `proposal.md` and the two capability deltas for the desired behavior. `createBrowserFilePort` currently returns only a filename and file contents, discarding the native handle. Opening a different file replaces the document and resets all view state. File reading, parsing, and document validation already have explicit error paths.

## Goals / Non-Goals

**Goals:** Retain an in-memory source reference for a single opened or saved file, reload it on demand, protect the current document from failed refreshes, and preserve view state during a successful refresh.

**Non-Goals:** Persist file handles across page reloads, refresh a multi-file merge before it is saved as one file, or preserve a source path in YAML.

## Decisions

- Return a small file-source reference from open and save operations. It contains the native file handle when available and the filename in all cases. The refresh operation reads that handle directly or invokes the upload picker and checks the selected filename.
- Keep the current file-source reference in `App` state. Clear it for a new document and after a successful multi-file merge; set it after opening, refreshing, or saving a single file. This avoids inferring source availability from the display filename.
- Implement refresh separately from open. It shares parsing, finalization, revision checks, and dirty-document confirmation with the existing open flow, but it does not reset view controls, clear node positions, or request `fitView`.
- On successful refresh, reconcile only the selection against the new document and clear draft editing state. Let the existing projection recompute using the retained filters and anchors.
- On read, parse, validation, or filename mismatch errors, report the failure without replacing the current document or its file-source reference.

## Risks / Trade-offs

- [Upload fallback cannot expose the original path] The browser exposes a filename but not a stable file identity. Require the same filename and ask the user to reselect the intended source; the native handle path remains exact.
- [Native handle permission can expire] Keep the file API error visible and retain the current document and view so the user can retry or reopen the file.

## Migration Plan

No persisted data migration is needed. The source reference exists only for the current page session and is cleared when there is no single current file.
