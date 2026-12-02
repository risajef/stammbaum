## Context

The YAML schema checks person properties strictly. The person update operation reconstructs the record from editable fields.

## Goals / Non-Goals

Accept the optional values in schema version 1 and retain them on export and unrelated edits. Exposing fields as form controls is outside this change.

## Decisions

Keep both fields optional in the TypeScript person type and the YAML schema. Accept nullable strings. Retain the imported values while updating the editable fields. When merging people, use the selected survivor's value if present, with the other record as a fallback.

## Risks / Trade-offs

Existing files may omit these fields. Test a round trip after an ordinary edit and verify the existing persistence tests.
