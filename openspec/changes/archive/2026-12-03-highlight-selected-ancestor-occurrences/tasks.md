## 1. Tests first

- [x] 1.1 Add component tests proving that the selected person's every occurrence receives a selection class, repeated styling remains present, other people are unselected, and the mark follows a changed selection; run `npm run test:unit -- src/components/AncestorCompleteness.test.tsx` and confirm the new assertions fail before implementation.

## 2. Implementation

- [x] 2.1 Pass the selected person ID from `App.tsx` into `AncestorCompleteness` and compose independent repeated and selected classes; add a persistent high-contrast selected outline; verify with `npm run test:unit -- src/components/AncestorCompleteness.test.tsx`.

## 3. Verification

- [x] 3.1 Run `npm test`, `npm run build`, and `openspec validate --all --strict`; resolve any failures and inspect the final diff for unrelated changes.
