## Why

Beim Prüfen eines Stammbaums sollen auffällige Elternzahlen und Personen mit demselben Ort oder Beruf direkt sichtbar sein.

## What Changes

- Ein Schalter ergänzt den Rahmen von Personenknoten mit 0, 1 oder mehr als 2 Eltern. Explizite und automatisch abgeleitete Eltern zählen mit.
- Bei einer Personenauswahl erhalten andere sichtbare Personen mit demselben Wert einen Rahmenakzent. Der aktive Farbmodus bestimmt, ob Ortschaft oder Beruf verglichen wird.
- Beide Markierungen können gleichzeitig sichtbar sein.

## Capabilities

### New Capabilities

### Modified Capabilities

- `family-tree-views` erhält zwei visuelle Hervorhebungen für Personenknoten.

## Impact

Die Schalterstellung und die Auswahl gehören zur Darstellung der Arbeitsfläche. Die Elternzahl wird im gesamten geöffneten Stammbaum ermittelt.
