## Why

The family report already summarizes common first and last names, but it does not show the recorded places of origin. A frequency view of those places makes the geographic background in the family data easier to see.

## What Changes

- Add a frequency chart for the 20 most common recorded origin places.
- Count each person once by their trimmed, non-empty `originPlace`; keep distinct spellings and capitalization separate.
- Leave missing or blank origin places out of the chart and explain that in its note.
- Keep the report static and usable offline, with the current source YAML unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `family-statistics`: Add a chart of the most frequently recorded origin places.

## Impact

The statistics generator, its tests, the `family-statistics` specification, and the report instructions in `openspec/README.md` are affected. No dependencies or YAML changes are required.

## Assumptions for Review

- The chart follows the existing top-20 name frequency display and counts exact trimmed place strings; variants such as `Siblingen` and `siblingen` remain separate.
- People without a recorded place are not given a chart category; the chart note will say that unrecorded places are excluded.
- Focused verification uses `node --test scripts/generate-family-statistics.test.mjs`; completion verification uses `npm test` and OpenSpec validation.
