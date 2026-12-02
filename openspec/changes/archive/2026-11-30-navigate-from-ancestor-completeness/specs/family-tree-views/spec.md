## ADDED Requirements

### Requirement: Personen aus der Vorfahren-Vollständigkeit fokussieren

Jedes belegte Segment in der Vorfahren-Vollständigkeit SHALL als zugänglicher Button die dargestellte Person benennen. Beim Aktivieren SHALL die Person im Stammbaum ausgewählt und ihr Knoten fokussiert werden, während der aktive Vorfahrenfilter bestehen bleibt. Freie Plätze SHALL keine Aktion auslösen.

#### Scenario: Bekannte Person wird aus dem Vorfahrenbalken geöffnet

- **WHEN** der Benutzer ein belegtes Personensegment auswählt
- **THEN** wird die dargestellte Person ausgewählt und ihr Knoten fokussiert
- **AND** die direkte Vorfahrenansicht bleibt aktiv

#### Scenario: Vorfahrenplatz ist leer

- **WHEN** der Benutzer einen nicht belegten Platz sieht
- **THEN** ist für diesen Platz keine Navigation verfügbar
