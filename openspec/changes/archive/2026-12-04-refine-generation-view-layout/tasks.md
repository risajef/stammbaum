## 1. Generationen und horizontale Reihenfolge

- [x] 1.1 In `src/graph/graph-projection.test.ts` den vermeidbaren Sprung eines Elternpaars und den unvermeidbaren Abstand zweier unterschiedlich langer Pfade abbilden. Mit `npm run test:unit -- src/graph/graph-projection.test.ts` den erwarteten Fehlschlag für den vermeidbaren Sprung beobachten.
- [x] 1.2 Die Zeilenzuordnung für «Generationen» so korrigieren, dass Eltern nach Möglichkeit direkt über ihren Kindern liegen und Ehepartner auf derselben Höhe bleiben. Die Layouttests aus 1.1 grün ausführen.
- [x] 1.3 Einen Layouttest für zwei vertauschbare Elternpaare und die Reihenfolge ihrer jeweiligen Kinder ergänzen. Den erwarteten Fehlschlag beobachten und dann die Gruppenreihenfolge korrigieren. `npm run test:unit -- src/graph/graph-projection.test.ts` muss erfolgreich sein.

## 2. Proportionale Kanten und Rahmen

- [x] 2.1 In `e2e/generation-view.spec.ts` die Proportionen der Linien, Pfeilspitzen, Ehesymbole und ihrer Rahmen sowie der Kartenrahmen in dichter und dünner Zeile prüfen. Mit `npm run test:e2e -- e2e/generation-view.spec.ts --workers=2` den erwarteten Fehlschlag beobachten.
- [x] 2.2 Die Grössenberechnung für Kartenrahmen und Kantendetails anpassen und den Browser-Test bei tiefer Vergrösserung grün ausführen.

## 3. Projektprüfung

- [x] 3.1 Die Layout- und Browser-Regressionen sowie die übrigen Ansichten mit `npm run verify` und `npm run test:e2e -- --workers=2` prüfen.
