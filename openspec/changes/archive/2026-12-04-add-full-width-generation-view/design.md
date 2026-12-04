## Context

Die Arbeitsfläche kennt mehrere Ansichtsmodi, eine gefilterte Dokumentprojektion und die Generationszuordnung für Personen. Die gewöhnliche Baumansicht nutzt React Flow mit einem Zoomlimit von 1,4 und teilt die Fensterbreite mit dem Detailinspektor. [Vorschlag](proposal.md)

## Goals / Non-Goals

Der Prototyp beschränkt sich auf eine visuelle Projektion mit Navigation. Seine Positionen und sein Zoom sind Ansichtsstatus. Die Implementierung nutzt das vorhandene Dokumentmodell und die bestehenden Filter.

## Decisions

- Der Modus «Generationen» erhält eine eigene Projektion und einen eigenen Zoomzustand. Die Arbeitsfläche verwendet dort eine Spalte mit Fensterbreite. Der Detailinspektor wird in diesem Modus ausgeblendet. Ansichtswechsel und Filter bleiben in der gemeinsamen Werkzeugleiste erreichbar.
- Generationen und Reihenfolge kommen aus der vorhandenen Baumlogik. Die Generationszuordnung basiert auf dem aktuellen Gesamtdokument, und die Filter bestimmen die Plätze innerhalb jeder Zeile. Eine gleichmässige Unterteilung der Breite richtet die Knoten aus. Dichte Zeilen skalieren Karte und Text gemeinsam. Schwach belegte Zeilen verwenden Karten bis zur üblichen Grösse und verteilen ihre Mittelpunkte über die Breite.
- Der Zoom transformiert Karten und Kanten gemeinsam. Der Punkt unter dem Mauszeiger liefert den Ursprung für die nächste Skalierung. Beim Öffnen und Zurücksetzen gilt die Breite der Arbeitsfläche als Ausgangsmassstab. Die Vertikale ist über Verschieben erreichbar. Die Suche fokussiert den Treffer anhand seiner angezeigten Kartengrösse.
- React Flow übernimmt die Navigation. Die Projektion berechnet für sehr dichte Zeilen eine grössere interne Breite und einen kleineren Startzoom. Die Karten behalten so messbare Abmessungen für die Verbindungspunkte, auch wenn sie in der fensterbreiten Ansicht nur einen Bruchteil eines Pixels belegen. Die Darstellung einer normalen Karte und weitere Zoomschritte sind auch für die dichteste Zeile erreichbar. Der Browser-Test prüft eine Zeile mit 80 Personen.

## Risks / Trade-offs

- Dichte Zeilen sind in der Übersicht teilweise kleiner als ein Bildschirmpixel. Zoom und die vorhandene Personensuche geben Zugang zu diesen Karten.
- Extreme Vergrösserung stösst an die Darstellungsgrenzen des Browsers. Die Navigation hält Koordinaten und Transformationen endlich. Der Zoomrahmen richtet sich nach der kleinsten Karte und den darstellbaren Koordinaten.
- Eheverbindungen können durch dazwischenliegende Karten führen. Die Reihenfolge orientiert sich an der vorhandenen Baumdarstellung, sodass zusammengehörende Personen möglichst nah bleiben.

## Migration Plan

Die zusätzliche Ansicht wird mit dem üblichen App-Build ausgeliefert. Die Dokumentprojektion arbeitet auf dem bestehenden YAML-Format.
