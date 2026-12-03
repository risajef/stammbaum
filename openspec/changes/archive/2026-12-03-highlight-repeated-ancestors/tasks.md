## 1. Tests

- [x] 1.1 Add an ancestor-completeness component test covering a person repeated within and across generations, and a person appearing once; run `npm run test:unit -- src/components/AncestorCompleteness.test.tsx` and confirm the repeated-slot styling assertion fails.

## 2. Implementation

- [x] 2.1 Apply the repeated-person class to every matching segment and style it with the existing coral accent while preserving ordinary, hover, focus, and accessible-label behavior; verify `npm run test:unit -- src/components/AncestorCompleteness.test.tsx` passes.

## 3. Verification

- [x] 3.1 Run `npm test`, `npm run build`, and strict OpenSpec validation; sync the modified view spec, archive and commit this OpenSpec change separately, then verify the working tree is clean.
