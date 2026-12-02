## Context

Alle Baumansichten verwenden denselben Personenknoten. Dessen React-Kontext enthält die Einstellungen zur Färbung. Die Arbeitsfläche verwaltet bereits eine gemeinsame Personenauswahl.

## Goals / Non-Goals

Die Markierungen ergänzen die Darstellung der vorhandenen Knoten. Bestehende Auswahl- und Navigationsaktionen lösen die Hervorhebung aus.

## Decisions

- Die Elternzahl verwendet die eindeutigen Eltern-IDs aus dem vorhandenen Familienindex des vollständigen Dokuments.
- Der gemeinsame Darstellungskontext übergibt die Elternmarkierung und die gewählte Kategorie an die Knoten. Der Vergleich verwendet die Orts- oder Berufsangabe ohne äusseren Leerraum. Die Farbe selbst kann bei mehreren Kategorien ähnlich ausfallen.
- Ein dunkler Innenrahmen kennzeichnet die Elternzahl. Ein farbiger Rahmenakzent kennzeichnet zur Auswahl passende Knoten. Beide Markierungen lassen sich ohne Änderung der Knotengrösse kombinieren.

## Risks / Trade-offs

Die Elternzahl bezieht sich auf die dokumentierten Beziehungen und kann sich durch automatische Ableitung ändern.
