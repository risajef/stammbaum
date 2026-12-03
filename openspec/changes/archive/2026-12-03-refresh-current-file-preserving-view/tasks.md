## 1. Tests

- [x] 1.1 Add failing file-port tests for native-handle refresh, upload re-selection, filename mismatch, and saved-file sources; run `npm run test:unit -- src/persistence/file-port.test.ts` and confirm the new assertions fail.
- [x] 1.2 Add failing workbench tests for refreshing an active direct-ancestor filter, preserving the selected anchor and transient view state, honoring dirty confirmation, and retaining the old document on invalid input; run `npm run test:unit -- src/App.test.tsx` and confirm the new assertions fail.

## 2. Implementation

- [x] 2.1 Preserve a source reference for one opened or saved file and implement direct or picker-based refresh; verify `npm run test:unit -- src/persistence/file-port.test.ts` passes.
- [x] 2.2 Add the toolbar action and replace the document without resetting active view state; verify `npm run test:unit -- src/App.test.tsx` passes.

## 3. Verification

- [x] 3.1 Run `npm test`, `npm run build`, and strict OpenSpec validation; archive and commit this OpenSpec change separately, then verify the working tree is clean.
