## Context

Der Prototyp wurde zuerst separat mit Chromium und einem privaten YAML-Stand gemessen. Die normalen Personenkarten und die vorhandenen Bearbeitungsfunktionen bleiben im sichtbaren Ausschnitt verfügbar.

## Goals / Non-Goals

Die kompakte Darstellung soll den Einstieg bei grossen Bäumen beschleunigen. Ein Wechsel des Speicherformats und weitere Ansichten liegen ausserhalb dieser Änderung.

## Decisions

Ab 1000 projizierten Knoten zeichnet die Bearbeitungsansicht bei Zoomwerten unter 0,65 eine Canvas-Übersicht. Oberhalb davon rendert React Flow Karten aus dem Ausschnitt und einem Randbereich. Unsichtbare Endpunkte liefern Positionsdaten für normale, anklickbare Kanten.

Canvas und Personenkarten verwenden dieselbe Farbkategorie. Die Graphprojektion markiert Kanten der ausgewählten Person, ohne den Beziehungsinspektor zu öffnen.

## Risks / Trade-offs

Die kompakte Darstellung vereinfacht Karten und Kanten. Bei privaten Benchmarks wird nur der lokale Browser verwendet. Personenbezogene Eingaben und Ergebnisse werden nicht eingecheckt.
