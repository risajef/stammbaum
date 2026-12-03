## Why

In der Vorfahren-Vollständigkeit kann eine Person an mehreren Stellen über verschiedene Abstammungslinien vorkommen. Nach der Auswahl eines Segments ist bisher nicht unmittelbar zu erkennen, an welchen weiteren Stellen dieselbe Person im Diagramm steht.

## What Changes

- Alle Segmente der aktuell ausgewählten Person im angezeigten Vorfahren-Vollständigkeitsdiagramm erhalten eine eindeutige Auswahl-Markierung.
- Die Auswahl-Markierung funktioniert zusätzlich zur Korall-Markierung für mehrfach vorkommende Personen.
- Der Filteranker, die Segmentzählungen und die Navigation beim Anklicken bleiben unverändert.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `family-tree-views`: Alle Vorkommen der ausgewählten Person im Vorfahren-Vollständigkeitsdiagramm visuell hervorheben.

## Impact

- Betroffen sind das Vorfahren-Vollständigkeitsdiagramm, seine Einbindung in `App.tsx`, die Diagramm-CSS-Regeln und Komponententests.
- Keine Datenformat-, Abhängigkeits- oder API-Änderung.
- Annahme: Die Auswahl erhält eine eigene sichtbare Kontur; die Korallfüllung für Mehrfachvorkommen bleibt dabei erkennbar.
- Abnahmekriterien: Nach Auswahl eines Segments sind alle Segmente derselben Personen-ID im Diagramm markiert; beim Wechsel der Auswahl wandert die Markierung mit; nicht ausgewählte Segmente und Zählungen bleiben unverändert.
