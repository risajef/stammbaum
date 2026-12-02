## Why

Genealogical exports now carry a person's place of origin and occupation. The editor needs to retain these details through its existing YAML workflow.

## What Changes

- Accept optional person fields `originPlace` and `occupation` as strings or null.
- Keep the fields through normal edits and YAML export. Files using schema version 1 can omit the fields.

## Capabilities

### New Capabilities

### Modified Capabilities

- `family-tree-editor` gains support for importing and preserving person metadata.

## Impact

The person type, YAML persistence, and person updates change. Search, layout, and the editor form are outside this change.
