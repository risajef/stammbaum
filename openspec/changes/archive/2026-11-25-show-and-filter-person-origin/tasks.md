## 1. Anzeige und Navigation

- [x] 1.1 In `src/App.test.tsx` einen zunächst fehlschlagenden YAML-Importtest für Ortschaft am Knoten und Beruf im Inspektor ergänzen.
- [x] 1.2 Die Angaben anzeigen und den Importtest mit `npm test -- src/App.test.tsx -t 'shows imported person metadata'` bestehen.
- [x] 1.3 Einen fehlschlagenden Test für Teiltreffer in Ortschaft und Beruf ergänzen und die Suche erweitern. Mit `npm test -- src/App.test.tsx -t 'finds imported person metadata'` prüfen.

## 2. Ortsfilter und Verifikation

- [x] 2.1 Einen fehlschlagenden Test für Auswahl, Kombination und Zurücksetzen ergänzen und den Ortsfilter an die sichtbare Dokumentprojektion anbinden. Mit `npm test -- src/App.test.tsx -t 'filters by imported origin place'` prüfen.
- [x] 2.2 Einen fehlschlagenden Projektionstest für das automatische Layout bei aktivem Ortsfilter ergänzen und den Filter für das Layout berücksichtigen. Mit `npm test -- src/graph/graph-projection.test.ts -t 'while the origin place filter is active'` prüfen.
- [x] 2.3 Test-Suite, Build und OpenSpec-Validierung mit `npm test`, `npm run build` und `openspec validate show-and-filter-person-origin --strict` ausführen.
