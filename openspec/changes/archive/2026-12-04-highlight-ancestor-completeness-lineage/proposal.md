## Why

Die Vorfahren-Vollständigkeit markiert heute die Plätze der ausgewählten Person. Wer einen Ast untersucht, möchte auch dessen Verlauf zur Wurzel und zu älteren Generationen direkt ablesen können.

## What Changes

- Wählt die Benutzerin eine Person in der Vorfahren-Vollständigkeit oder im Baum, hebt die Anzeige ihre belegten Plätze und die jeweiligen Nachkommenpfade bis zur Wurzel hervor. Die markierten Segmente werden in Richtung Wurzel pro Generation breiter.
- In den älteren Generationen markiert die Anzeige die Vorfahren innerhalb der Breite des jeweils ausgewählten Platzes. Die Elternplätze teilen diese Breite weiter auf.
- Bei Mehrfachvorkommen zeichnet die Anzeige die Pfade und Vorfahrenbereiche für alle Vorkommen der gewählten Person. Auswahl und Mehrfachvorkommen bleiben visuell unterscheidbar.
- Vorgesehene Darstellung für freie Plätze im Vorfahrenbereich ist eine dezente Hintergrundfarbe. Belegte Plätze erhalten eine stärkere Markierung und sind weiterhin am zugänglichen Namen des Segments erkennbar.

## Capabilities

### New Capabilities

### Modified Capabilities

- `family-tree-views` erhält eine Hervorhebung der Abstammungslinien in der Vorfahren-Vollständigkeit.

## Impact

Die Änderung betrifft die Darstellung und die Zuordnung der Segmente in der Vorfahren-Vollständigkeit. Tests prüfen beide Richtungen, Mehrfachvorkommen, fehlende Eltern und wechselnde Auswahl.
