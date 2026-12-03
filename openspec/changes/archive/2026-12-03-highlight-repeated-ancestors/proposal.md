## Why

Bei Verwandtenehen kann dieselbe Person mehrere Vorfahrenplätze belegen. Derzeit wird das nur im zugänglichen Namen und Tooltip erwähnt; im Diagramm selbst sind die Wiederholungen schwer zu erkennen.

## What Changes

- Alle belegten Plätze einer Person, die im gesamten dargestellten Vorfahren-Diagramm mehrfach vorkommt, erhalten dieselbe farbliche Hervorhebung.
- Einmalige Personenplätze und die bestehenden Zählungen, Platzierungen, Tooltips und Navigation bleiben unverändert.

**Annahme:** Mehrfachvorkommen werden wie bisher über alle dargestellten Generationen anhand der Personen-ID gezählt.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `family-tree-views`: Mehrfach vorkommende Personenplätze in der Vorfahren-Vollständigkeit visuell hervorheben.

## Impact

Die Komponente für Vorfahren-Vollständigkeit, ihre Styles und Komponententests sind betroffen. Es sind keine Daten- oder Abhängigkeitsänderungen nötig.
