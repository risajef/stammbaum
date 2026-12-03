## Context

See `proposal.md` and the `family-tree-views` delta. `AncestorCompleteness` already counts each person ID across all displayed rows and includes repeated status in each affected button's accessible name and tooltip. The bar segments are buttons styled in `src/index.css`.

## Goals / Non-Goals

**Goals:** Make every occurrence of a repeated person visually recognizable while keeping the current accessible text and interaction.

**Non-Goals:** Change ancestor slot calculation, counts, navigation, or assign a unique color to each repeated person.

## Decisions

- Reuse the existing occurrence count keyed by person ID. Add a style class only when that count is greater than one, so all slots for that person share the same treatment.
- Use the existing coral palette for the repeated state and its hover color. Keep ordinary slots in their current color and preserve the existing focus outline.
- Keep the current accessible name and tooltip suffix; no new legend or data is needed for this small indicator.

## Risks / Trade-offs

- [Color may not be distinguishable for every viewer] → Retain the textual repeated-status label in the accessible name and tooltip, and use a dark border with the accent fill.

## Migration Plan

No data migration is needed.
