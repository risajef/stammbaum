## Context

Die YAML-Persistenz unterstützt `originPlace` und `occupation` als optionale Zeichenketten. Die Arbeitsflächen verwenden gemeinsame Personenknoten und eine gemeinsame gefilterte Dokumentprojektion.

## Goals / Non-Goals

Vorhandene Metadaten werden in der Ansicht verwendet. Der Inspektor behandelt den Beruf als lesende Angabe.

## Decisions

- Die Ortschaft erscheint als kurze Textzeile im bestehenden Personenknoten. Die vorhandenen Knotenfarben behalten ihre Bedeutung für Geschlecht und Alter.
- Die Ortsauswahl verwendet sortierte, eindeutige Ortswerte aus dem gesamten Dokument. Äusserer Leerraum wird bei Anzeige und Ortsvergleich ignoriert. Die Auswahl schneidet die vorhandene sichtbare Personenmenge mit den Personen des gewählten Orts. Dadurch verwenden Suche, Arbeitsflächen und gefilterter Export dieselbe Teilmenge.
- Der Ortsfilter wird beim Dokumentwechsel und beim Zurücksetzen der Ansichtsfilter für die Duplikatnavigation zurückgesetzt. Die Suche prüft Name, Ort und Beruf jeweils als Teilstring und behält Trefferreihenfolge und Navigation bei.

## Risks / Trade-offs

Lange Ortsnamen können im Knoten gekürzt erscheinen. Der vollständige Wert steht als Tooltip auf dem Ortsnamen zur Verfügung.
