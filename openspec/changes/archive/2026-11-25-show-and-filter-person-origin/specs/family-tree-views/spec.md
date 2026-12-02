## MODIFIED Requirements

### Requirement: Personen koennen in der aktuellen Ansicht gesucht und angesprungen werden

Das System MUST eine Suche nach Teiltreffern in Namen, Ortschaft und Beruf der aktuell sichtbaren Personen anbieten. Die Suche MUST Gross- und Kleinschreibung ignorieren. Treffer MUESSEN vom aeltesten zum juengsten bekannten Geburtsdatum geordnet werden; ein Vergleich darf nur bekannte Jahr-, Monats- und Tageskomponenten verwenden. Unbekannte, ungueltige oder nicht sicher vergleichbare Geburtsdaten MUESSEN am Ende beziehungsweise in stabiler Dokumentreihenfolge verbleiben. Die Aktionen fuer naechsten und vorherigen Treffer MUESSEN den jeweiligen Node auswaehlen und in der aktuellen Arbeitsflaeche anspringen; am Ende MUSS die Navigation zyklisch am anderen Ende fortsetzen. Bei null Treffern MUESSEN die Navigationsaktionen deaktiviert sein.

#### Scenario: Teiltreffer finden und zum naechsten Treffer springen

- **GIVEN** mehrere sichtbare Personen enthalten den gesuchten Namensbestandteil
- **WHEN** die Benutzerin den Bestandteil eingibt und die Aktion fuer den naechsten Treffer ausloest
- **THEN** wird der naechste Treffer ausgewaehlt und auf der Arbeitsflaeche fokussiert

#### Scenario: Treffer werden nach Geburtsdatum geordnet

- **GIVEN** sichtbare Treffer haben bekannte, teilweise bekannte und fehlende Geburtsdaten
- **WHEN** die Benutzerin zwischen den Treffern navigiert
- **THEN** erscheinen bekannte Daten aufsteigend, nicht sicher vergleichbare Daten stabil in Dokumentreihenfolge und unbekannte Daten zuletzt

#### Scenario: Suche ist unabhaengig von Grossschreibung

- **GIVEN** eine sichtbare Person heisst etwa `Anna Weber`
- **WHEN** die Benutzerin nach `anna` oder `WEBER` sucht
- **THEN** wird die Person als Treffer erkannt

#### Scenario: Keine Treffer deaktivieren die Navigation

- **GIVEN** kein sichtbarer Name, Ort oder Beruf passt zur Suche
- **WHEN** die Suchergebnisse angezeigt werden
- **THEN** wird kein Node ausgewaehlt und die Vor-/Naechster-Treffer-Aktionen sind deaktiviert

#### Scenario: Ortschaft oder Beruf finden

- **GIVEN** eine sichtbare Person hat die Ortschaft Siblingen und den Beruf Landwirt
- **WHEN** die Benutzerin nach `SIBL` oder `wirt` sucht
- **THEN** erscheint die Person in den Treffern und lässt sich anspringen

## ADDED Requirements

### Requirement: Ortschaft und Beruf sind in der Arbeitsfläche sichtbar

Die Arbeitsfläche MUST eine angegebene Ortschaft auf dem Personenknoten und einen angegebenen Beruf in den Personendetails anzeigen. Fehlende oder leere Werte MUST die entsprechende Zeile auslassen.

#### Scenario: Anzeige importierter Angaben

- **GIVEN** eine YAML-Datei enthält eine Person mit Ortschaft und Beruf sowie eine Person ohne diese Angaben
- **WHEN** die Arbeitsfläche angezeigt und die erste Person ausgewählt wird
- **THEN** steht die Ortschaft auf deren Knoten und der Beruf in den Personendetails
- **AND** bei der anderen Person fehlen die entsprechenden Zeilen

### Requirement: Die Arbeitsfläche ist nach Ortschaft filterbar

Die Arbeitsfläche MUST eine Einzelauswahl der im Dokument vorkommenden Ortschaften mit der Option «Alle Ortschaften» anbieten. Eine Ortsauswahl MUST die bestehenden Ansichtsfilter um den gewählten Ort ergänzen. Personen ohne Ortschaft erfüllen den Ortsfilter nur bei «Alle Ortschaften». Die Speicherausnahme für neue Personen gilt auch für diesen Filter.

#### Scenario: Ortschaft mit bestehenden Filtern kombinieren

- **GIVEN** ein Stammbaum enthält Personen aus mehreren Ortschaften und Personen ohne Ortschaft
- **WHEN** die Benutzerin eine Ortschaft und den Leaf-Filter auswählt
- **THEN** bleiben nur die Personen der gewählten Ortschaft sichtbar, die den Leaf-Filter erfüllen
- **AND** die Suche liefert nur Treffer aus der sichtbaren Menge

#### Scenario: Ortsfilter zurücksetzen

- **GIVEN** eine Ortschaft und ein weiterer Ansichtsfilter sind ausgewählt
- **WHEN** die Benutzerin «Alle Ortschaften» auswählt
- **THEN** richtet sich die sichtbare Menge wieder allein nach den übrigen Filtern
