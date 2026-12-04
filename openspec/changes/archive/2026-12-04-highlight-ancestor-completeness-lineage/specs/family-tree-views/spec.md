## ADDED Requirements

### Requirement: Vorfahren-Vollständigkeit hebt die Abstammungslinie der ausgewählten Person hervor

Ist eine Person ausgewählt, die in der Vorfahren-Vollständigkeit vorkommt, MUST die Anzeige zu jedem ihrer Vorkommen die Nachkommen entlang des Pfads zur Wurzel und die Vorfahren in dem zugehörigen Zweig markieren. Die Wurzel MUST als Teil der markierten Linie erkennbar sein. In älteren Zeilen MUST der markierte Zweig die Breite des ausgewählten Platzes behalten. Freie Plätze im markierten Zweig MUST einen dezenten Hintergrund erhalten und als freie, nicht interaktive Plätze erkennbar bleiben. Die Markierung für die Linie MUST sich von der Markierung der ausgewählten Person und der Markierung für Mehrfachvorkommen unterscheiden.

#### Scenario: Auswahl eines Grosselternteils

- **GIVEN** eine Grossmutter belegt ein Viertel der Grosselternzeile und mindestens ein Elternteil dieser Grossmutter ist bekannt
- **WHEN** die Benutzerin diese Grossmutter auswählt
- **THEN** sind oberhalb der Auswahl der zugehörige Elternteil auf dem Weg zum Anker und die Wurzel markiert
- **AND** der bekannte Elternteil der Grossmutter ist darunter innerhalb desselben Viertels markiert
- **AND** benachbarte Zweige bleiben neutral

#### Scenario: Ein Elternplatz im Zweig ist frei

- **GIVEN** die ausgewählte Person hat in der nächsten Zeile einen freien und einen belegten Elternplatz
- **WHEN** die Vorfahren-Vollständigkeit die Linie anzeigt
- **THEN** erhält der freie Platz den dezenten Hintergrund des Vorfahrenbereichs
- **AND** der belegte Platz hebt sich erkennbar davon ab und bleibt auswählbar

#### Scenario: Die ausgewählte Person belegt mehrere Plätze

- **GIVEN** dieselbe Person kommt auf mehreren Pfaden in der Anzeige vor
- **WHEN** die Benutzerin eines ihrer Segmente auswählt
- **THEN** sind die Pfade zur Wurzel und die Vorfahrenbereiche für jedes Vorkommen sichtbar markiert
- **AND** die Auswahl- und Mehrfachmarkierungen der Person bleiben unterscheidbar

#### Scenario: Auswahl wechselt zur Wurzel

- **GIVEN** eine von der Wurzel verschiedene Person ist ausgewählt
- **WHEN** die Benutzerin die Wurzel im Stammbaum auswählt
- **THEN** sind die Wurzel und die vollständigen Vorfahrenbereiche in allen angezeigten Zeilen markiert

#### Scenario: Auswahl gehört nicht zur dargestellten Abstammungslinie

- **GIVEN** die Anzeige markiert die Linie einer ausgewählten Person
- **WHEN** die Auswahl aufgehoben wird oder zu einer Person ausserhalb des Diagramms wechselt
- **THEN** verschwindet die Linienmarkierung
