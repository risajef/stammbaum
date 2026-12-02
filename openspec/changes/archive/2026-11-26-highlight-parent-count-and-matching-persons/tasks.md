## 1. Elternmarkierung

- [x] 1.1 Einen fehlschlagenden Importtest für 0, 1, 2 und 3 Eltern sowie einen aktiven Ortsfilter ergänzen. Mit `npm test -- src/App.test.tsx -t 'highlights people without exactly two parents'` prüfen.
- [x] 1.2 Den Schalter und den Elternrahmen umsetzen und den Test erfolgreich ausführen.

## 2. Auswahlmarkierung

- [x] 2.1 Einen fehlschlagenden Test für die Kombination beider Markierungen, den Farbmodus und das Aufheben der Auswahl ergänzen. Mit `npm test -- src/App.test.tsx -t 'highlights people matching the selected person'` prüfen.
- [x] 2.2 Die Markierung der passenden Personen umsetzen und den Test erfolgreich ausführen.

## 3. Verifikation

- [x] 3.1 `npm test`, `npm run build`, `npm run test:e2e -- --workers=2` und `openspec validate highlight-parent-count-and-matching-persons --strict` ausführen.
