## ADDED Requirements

### Requirement: YAML supports a person's origin and occupation

The system SHALL allow optional `originPlace` and `occupation` properties on people in schema-version-1 YAML. Each property accepts a text value or null. The values SHALL survive ordinary edits to other person fields and YAML export. A person record that omits both properties SHALL remain importable.

#### Scenario: Import, edit, and export a document with person metadata

- **GIVEN** a schema-version-1 YAML document contains a person with an origin and occupation
- **WHEN** the user imports the document, changes the person's comment, and exports the document again
- **THEN** the new comment and both metadata values are preserved on reimport

#### Scenario: Import a legacy document

- **GIVEN** a schema-version-1 YAML document omits both properties
- **WHEN** the user imports the document
- **THEN** the document is accepted
