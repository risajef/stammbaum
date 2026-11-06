## ADDED Requirements

### Requirement: Kalenderdaten werden konsistent validiert

Das Statistik-Tool MUST dieselben gueltigen Teil-Kalenderdaten wie der Editor erkennen. Ungueltige Kalendertage DARF es nicht als exakte Altersbeobachtung auswerten.

#### Scenario: Ungueltiger Februartag
- **WHEN** eine Person ein Geburtsdatum 1900-02-31 besitzt
- **THEN** wird sie ohne Abbruch der uebrigen Statistik aus den Altersbeobachtungen ausgeschlossen

#### Scenario: Gueltiger Schalttag
- **WHEN** eine Person ein Geburtsdatum 2000-02-29 und ein auswertbares Todesdatum besitzt
- **THEN** wird ihr Alter weiterhin ausgewertet
