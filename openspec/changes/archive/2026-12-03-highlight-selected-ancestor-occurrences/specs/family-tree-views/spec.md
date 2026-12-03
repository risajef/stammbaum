## MODIFIED Requirements

### Requirement: Personen aus der Vorfahren-Vollständigkeit fokussieren

Jedes belegte Segment in der Vorfahren-Vollständigkeit SHALL als zugänglicher Button die dargestellte Person benennen. Beim Aktivieren SHALL die Person im Stammbaum ausgewählt und ihr Knoten fokussiert werden, während der aktive Vorfahrenfilter bestehen bleibt. Alle Segmente, die im angezeigten Diagramm dieselbe ID wie die ausgewählte Person haben, MUST eine sichtbare Auswahl-Markierung erhalten. Die Auswahl-Markierung MUST neben der bestehenden Korall-Markierung für mehrfach vorkommende Personen erkennbar bleiben. Beim Wechsel der Personenauswahl MUST die Markierung zu allen Segmenten der neu ausgewählten Person wechseln. Freie Plätze SHALL keine Aktion auslösen.

#### Scenario: Bekannte Person wird aus dem Vorfahrenbalken geöffnet

- **WHEN** der Benutzer ein belegtes Personensegment auswählt
- **THEN** wird die dargestellte Person ausgewählt und ihr Knoten fokussiert
- **AND** die direkte Vorfahrenansicht bleibt aktiv
- **AND** alle Segmente dieser Personen-ID im Diagramm erhalten eine Auswahl-Markierung

#### Scenario: Alle Vorkommen der ausgewählten Person sind markiert

- **GIVEN** dieselbe Person kommt im angezeigten Vorfahren-Diagramm an mehreren Stellen vor
- **WHEN** der Benutzer eines ihrer Segmente auswählt
- **THEN** sind alle Segmente dieser Person sichtbar als ausgewählt markiert
- **AND** eine vorhandene Korall-Markierung für Mehrfachvorkommen bleibt erkennbar

#### Scenario: Markierung folgt einer geänderten Auswahl

- **GIVEN** ein Segment einer Person ist ausgewählt
- **WHEN** der Benutzer ein Segment einer anderen Person auswählt
- **THEN** sind alle Segmente der neu ausgewählten Person markiert
- **AND** die zuvor ausgewählte Person trägt keine Auswahl-Markierung mehr

#### Scenario: Vorfahrenplatz ist leer

- **WHEN** der Benutzer einen nicht belegten Platz sieht
- **THEN** ist für diesen Platz keine Navigation verfügbar
