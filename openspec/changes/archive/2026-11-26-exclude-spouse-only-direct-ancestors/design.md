## Context

Die vier Ansichten teilen sich die Auswertung der Vorfahrenlinie. Die Projektion folgt dafür Eltern-Kind-Beziehungen und fügt anschliessend die Ehepartner der direkten Vorfahren hinzu.

## Goals / Non-Goals

Die Vorfahrenlinie entspricht den vorhandenen Eltern-Kind-Beziehungen. Die Änderung betrifft die Ansicht und ihren Export.

## Decisions

- Die vorhandene Suche über Eltern-Kind-Beziehungen liefert die vollständige direkte Vorfahrenlinie inklusive Anker. Der Beziehungsstatus beeinflusst die Auswertung dieser Kanten weiterhin nicht.
- In der erweiterten Ansicht ergänzt die Projektion Geschwister der direkten Vorfahren und deren Partner. Die kombinierten Modi führen diesen Vorfahrenteil mit ihrer jeweiligen bestehenden Nachkommenansicht zusammen.
- Der Regressionstest verwendet eine Person, die sowohl Ehepartner als auch über eine geschlussfolgerte Eltern-Kind-Beziehung verbunden ist, sowie mehrere Personen, die ausschliesslich über eine Ehe verbunden sind.

## Risks / Trade-offs

Eine bereits als Eltern-Kind-Beziehung geführte Zuordnung zählt weiterhin als Vorfahr, einschliesslich geschlussfolgerter Beziehungen.
