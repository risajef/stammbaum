## MODIFIED Requirements

### Requirement: Die aktuelle Filteransicht kann als YAML exportiert werden

Das System MUST einen zugänglichen Button „Exportieren“ anbieten. Beim Auslösen MUSS die Anwendung genau die aktuell sichtbaren Personen und nur Beziehungen exportieren, deren beide Endpunkte sichtbar sind. Der Export MUSS das bestehende YAML-Schema verwenden, beim erneuten Öffnen gültig sein und darf keine Ansichtsfilter oder sonstigen flüchtigen UI-Zustände enthalten. Wenn kein Filter aktiv ist, MUSS der Export dem vollständigen aktuellen Dokument entsprechen.

#### Scenario: Eine direkte Vorfahrenansicht wird als Teilbaum exportiert

- **GIVEN** die Ansicht zeigt nach dem Filter „Direkte Vorfahren“ nur den Anker und die entlang erfasster Eltern-Kind-Beziehungen erreichbaren Vorfahren
- **WHEN** die Benutzerin „Exportieren“ auslöst
- **THEN** wird eine YAML-Datei mit genau diesen sichtbaren Personen und ihren vollständig sichtbaren Beziehungen erzeugt
- **AND** ausgeblendete Personen und Beziehungen mit ausgeblendeten Endpunkten fehlen

#### Scenario: Ohne Filter bleibt der vollständige Export erhalten

- **GIVEN** keine Ansichtsfilter sind aktiv
- **WHEN** die Benutzerin „Exportieren“ auslöst
- **THEN** enthält die YAML-Datei alle Personen und Beziehungen des aktuellen Dokuments

#### Scenario: Ein gefilterter Export bleibt eigenständig gültig

- **GIVEN** eine sichtbare automatisch abgeleitete Beziehung verweist auf eine Quellbeziehung, deren Endpunkt durch den Filter ausgeblendet ist
- **WHEN** die Benutzerin „Exportieren“ auslöst
- **THEN** bleibt die exportierte YAML-Datei gültig und enthält keine dangling Referenz auf eine ausgeblendete Quellbeziehung
- **AND** die sichtbare Beziehung bleibt mit ihren Endpunkten und ihrem sichtbaren Status erhalten

#### Scenario: Ein leerer Filterexport ist ein gültiges YAML-Dokument

- **GIVEN** die aktuelle Filterkombination lässt keine Person sichtbar
- **WHEN** die Benutzerin „Exportieren“ auslöst
- **THEN** wird ein gültiges YAML-Dokument mit leerer Personen- und Beziehungsliste exportiert
