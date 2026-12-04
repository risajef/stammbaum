## 1. Elternzweige von unten nach oben ordnen

- [x] 1.1 In `src/graph/graph-projection.test.ts` drei getrennte Elternpaare mit vertauschter Ausgangsreihenfolge und einer weiteren Vorfahrenzeile abbilden. Mit `npm run test:unit -- src/graph/graph-projection.test.ts` den erwarteten Fehlschlag beobachten.
- [x] 1.2 Die horizontalen Familiengruppen von der untersten Zeile nach oben nach ihren jeweiligen Kindern anordnen. Die Layouttests für Reihenfolge, Zeilensprünge und getrennte Zweige grün ausführen.
- [x] 1.3 Die gemeinsame Vorfahrin zweier Zweige mit einem Layouttest absichern. Die Projektion muss die Vorfahrin einmal mit beiden Verbindungen darstellen und dieselbe Reihenfolge wiederholt liefern.

## 2. Darstellung und Projektprüfung

- [x] 2.1 Den Fall mit drei Elternpaaren in `e2e/generation-view.spec.ts` prüfen. Die sichtbaren Eltern-Kind-Kurven müssen zwischen den betreffenden Zeilen kreuzungsfrei sein. `npm run test:e2e -- e2e/generation-view.spec.ts --workers=2` ausführen.
- [x] 2.2 `npm run verify` und `npm run test:e2e -- --workers=2` erfolgreich ausführen.
