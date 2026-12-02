## ADDED Requirements

### Requirement: Vollständigkeit direkter Vorfahren anzeigen

Die Ansicht «Direkte Vorfahren» SHALL für den Filteranker je Generation einen geteilten Balken anzeigen. Explizite und implizite Eltern-Kind-Beziehungen aus dem Dokument belegen Plätze. Jeder Platz teilt sich in der nächsten Zeile in zwei Elternplätze. Die Übersicht MUST belegte Plätze und unterschiedliche Personen separat zählen. Die erste Generation ohne belegten Platz SHALL die letzte Zeile sein.

#### Scenario: Elternteil fehlt

- **WHEN** ein Elternteil des Filterankers fehlt
- **THEN** bleiben sein Platz und die beiden Grosselternplätze in derselben Hälfte leer

#### Scenario: Person belegt mehrere Plätze

- **WHEN** dieselbe Person über mehrere Abstammungswege erreichbar ist
- **THEN** belegt sie alle zugehörigen Plätze in der Generation des jeweiligen Wegs
- **AND** zählt pro Generation einmal zu den unterschiedlichen Personen
