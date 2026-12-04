## Why

Wer im Stammbaum einen Familienzweig oder eine Ortschaft untersucht, braucht die Familienstatistik für genau diese Auswahl. Der bisherige Aufruf über die Kommandozeile verarbeitet die übergebene YAML-Datei und erfordert einen zusätzlichen Export für Teilansichten.

## What Changes

- Der Button „Statistik“ neben „Exportieren“ öffnet den bestehenden vollständigen HTML-Bericht in einem neuen Browser-Tab. Jeder Klick verwendet den aktuellen Arbeitsstand einschließlich ungespeicherter Änderungen.
- Die Auswertung übernimmt die Datenauswahl des YAML-Exports. Berücksichtigt werden die Personen der aktuellen Filteransicht und Beziehungen mit zwei darin enthaltenen Endpunkten. Ausgefilterte Kinder fehlen damit auch in den Beziehungsstatistiken. Zoom und Bildausschnitt ändern die Datenauswahl nicht.
- Bei einer Ansicht ohne Personen ist der Button deaktiviert. Kann der Bericht nicht geöffnet werden, zeigt das GUI eine Fehlermeldung an.
- Die Auswertung läuft lokal im Browser. Der bisherige Berichtsumfang, der YAML-Export und der Kommandozeilenaufruf bleiben verfügbar.

## Capabilities

### New Capabilities

- `view-family-statistics` ermöglicht den Aufruf der Familienstatistik für die aktuelle Filteransicht.

### Modified Capabilities

## Impact

Betroffen sind die Toolbar der App und der gemeinsame Code für Statistikberechnung und HTML-Bericht. Die Umsetzung benötigt keine neue Abhängigkeit, keinen Server und keine Änderung am YAML-Schema. GUI-Tests prüfen den gefilterten Bericht, und `npm run verify` prüft unter anderem die bisherigen Skripttests und den Produktionsbuild.
