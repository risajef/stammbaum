## Context

See `proposal.md` for the motivation and `specs/family-statistics/spec.md` for the behavior contract. The generator already groups and sorts the most common first and last names, and the person model already accepts an optional `originPlace` string. The report is self-contained HTML.

## Goals / Non-Goals

**Goals:** Reuse the existing frequency-list display and ordering for origin places, include counts, and make empty values and empty results clear.

**Non-Goals:** Geocoding, merging alternate spellings, changing the YAML schema, or adding a map.

## Decisions

- Generalize the existing name-count helper to count trimmed text values from a selected person field. This keeps the same top-20 limit and deterministic German-Swiss tie ordering without introducing a second counting implementation.
- Render the origin-place distribution using the existing horizontal frequency bars. The counts are visible beside each place, and the renderer already escapes labels for safe HTML output.
- Exclude null and blank values because they do not identify an origin place; state this in the chart note.

## Risks / Trade-offs

- Exact spelling and capitalization variants remain separate, matching the existing surname-count convention; the chart can therefore show separate bars for variants of one real place.

## Migration Plan

No data migration is needed. Existing YAML files without `originPlace` remain valid.
