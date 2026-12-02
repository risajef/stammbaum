## Context

Die Ansichtsfilter projizieren einen Teilbaum aus dem vollständigen Dokument. Der Graph verwendet bereits eine ungerichtete Nachbarschaft für Ehe- und Eltern-Kind-Beziehungen.

## Goals / Non-Goals

Die Komponentenauswahl navigiert zwischen zusammenhängenden Teilen des geöffneten Dokuments.

## Decisions

- Die Komponentensuche besucht jede Person und die Endpunkte aller erfassten Kanten. Sie wird aus dem vollständigen Dokument berechnet und bei einer Dokumentänderung aktualisiert.
- Die Komponente von Stefan Weber erhält seinen Namen und den ersten Platz. Weitere Komponenten werden absteigend nach Personenzahl und bei Gleichstand nach der Reihenfolge im Dokument angeboten. Ihr Name stammt von der ersten enthaltenen Person in der Datei.
- Der ausgewählte Eintrag wird über eine enthaltene Person verankert. Die Ansicht schneidet die Komponente mit den übrigen Ansichtsfiltern. Beim Dokumentwechsel gilt wieder «Alle Komponenten».

## Risks / Trade-offs

Filterkombinationen können eine leere Ansicht ergeben. Ein bestehender Komponentenanker folgt seiner Gruppe nach Änderungen der Beziehungen.
