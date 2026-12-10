## Context

Die Arbeitsfläche hat bereits ein mobiles Layout bei einer Breite von höchstens 680 Pixeln.

## Goals / Non-Goals

Auf schmalen Bildschirmen soll der Baum näher an den oberen Bildschirmrand rücken. Die vorhandenen Werkzeuge behalten ihre Funktionen.

## Decisions

Drei Schaltflächen mit `aria-expanded` steuern die vorhandenen Bereiche. Ein gemeinsamer Zustand erlaubt genau einen geöffneten Bereich. Die Bereiche bleiben im DOM und werden auf schmalen Bildschirmen per CSS ausgeblendet, damit Suchtext und Filter beim Einklappen erhalten bleiben. Der geöffnete Filterbereich kann intern gescrollt werden.

## Risks / Trade-offs

Die mobile Darstellung ergänzt einen Klick für Aktionen, die auf dem Desktop direkt verfügbar bleiben.
