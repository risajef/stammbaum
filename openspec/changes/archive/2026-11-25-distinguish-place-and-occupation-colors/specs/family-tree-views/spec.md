## MODIFIED Requirements

### Requirement: Personenknoten lassen sich nach Geschlecht, Ortschaft oder Beruf einfärben

Die Arbeitsfläche MUST eine Auswahl «Färbe nach» mit den Optionen «Geschlecht», «Ortschaft» und «Beruf» anbieten. «Geschlecht» MUST beim Start aktiv sein und die bisherige Einfärbung verwenden. In den anderen Modi MUST derselbe angegebene Wert dieselbe Farbe erhalten. Die Farbzuordnung MUST alle Kategorien der geöffneten Datei berücksichtigen und Farbton sowie Helligkeit variieren. Fehlende oder leere Werte MUST neutral dargestellt werden. Die Auswahl MUST in allen Baumansichten gelten und ausschliesslich die Darstellung der Personenknoten ändern.

#### Scenario: Nach Ortschaft und Beruf einfärben

- **GIVEN** mehrere sichtbare Personen teilen eine Ortschaft oder einen Beruf und mindestens eine Angabe fehlt
- **WHEN** die Benutzerin zwischen «Geschlecht», «Ortschaft» und «Beruf» wechselt
- **THEN** verwenden gleiche Angaben im jeweiligen Modus dieselbe Farbe und fehlende Angaben die neutrale Farbe
- **AND** bei «Geschlecht» gelten wieder die bisherigen Knotenfarben

#### Scenario: Die Farbwahl gilt in allen Baumansichten

- **GIVEN** die Benutzerin hat eine Einfärbung gewählt
- **WHEN** sie die Baumansicht wechselt
- **THEN** bleibt die gewählte Farbzuordnung für die Personenknoten sichtbar

#### Scenario: Mehrere Kategorien sind auch bei aktivem Filter unterscheidbar

- **GIVEN** die geöffnete Datei enthält mehrere Ortschaften und Berufe
- **WHEN** die Benutzerin nach Ortschaft oder Beruf einfärbt und danach eine Ortschaft filtert
- **THEN** verwendet die Farbzuordnung unterschiedliche Farbtöne und Helligkeitsstufen
- **AND** jeder weiterhin sichtbare Knoten behält seine zugewiesene Farbe
