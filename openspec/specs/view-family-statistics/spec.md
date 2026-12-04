# view-family-statistics Specification

## Purpose

Die Familienstatistik wertet die aktuelle Filteransicht des Stammbaums aus und lässt sich direkt aus der App öffnen.

## Requirements

### Requirement: Familienstatistik für die aktuelle Ansicht öffnen

Die App MUST neben „Exportieren“ einen Button „Statistik“ anbieten. Bei jedem Klick MUST sie den vollständigen Familienstatistikbericht lokal anhand des aktuellen Arbeitsstands erstellen und in einem neuen Browser-Tab öffnen. Für die Auswertung MUST sie dieselben Personen und Beziehungen wie der YAML-Export der aktuellen Filteransicht verwenden. Zoom, Bildausschnitt und Layout MUST die Datenauswahl unberührt lassen.

#### Scenario: Ein Ortsfilter blendet ein gemeinsames Kind aus

- **GIVEN** ein Paar und sein gemeinsames Kind sind im Arbeitsbaum erfasst, und ein Ortsfilter lässt nur das Paar in der Ansicht
- **WHEN** die Benutzerin „Statistik“ anklickt
- **THEN** öffnet sich der vollständige Bericht in einem neuen Browser-Tab mit zwei Personen
- **AND** die Ehe zählt als Ehe mit null gemeinsamen Kindern in dieser Ansicht
- **AND** der Bericht enthält keine Angaben zum ausgefilterten Kind

#### Scenario: Ein erneuter Aufruf übernimmt den aktuellen Arbeitsstand

- **GIVEN** die Benutzerin hat bereits einen Bericht geöffnet
- **WHEN** sie den Filter entfernt, eine sichtbare Person ungespeichert umbenennt und „Statistik“ erneut anklickt
- **THEN** enthält der neue Bericht alle Personen des Arbeitsbaums und den geänderten Namen
- **AND** die App zeigt die Änderung weiterhin als ungespeichert an

#### Scenario: Die aktuelle Ansicht enthält keine Personen

- **GIVEN** im Arbeitsbaum sind Personen vorhanden, die aktuelle Filterkombination blendet jedoch alle aus
- **WHEN** die Benutzerin die Toolbar betrachtet
- **THEN** ist „Statistik“ deaktiviert

#### Scenario: Der Browser blockiert den Berichtstab

- **GIVEN** die aktuelle Ansicht enthält Personen und der Browser blockiert das Öffnen eines neuen Tabs
- **WHEN** die Benutzerin „Statistik“ anklickt
- **THEN** zeigt die App eine Fehlermeldung an
- **AND** Arbeitsstand, Filter, Auswahl und Dateistatus bleiben erhalten
