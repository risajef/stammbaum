## 1. Linie für einen ausgewählten Platz

- [x] 1.1 In `src/components/AncestorCompleteness.test.tsx` den Pfad von einer Grossmutter zur Wurzel, den gleich breiten Zweig nach unten und die dezente Fläche für einen freien Elternplatz prüfen. Mit `npm run test:unit -- src/components/AncestorCompleteness.test.tsx` den erwarteten Fehlschlag beobachten.
- [x] 1.2 Die Vorfahrenprojektion um die Platzzuordnung für die Linie ergänzen und die Markierung an die vorhandene Auswahl anbinden. Den Test aus 1.1 und `npm run test:unit -- src/graph/graph-view.test.ts` grün ausführen.

## 2. Mehrfachvorkommen und Auswahlwechsel

- [x] 2.1 Den Komponententest um sämtliche Vorkommen einer Person sowie um die visuell unterscheidbaren Marken für Linie, Auswahl und Mehrfachvorkommen ergänzen. Den erwarteten Fehlschlag beobachten und die Markierung für alle Pfade umsetzen.
- [x] 2.2 Auswahl der Wurzel, Abwahl und Wechsel zu einer Person ausserhalb des Diagramms im Komponententest absichern. Den Test vor den nötigen Änderungen rot und anschliessend grün ausführen.
- [x] 2.3 Die Platzbreiten und die Unterscheidbarkeit der Markierungen mit einer belegten und einer lückenhaften Testfamilie im Browser überprüfen. `npm run verify` und `npm run test:e2e -- --workers=2` erfolgreich ausführen.
