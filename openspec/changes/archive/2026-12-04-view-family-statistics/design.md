## Context

`App` berechnet bereits das gefilterte Dokument für den YAML-Export. Die Capability `family-statistics` beschreibt den Bericht und den Kommandozeilenaufruf. Die Statistikberechnung und der HTML-Renderer liegen derzeit im Kommandozeilenskript, das Node-Dateizugriffe und YAML-Einlesen enthält.

## Goals / Non-Goals

Die App und der Kommandozeilenaufruf teilen sich die Berechnung und den HTML-Renderer. Die Berichtsseite zeigt die Anzahl der Personen mit einer zum jeweiligen Aufruf passenden Beschriftung. Der GUI-Aufruf benötigt keinen Dateizugriff.

## Decisions

- Die Berichtsfunktionen kommen in ein browserfähiges Modul. Der CLI-Einstieg übernimmt Argumente, YAML und Dateizugriff und ruft die gemeinsamen Funktionen auf. Eine Kopie der Berechnungsregeln in der App würde Änderungen an beiden Einstiegspunkten erfordern.
- Der GUI-Aufruf übergibt das aktuelle gefilterte Dokument direkt an die gemeinsamen Funktionen. Ein YAML-Export mit anschließendem Einlesen würde für dieselbe Auswahl einen zusätzlichen Datenumweg verursachen.
- Der Klick öffnet einen leeren Tab synchron. Die App trennt den Zugriff auf das öffnende Fenster und schreibt das vollständig erzeugte HTML-Dokument in den Tab. Der Bericht übernimmt damit das vorhandene Layout samt Dokumenttyp. Die App meldet Fehler an der bestehenden Stelle für Arbeitsablauffehler.

## Risks / Trade-offs

- Popup-Blocker können den Tab verhindern. Die App meldet dies an der bestehenden Stelle für Arbeitsablauffehler.
- Personennamen und Ortsangaben können HTML-Sonderzeichen enthalten. Der gemeinsame Renderer behält seine Maskierung für Berichtsdaten bei.
- Der Bericht ist eine Momentaufnahme. Ein erneuter Klick erzeugt den Bericht für den dann aktuellen Stand.

## Migration Plan

Die Funktion wird mit dem üblichen Produktionsbuild ausgeliefert. Bestehende YAML-Dateien benötigen keine Migration.
