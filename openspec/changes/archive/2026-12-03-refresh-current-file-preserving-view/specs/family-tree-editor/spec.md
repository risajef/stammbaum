## ADDED Requirements

### Requirement: Die aktuelle YAML-Datei kann aktualisiert werden

Die Arbeitsfläche SHALL eine Aktion „Aktualisieren“ anbieten, sobald eine einzelne YAML-Datei geöffnet oder gespeichert ist. Mit einem verfügbaren Dateihandle SHALL die Aktion genau diese Datei erneut lesen. Ohne Dateihandle SHALL sie einen Dateidialog öffnen und nur eine Auswahl mit demselben Dateinamen akzeptieren. Für ein neues oder noch nicht gespeichertes fusioniertes Dokument SHALL die Aktion deaktiviert sein.

Wenn ungespeicherte Änderungen vorliegen, SHALL vor dem erneuten Lesen die bestehende Bestätigung zum Verwerfen angezeigt werden. Bei Ablehnung der Bestätigung, Abbruch der Dateiauswahl, einem anderen Dateinamen oder einem Lese-, Parse- oder Validierungsfehler SHALL Dokument und Ansichtsstatus unverändert bleiben. Ein anderer Dateiname sowie Lese-, Parse- und Validierungsfehler SHALL verständlich angezeigt werden.

#### Scenario: Geöffnete Datei über ihren Handle erneut lesen

- **GIVEN** eine einzelne Datei wurde über einen Dateihandle geöffnet und extern geändert
- **WHEN** die Benutzerin „Aktualisieren“ auslöst
- **THEN** liest die Anwendung denselben Handle erneut und übernimmt das gültige Dokument

#### Scenario: Upload-Fallback wählt dieselbe benannte Datei erneut aus

- **GIVEN** eine einzelne Datei wurde ohne Dateihandle geöffnet
- **WHEN** die Benutzerin „Aktualisieren“ auslöst und im Dateidialog erneut den gleichen Dateinamen auswählt
- **THEN** übernimmt die Anwendung das gültige Dokument
- **WHEN** stattdessen ein anderer Dateiname gewählt wird
- **THEN** bleibt das bisherige Dokument erhalten und ein verständlicher Fehler erscheint

#### Scenario: Ungespeicherte Änderungen vor dem Aktualisieren schützen

- **GIVEN** das aktuelle Dokument enthält ungespeicherte Änderungen
- **WHEN** die Benutzerin die Verwerfen-Bestätigung ablehnt
- **THEN** wird die Datei nicht neu gelesen und das Dokument bleibt unverändert

#### Scenario: Ungültige Aktualisierung ersetzt das Dokument nicht

- **GIVEN** die ausgewählte Datei kann nicht gelesen, geparst oder validiert werden
- **WHEN** die Aktualisierung abgeschlossen wird
- **THEN** bleiben das aktuelle Dokument und seine Ansicht erhalten und die Anwendung zeigt einen Fehler
