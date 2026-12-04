## Context

Die Generationsansicht initialisiert die X-Reihenfolge aus der gewöhnlichen Baumdarstellung. Die bisherige Optimierung prüft benachbarte Gruppentausche und bewertet die Kreuzungen oberhalb und unterhalb der bearbeiteten Zeile gemeinsam. So kann eine Reihenfolge bestehen bleiben, wenn ein einzelner Tausch die unteren und oberen Verbindungen unterschiedlich beeinflusst.

## Goals / Non-Goals

Die Änderung betrifft die horizontale Reihenfolge der Familiengruppen innerhalb ihrer bereits bestimmten Generationen. Als Eingabe dienen die sichtbaren Eltern-Kind-Verbindungen und die vorhandenen Gruppen für Ehepartner und gemeinsam erfasste Eltern.

## Decisions

- Die unterste Zeile übernimmt ihre stabile Ausgangsreihenfolge. Danach verarbeitet die Projektion die Zeilen in aufsteigender Richtung im Diagramm. Für jede Familiengruppe bestimmen die stabilisierten, auf die Zeilenbreite normierten Positionen ihrer sichtbaren Kinder den horizontalen Bereich. Auch bei einer Verbindung über mehrere Zeilen steht die Zielposition bereits fest.
- Getrennte Kinderbereiche liefern eine verbindliche Reihenfolge für die darüberliegende Zeile. Die Projektion sortiert die unabhängigen Gruppen gemeinsam nach dieser Reihenfolge. Damit lässt sich auch eine zyklische Vertauschung von drei Gruppen in einem Schritt korrigieren. Die Reihenfolge der Personen innerhalb einer Gruppe bleibt stabil.
- Die Gruppen werden nach der mittleren Kinderposition geordnet. Bei überlappenden Kinderbereichen können benachbarte Gruppen wechseln, wenn die Zahl der Schnittpunkte zu den bereits platzierten unteren Zeilen sinkt. Unverbundene Gruppen behalten ihren Platz in der Reihenfolge. Jede Person wird einmal dargestellt.
- Der Layouttest für drei unabhängige Elternpaare enthält eine weitere Vorfahrenzeile, damit die bestehende Kreuzungsbewertung ihre untere Kreuzung nicht durch einen einzelnen Tausch auflösen kann. Der Browser-Test bestätigt die Anordnung der sichtbaren Knoten und die Kurven zwischen den beiden Zeilen.

## Risks / Trade-offs

- Bei gemeinsamer Abstammung können verschiedene Pfade über denselben Knoten laufen. Die Projektion erhält den Knoten und seine Beziehungen und verwendet die abgeleitete Reihenfolge zur Reduktion der Kreuzungen.
- Fensterbreite und Filter können die Verteilung der Knoten verändern. Die Ordnung nutzt die relativen Positionen der sichtbaren Zweige und wird vor der Skalierung der Knoten bestimmt.
