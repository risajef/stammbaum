## ADDED Requirements

### Requirement: Zusammenhängende Komponenten lassen sich einzeln anzeigen

Die Arbeitsfläche MUST eine Auswahl «Komponente» mit der Voreinstellung «Alle Komponenten» anbieten. Jede Person gehört zu einer Komponente des vollständigen Dokuments. Eltern-Kind- und Ehebeziehungen verbinden ihre Endpunkte in beiden Richtungen, unabhängig vom Status. Eine Person ohne Beziehung bildet eine eigene Komponente. Die Auswahl MUST jede Komponente mit dem Namen einer enthaltenen Person und der Personenzahl anbieten. Ist Stefan Weber vorhanden, MUST seine Komponente zuerst unter den einzelnen Komponenten angezeigt und nach ihm benannt werden. Weitere Komponenten MUST absteigend nach Personenzahl und bei Gleichstand in Dokumentreihenfolge erscheinen.

#### Scenario: Komponenten anhand aller Beziehungskanten anzeigen

- **GIVEN** ein Dokument enthält getrennte Gruppen, eine Einzelperson sowie Eltern-Kind- und Ehebeziehungen mit unterschiedlichem Beziehungsstatus
- **WHEN** die Benutzerin die Komponentenauswahl öffnet
- **THEN** sind die Gruppen und die Einzelperson als eigene Einträge mit Personenzahl sichtbar
- **AND** ist die Komponente von Stefan Weber der erste einzelne Eintrag

#### Scenario: Zwischen Komponenten wechseln

- **GIVEN** «Alle Komponenten» ist ausgewählt
- **WHEN** die Benutzerin «Nächste Komponente» und danach «Vorherige Komponente» auslöst
- **THEN** zeigt die Arbeitsfläche zuerst die erste Komponente und danach wieder alle Personen
- **AND** am Anfang und Ende sind die jeweiligen Navigationsaktionen deaktiviert

#### Scenario: Komponente mit Ortsfilter kombinieren

- **GIVEN** eine Komponente enthält Personen aus mehreren Ortschaften und eine andere Komponente enthält ebenfalls Personen aus derselben Ortschaft
- **WHEN** die Benutzerin eine Komponente und die gemeinsame Ortschaft auswählt
- **THEN** zeigt die Arbeitsfläche die Schnittmenge beider Filter
- **AND** Suche und Export verwenden die sichtbare Ansicht
