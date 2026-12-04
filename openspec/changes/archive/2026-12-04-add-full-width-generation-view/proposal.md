## Why

In grossen Stammbäumen kann eine dicht belegte Generation besonders viel Platz beanspruchen. Eine fensterbreite Generationsansicht macht die Grössenverhältnisse auf einen Blick erkennbar und lässt einzelne Personen durch Zoomen lesen.

## What Changes

- Eine eigene schreibgeschützte Ansicht «Generationen» nutzt die gesamte Fensterbreite. Der Seiteninspektor ist in diesem Modus ausgeblendet.
- Jede belegte Generation bekommt eine gleich breite Zeile. Jede sichtbare Person erhält einen Knoten. Dichtere Zeilen teilen den vorhandenen Platz auf mehr und entsprechend kleinere Knoten auf. Ehe- und Eltern-Kind-Beziehungen zwischen sichtbaren Personen werden gezeichnet.
- Die vorhandenen Filter gelten auch für diese Ansicht. Personen lassen sich auswählen. Der Baum lässt sich verschieben und um den Mauszeiger herum stark vergrössern. Ein Rücksprung zur Übersicht bringt die Zeilen wieder auf Fensterbreite.
- Für den Prototyp ist eine Obergrenze in der Grundgrösse dünn besetzter Zeilen vorgesehen. Die Karten teilen sich die verfügbaren Plätze, und Einzelkarten behalten in der Übersicht ihre übliche Grösse. Dichte Zeilen skalieren Kartengrösse und Beschriftung zusammen.

## Capabilities

### New Capabilities

### Modified Capabilities

- `family-tree-views` erhält die fensterbreite Generationsansicht und ihre Navigation.

## Impact

Betroffen sind der Ansichtswechsel, die Darstellung der Arbeitsfläche und das Layout aus den vorhandenen Personen- und Beziehungsdaten. Die Auswertung verwendet das aktuelle Dokument und die aktiven Filter. Verifiziert wird mit Layout-Tests, Browser-Tests und `npm run verify`.
