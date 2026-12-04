## Context

`createGenerationTreeProjector` übernimmt die Generationszuordnung aus `getPersonGenerations` und sortiert jede Zeile nach den X-Positionen der gewöhnlichen Baumdarstellung. `getPersonGenerations` liefert auch die Generationsabstände für die Duplikatsuche. Die Generationsansicht verwendet die gemeinsamen Kantenstile. Ihre Karten können in dichten Zeilen im Verhältnis zur üblichen Kartengrösse sehr klein sein.

## Goals / Non-Goals

Die Generationsansicht bekommt eine auf ihre Zeilen zugeschnittene Anordnung und Grössenberechnung. Der bestehende gefilterte Anzeigegraph liefert Personen und Beziehungen. Die Zeilenzuordnung arbeitet weiterhin mit dem gesamten aktuellen Dokument, damit Filter eine Person innerhalb ihrer Zeile verschieben können und ihre Generationszuordnung stabil bleibt.

## Decisions

- Die vorhandenen Familiengruppen und Ebenen bilden den Ausgangspunkt. Über eine Zeile verbundene Familiengruppen werden gemeinsam verschoben, damit schon benachbarte Eltern und Kinder ihren Abstand behalten. Eine Verschiebung muss die Eltern-Kind-Reihenfolge einhalten und die zusätzliche Zeilenspanne insgesamt verringern. Gleichwertige Anordnungen folgen der bestehenden deterministischen Reihenfolge.
- Die X-Reihenfolge der bisherigen Darstellung ist die Ausgangsreihenfolge. Aufeinanderfolgende Familiengruppen wechseln als Block, wenn dadurch die Zahl der Kreuzungen zwischen Verbindungen desselben Zeilenpaars sinkt. Die Reihenfolge innerhalb eines Blocks dient als stabile Vorgabe.
- Kartengeometrie und Kantenverzierungen erhalten einen gemeinsamen Massstab. Die Kanten verwenden den kleineren Kartenmassstab ihrer Endpunkte für die Linie, das Ende der Kante und das Ehesymbol samt Rahmen. Der Kartenrahmen wird zusammen mit der Karte transformiert. Dimensionslose Anschlusspunkte halten die Pfeilspitzen direkt am Kartenrand.
- Die Proportionen werden am gerenderten Diagramm geprüft. Der Test vergleicht eine gewöhnliche und eine dichte Zeile bei guter Lesbarkeit und berücksichtigt Linien, Pfeile und die Rahmen. Die Layouttests vergleichen die Reihenfolgen und Zeilenabstände an kleinen Teststammbäumen.

## Risks / Trade-offs

- Abstammung über mehrere Familienzweige kann widersprüchliche Abstandsbedingungen erzeugen. Die gemeinsame Zeile von Ehepartnern und die gültige Eltern-Kind-Richtung haben Vorrang vor einer durchgängig benachbarten Anordnung.
- Aufwendige Kreuzungssuche kann die Anzeige grosser Stammbäume bremsen. Die Suche arbeitet mit benachbarten Gruppentauschen und bewertet deren betroffene Verbindungen.
- Sehr kleine Karten und Linien können in der Übersicht unter die Pixelauflösung fallen. Deep Zoom vergrössert sie gemeinsam und macht Verbindungen und Beschriftungen wieder lesbar.
