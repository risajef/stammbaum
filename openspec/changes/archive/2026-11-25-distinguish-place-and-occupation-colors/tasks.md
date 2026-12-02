## 1. Farbzuordnung

- [x] 1.1 Den YAML-Importtest um Helligkeitsunterschiede und stabile Farben unter einem Ortsfilter erweitern. Mit `npm test -- src/App.test.tsx -t 'colors person nodes by gender'` den erwarteten Fehler beobachten.
- [x] 1.2 Unterschiedliche Farbtöne und Helligkeiten aus den Kategorien des Dokuments ableiten. Denselben Importtest erfolgreich ausführen.

## 2. Verifikation

- [x] 2.1 `npm test`, `npm run build`, `npm run test:e2e -- --workers=2` und `openspec validate distinguish-place-and-occupation-colors --strict` ausführen.
