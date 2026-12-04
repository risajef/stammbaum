## 1. Fensterbreite Projektion

- [x] 1.1 Einen Browser-Test für die fensterbreite Arbeitsfläche, zwei unterschiedlich dichte Zeilen und den ausgeblendeten Seiteninspektor schreiben. Mit `npm run test:e2e -- e2e/generation-view.spec.ts --workers=2` den erwarteten Fehlschlag beobachten.
- [x] 1.2 Die fensterbreite Generationsprojektion aus sichtbaren Personen und ihren Generationen sowie den Modus «Generationen» anbinden. Den Browser-Test aus 1.1 grün ausführen.
- [x] 1.3 Einen Browser-Test für Filter, eine einmal dargestellte mehrfach verwandte Person, sichtbare Ehen und Eltern-Kind-Verbindungen sowie die leere Ansicht ergänzen. Den erwarteten Fehlschlag im selben Browserlauf beobachten.
- [x] 1.4 Gefilterte Beziehungen und den Leerzustand anbinden. Die Browser-Tests aus 1.1 und 1.3 grün ausführen.
- [x] 1.5 Schützen, dass Personen auswählbar sind und ein Ziehen weder ihren Platz in der Zeile noch ihre gespeicherte Position verändert. Das Verhalten im Browser-Test zuerst rot und mit der schreibgeschützten Interaktion anschliessend grün prüfen.

## 2. Zoom und Suche

- [x] 2.1 Einen Browser-Test schreiben, der auf einen kleinen Knoten am Mauszeiger hineinzoomt, seine lesbare Grösse und die relative Geometrie prüft und zur Fensterbreite zurückkehrt. Vor der Implementierung den erwarteten Fehlschlag beobachten.
- [x] 2.2 Starken Zeigerzoom, Verschieben und Rücksprung zur Fensterbreite anbinden. Mit `npm run test:e2e -- e2e/generation-view.spec.ts --workers=2` den Browser-Test grün ausführen.
- [x] 2.3 Die bestehende Suche mit einem Browser-Test an einer dichten Zeile prüfen. Erst den erwarteten Fehlschlag beobachten, dann Auswahl und Fokussierung auf lesbare Kartengrösse anbinden und den Test grün ausführen.

## 3. Projektprüfung

- [x] 3.1 Die Umsetzungsartefakte prüfen und `npm run verify` sowie `npm run test:e2e -- --workers=2` erfolgreich ausführen.
