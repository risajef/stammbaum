## 1. Vorfahrenprojektion

- [x] 1.1 Die Projektionstests für alle vier Ansichten auf reine Ehepartner und einen geschlussfolgerten Elternteil ausrichten. Mit `npm test -- src/graph/graph-view.test.ts` die erwarteten Fehler beobachten.
- [x] 1.2 Die Vorfahrenprojektion korrigieren und den Projektionstest erfolgreich ausführen.

## 2. Integration

- [x] 2.1 Den Exporttest um einen Ehepartner ohne Eltern-Kind-Beziehung ergänzen. Mit `npm test -- src/App.test.tsx -t 'exports the visible projection'` prüfen.
- [x] 2.2 `npm test`, `npm run build`, `npm run test:e2e -- --workers=2` und `openspec validate exclude-spouse-only-direct-ancestors --strict` ausführen.
