## Context

`getAncestorCompleteness` stellt belegte Plätze je Generation bereit. Bei der Berechnung teilt jeder Platz seine Breite auf zwei mögliche Elternplätze auf. `AncestorCompleteness` verwendet die zentrale Personenauswahl und markiert bereits alle Plätze mit derselben Personen-ID.

## Goals / Non-Goals

Die Anzeige leitet die Linienmarkierung aus den dargestellten Plätzen und der Personenauswahl ab. Die Abstammungsberechnung, die Platzstatistik und die Navigation über belegte Segmente sind die Grundlage für die Darstellung.

## Decisions

- Beim Aufbau der Vorfahrenplätze erhält jeder Platz einen Zweig aus den Positionen links und rechts entlang des Pfads. Dieselbe Person kann mehrere Platzkennungen haben. Gemeinsame Präfixe verbinden jeden Platz mit seinen konkreten jüngeren und älteren Verwandten im Diagramm.
- Für jeden ausgewählten Platz bestimmt die Anzeige den übergeordneten Platz in den jüngeren Zeilen und den gleich breiten Bereich in den älteren Zeilen. Die Wurzel entspricht der ganzen Zeilenbreite und ist über ihren Namen im Kopf der Anzeige sichtbar. Wenn ein Bereich schon in einem grösseren enthalten ist, wird nur der grössere gezeichnet.
- Hintergrundbereiche hinter den vorhandenen Segment-Buttons markieren den Verlauf, einschliesslich freier Plätze. Eine separate Markierung belegter Segmente hebt die zugehörigen Personen hervor. Der Hintergrund hat keine Interaktion. Die aktuelle Person und ein mehrfach vorkommender Platz behalten unterscheidbare Markierungen.

## Risks / Trade-offs

- In tiefen Generationen gibt es wesentlich mehr theoretische als belegte Plätze. Die Darstellung berechnet Hintergrundbereiche aus den belegten Pfaden, ohne jeden freien Platz einzeln zu rendern.
- Sehr tiefe Zweige können auf dem Bildschirm schmaler als ein Pixel werden. Die Markierung verwendet dieselben Positionen wie die vorhandenen Segmente. Für die Zuordnung dienen die Zweige im Diagramm, damit gerundete Prozentwerte keine benachbarten Linien vermischen.
