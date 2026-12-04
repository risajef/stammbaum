## ADDED Requirements

### Requirement: Stammbaum in fensterbreiten Generationszeilen anzeigen

Die App MUST eine schreibgeschützte Arbeitsflächenansicht «Generationen» anbieten. Beim Öffnen und Zurücksetzen MUST die Baumfläche die gesamte Fensterbreite nutzen. Der Seiteninspektor ist in diesem Modus ausgeblendet. Jeder in der aktuellen Filteransicht enthaltene Personeneintrag MUST genau einen auswählbaren Knoten in seiner Generation erhalten. Alle belegten Generationszeilen MUST dieselbe Breite haben und deren Platz gleichmässig auf ihre sichtbaren Personen verteilen. Karten MUST in dichten Zeilen so verkleinert werden, dass sie in ihre Plätze passen. Sichtbare Ehe- und Eltern-Kind-Beziehungen MUST als Verbindungen mit zwei dargestellten Endpunkten erscheinen.

#### Scenario: Dichte und schwach belegte Generation teilen dieselbe Breite

- **GIVEN** der Stammbaum enthält eine schwach belegte und eine so dicht belegte Generation, dass ihre Karten in Normalgrösse über die Fensterbreite hinausragen würden
- **WHEN** die Benutzerin «Generationen» öffnet
- **THEN** steht beiden Zeilen dieselbe Fensterbreite zur Verfügung und die Karten der dichten Zeile erscheinen kleiner
- **AND** in der Übersicht passen beide Zeilen horizontal ins Fenster und der Seiteninspektor ist ausgeblendet

#### Scenario: Filter bestimmt Personen und Beziehungen

- **GIVEN** eine Person ist über mehrere Pfade verwandt und ein aktiver Filter blendet einen anderen Endpunkt einer Beziehung aus
- **WHEN** die Generationsansicht dargestellt wird
- **THEN** erscheint die sichtbare Person einmal in ihrer Generation
- **AND** die sichtbaren Ehe- und Eltern-Kind-Beziehungen werden gezeichnet und die Beziehung zum ausgeblendeten Endpunkt fehlt

#### Scenario: Personenauswahl in der schreibgeschützten Ansicht

- **GIVEN** die Generationsansicht zeigt eine Person
- **WHEN** die Benutzerin ihren Knoten anklickt und anschliessend versucht, ihn zu verschieben
- **THEN** lässt sich die Person auswählen
- **AND** ein Ziehen lässt ihren Platz in der Zeile bestehen und verändert keine gespeicherten Positionen

#### Scenario: Ansicht ist leer

- **GIVEN** die aktuellen Filter lassen keine Person sichtbar
- **WHEN** die Generationsansicht angezeigt wird
- **THEN** meldet die Baumfläche die leere Filteransicht und zeigt keine verwaisten Verbindungen

### Requirement: Dichte Generationszeilen lassen sich bis zur lesbaren Person vergrössern

Die Generationsansicht MUST Verschieben und kontinuierliches Hinein- und Herauszoomen anbieten. Beim Zoom mit dem Mauszeiger MUST der Punkt unter dem Zeiger als Bezugspunkt dienen. Die relative Anordnung von Knoten und Verbindungen MUST beim Zoom erhalten bleiben. Die App MUST tief genug zoomen können, um auch die kleinste Karte des aktuellen Baums mindestens auf die übliche Kartenbreite zu vergrössern. Weitere Vergrösserung MUST im technisch darstellbaren Bereich möglich sein. Die Übersichtsaktion MUST auf die fensterbreite Ausgangsansicht zurückführen.

#### Scenario: Kleinste Karte hineinzoomen und zur Übersicht zurückkehren

- **GIVEN** ein Knoten in einer dichten Zeile ist in der Übersicht zu klein zum Lesen
- **WHEN** die Benutzerin wiederholt über diesem Knoten hineinzoomt
- **THEN** bleibt der Knoten beim Zeiger und seine Beschriftung erreicht mindestens die Grösse einer üblichen Karte
- **AND** Knoten und Verbindungen behalten ihre relativen Positionen
- **WHEN** die Benutzerin zur Übersicht zurückkehrt
- **THEN** passen die Generationszeilen wieder in die gesamte Fensterbreite

#### Scenario: Suche fokussiert eine Person in einer dichten Zeile

- **GIVEN** die bestehende Personensuche findet in der Generationsansicht eine Person in einer dichten Zeile
- **WHEN** die Benutzerin zu diesem Treffer springt
- **THEN** wird die Person ausgewählt und ihre Karte in lesbarer Grösse fokussiert
