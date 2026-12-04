## Context

Die Generationsprojektion berechnet die Kartengrösse je Zeile. Die vertikale Position wird bisher mit einem festen Abstand zur letzten Zeile fortgeschrieben.

## Decisions

- Vor der Platzierung einer Zeile berechnet die Projektion den Abstand aus der zuvor platzierten und der aktuellen Kartenhöhe. Die kleinere Höhe wird halbiert. Die bestehende Viewport-Transformation vergrössert Karten und Abstand gemeinsam.
- Zwei Zeilen mit normalgrossen Karten von 88 Pixeln haben in der Übersicht einen Abstand von 44 Pixeln. Bei unterschiedlich grossen Karten folgt der Abstand der kleineren Zeile.
