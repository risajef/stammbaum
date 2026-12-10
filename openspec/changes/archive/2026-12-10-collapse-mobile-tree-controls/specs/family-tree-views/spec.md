## ADDED Requirements

### Requirement: Werkzeuge auf schmalen Bildschirmen einklappen

Auf schmalen Bildschirmen MUST die Arbeitsfläche aufklappbare Bereiche für Suche, Filter und Bearbeitung anbieten und den Stammbaum bei geschlossenen Bereichen direkt darunter zeigen.

#### Scenario: Mobile Arbeitsfläche öffnen

- **WHEN** die Seite auf einem schmalen Bildschirm geöffnet wird
- **THEN** Suche, Filter und Bearbeitung sind zunächst geschlossen und einzeln aufrufbar

#### Scenario: Zwischen Werkzeugen wechseln

- **GIVEN** ein Werkzeugbereich ist geöffnet
- **WHEN** ein anderer Bereich geöffnet wird
- **THEN** der vorherige Bereich schliesst und sein Eingabezustand bleibt erhalten
- **AND** ein erneuter Klick auf den offenen Bereich schliesst ihn

#### Scenario: Arbeitsfläche am Desktop öffnen

- **WHEN** die Seite auf einem breiten Bildschirm geöffnet wird
- **THEN** Suche, Filter und Bearbeitung sind direkt bedienbar
