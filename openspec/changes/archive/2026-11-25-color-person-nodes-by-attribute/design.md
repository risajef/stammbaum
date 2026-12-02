## Context

Die Baumansichten verwenden denselben Personenknoten. Seine Standardfarben werden durch Geschlecht und Minderjährigkeit bestimmt. Die Knotendaten enthalten die Ortschaft. Der Beruf liegt bereits in den Personendaten vor.

## Goals / Non-Goals

Die Farbwahl ist eine Darstellungseinstellung für die Arbeitsfläche.

## Decisions

- Die App hält den Modus lokal und stellt ihn den Personenknoten per React-Kontext zur Verfügung. Ein Wechsel aktualisiert die Darstellung ohne neue Layoutberechnung.
- Ein deterministischer Farbton aus dem getrimmten Wert hält die Farbe beim Filtern und bei Ansichtswechseln stabil. Die Farben werden als Akzent und als getönte Fläche verwendet. Fehlende Werte nutzen die vorhandene neutrale Darstellung.
- Die Standarddarstellung nutzt die bisherigen CSS-Klassen. Die Logik für Beziehungspunkte, Auswahl und Markierungen bleibt unabhängig vom Farbmodus.

## Risks / Trade-offs

Bei vielen unterschiedlichen Angaben kann es zu ähnlich wirkenden Farben kommen.
