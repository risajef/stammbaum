## Context

Die Personenknoten verwenden bisher den Hash der jeweiligen Angabe als Farbton und dieselbe Helligkeit für alle Kategorien.

## Goals / Non-Goals

Die Farbzuordnung soll innerhalb der geöffneten Datei stabil und für mehrere Kategorien gut unterscheidbar sein.

## Decisions

- Sortierte, eindeutige Werte aus dem vollständigen Dokument erhalten Farben in deterministischer Reihenfolge. Die Farbzuordnung wird unabhängig von Suche und Sichtfiltern berechnet.
- Der goldene Winkel verteilt aufeinanderfolgende Farbtöne über den Farbkreis. Drei alternierende Helligkeitsstufen erhöhen den Abstand auch bei ähnlichen Farbtönen. Dunkle Beschriftungen bleiben auf den getönten Flächen lesbar.
- Der bestehende React-Kontext gibt die gewählte Palette an alle Baumansichten weiter.

## Risks / Trade-offs

Wenn Kategorien in der geöffneten Datei hinzukommen oder entfallen, kann die Palette neu zugeordnet werden. Bei sehr vielen Kategorien oder eingeschränktem Farbsehen bleiben einzelne Farben schwer unterscheidbar.
