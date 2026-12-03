## ADDED Requirements

### Requirement: Aktualisieren bewahrt die aktuelle Baumansicht

Nach erfolgreichem Aktualisieren SHALL die Anwendung den aktuellen Ansichtsmodus, alle aktiven Filter samt Ankern, die Suche und den Farbmodus beibehalten. Die sichtbare Projektion SHALL mit dem neu geladenen Dokument neu berechnet werden, sodass neue und geänderte Personen nach denselben Filtern angezeigt werden. Temporäre Node-Positionen SHALL beibehalten werden. Eine ausgewählte Person oder Beziehung SHALL ausgewählt bleiben, solange ihre ID im neu geladenen Dokument existiert; andernfalls SHALL die Auswahl aufgehoben werden. Das Aktualisieren SHALL keine automatische Fit-View-Anforderung auslösen.

#### Scenario: Direkte Vorfahrenansicht zeigt ergänzte Vorfahren

- **GIVEN** eine Person ist ausgewählt und die Ansicht „Direkte Vorfahren“ ist aktiv
- **AND** die Quelldatei wurde um eine weitere bekannte Vorfahrenbeziehung ergänzt
- **WHEN** die Datei aktualisiert wird
- **THEN** bleibt derselbe Anker und der direkte Vorfahrenfilter aktiv
- **AND** die ergänzte Person erscheint in der sichtbaren Projektion

#### Scenario: Weitere Ansichtsfilter bleiben beim Aktualisieren aktiv

- **GIVEN** ein Ansichtsmodus, ein Ortsfilter, eine Suche und temporäre Node-Positionen sind gesetzt
- **WHEN** eine gültige geänderte Datei aktualisiert wird
- **THEN** bleiben diese Ansichtseinstellungen erhalten und die Suche wird auf das neue Dokument angewandt

#### Scenario: Entfernte Auswahl wird aufgehoben

- **GIVEN** die ausgewählte Person oder Beziehung ist in der neu geladenen Datei nicht mehr vorhanden
- **WHEN** die Datei aktualisiert wird
- **THEN** wird die nicht mehr gültige Auswahl aufgehoben, während Ansichtsmodus und aktive Filter erhalten bleiben
