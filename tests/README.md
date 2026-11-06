# Tests

Use Node 24 LTS and `npm ci`. Analysis scripts import the shared TypeScript calendar parser directly, requiring Node 22.18+ with native TypeScript stripping; CI uses Node 24.

| Command | Coverage |
| --- | --- |
| `npm test` | All unit/component tests and Node script tests. |
| `npm run test:unit -- src/domain/person.test.ts` | Focused Vitest file; tests live beside `src/` modules. |
| `npm run test:scripts` | Both `scripts/*.test.mjs` files through the Node test runner. |
| `npm run verify` | Complete unit/script suites and TypeScript/production build. |
| `npm run test:e2e` | Chromium workflows against the development server. |
| `npm run test:production` | Relative-asset production build served under `/assets/apps/stammbaum/`; YAML download/upload round trip. |

Before browser tests, run `npx playwright install chromium` (`--with-deps` on Linux CI). Browser tests start local servers on ports 4173/4174 and need permission to launch Chromium. Tests use controlled picker/download boundaries, not personal family files.

The subrepo CI runs verification and both browser suites on pushes and pull requests. It does not publish or update the parent website. Build information, browser traces/results, dependencies and generated bundles are disposable and ignored.

New behavior starts with a failing regression through public domain operations, YAML round trips, rendered UI workflows, exported script functions, or browser behavior. Wait for the actual canvas/node before interacting; a file-status label alone does not establish rendering readiness.
