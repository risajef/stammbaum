## Why

When the source YAML changes outside the app, the user currently has to reopen it, which resets filters and navigation. A refresh action should apply those file changes to the active tree without losing the current view.

## What Changes

- Add an `Aktualisieren` action for a single currently opened or saved YAML source.
- Re-read a retained native file handle directly. In upload-based browsers, reopen the file picker and require the selected file to have the current filename.
- Keep the current view mode, filters and anchors, search, color mode, selected entity when it still exists, and temporary node positions while replacing the document.
- Use the existing unsaved-changes confirmation. If selection is canceled, or loading, parsing, or validation fails, keep the current document and view.
- Disable refresh when there is no single current file source, such as a new document or a merged tree before it is saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `family-tree-editor`: Reload the current YAML source while protecting unsaved work and handling unsupported file-picker APIs.
- `family-tree-views`: Preserve active view state and recompute the visible graph after a reload.

## Impact

The browser file port, workbench toolbar and state management, related tests, and both capability specs are affected. No dependency or YAML schema change is required.
