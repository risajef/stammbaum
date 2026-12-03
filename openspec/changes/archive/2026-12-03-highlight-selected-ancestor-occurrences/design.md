## Context

Siehe `proposal.md` für die Motivation. Das Diagramm wird nur bei aktivem direkten Vorfahrenfilter angezeigt und bleibt an dessen `anchorPersonId` gebunden. Ein Segmentklick aktualisiert bereits die globale Personenauswahl und fokussiert den Knoten, ohne diesen Filteranker zu ändern.

## Goals / Non-Goals

**Goals:**

- Die globale Personenauswahl an das Diagramm weitergeben.
- Alle sichtbaren Segmente mit dieser ID dauerhaft und erkennbar markieren.
- Die bestehende Mehrfachvorkommens-Markierung und die Fokus-Markierung für Tastaturbedienung erhalten.

**Non-Goals:**

- Den Filteranker oder die Berechnung der Vorfahrenplätze verändern.
- Mehrfachvorkommens-Zählungen oder Navigation ändern.

## Decisions

- `AncestorCompleteness` erhält die ID der ausgewählten Person als optionale Anzeigeinformation. `App.tsx` leitet sie aus der Personenauswahl ab; Nicht-Person-Auswahl und fehlende Auswahl liefern keinen Wert.
- Jedes Segment kombiniert unabhängige Klassen für Mehrfachvorkommen und Auswahl, sodass beide Zustände gleichzeitig dargestellt werden können.
- Die Auswahl wird mit einer kontrastreichen inneren Kontur markiert. Das nutzt die vorhandene Segmentfarbe weiter und bleibt auch bei korallfarbenen Wiederholungen sichtbar. Eine reine Farbänderung würde die Mehrfachmarkierung verdecken.

## Risks / Trade-offs

- Sehr schmale Segmente bieten wenig Platz für eine innere Kontur → die Markierung bleibt auf denselben Segment-Buttons wie die bestehende Fokus-Markierung und wird in Komponententests für alle betroffenen Vorkommen geprüft.
