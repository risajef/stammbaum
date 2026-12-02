## 1. Tests

- [x] 1.1 Add failing generator tests for trimmed origin-place counts, case-sensitive variants, top-20 ordering, missing values, and the empty state; run `node --test scripts/generate-family-statistics.test.mjs` and confirm the new assertions fail.

## 2. Implementation and Documentation

- [x] 2.1 Add origin-place counts to the statistics result and render the escaped values with the existing frequency bars; verify focused tests pass.
- [x] 2.2 Update the report instructions in `openspec/README.md`, regenerate the private family report, and run `npm test` plus OpenSpec validation.
