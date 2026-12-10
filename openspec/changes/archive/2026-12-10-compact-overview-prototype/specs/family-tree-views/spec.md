## ADDED Requirements

### Requirement: Grosse Bäume kompakt bearbeiten

Die Bearbeitungsansicht MUST grosse gefilterte oder ungefilterte Bäume bei kleiner Vergrösserung kompakt anzeigen und beim Hineinzoomen bedienbare Personenkarten darstellen.

#### Scenario: Vom kompakten Baum zur bearbeitbaren Person wechseln

- **GIVEN** ein grosser Baum ist in der Bearbeitungsansicht geöffnet
- **WHEN** der Benutzer in einen Bereich hineinzoomt
- **THEN** die Karten im Ausschnitt erscheinen und öffnen bei Auswahl den Personeninspektor
- **AND** die Gesamtansicht lässt sich wiederherstellen

#### Scenario: Farbkategorie ändert sich in der kompakten Übersicht

- **GIVEN** die kompakte Übersicht ist sichtbar
- **WHEN** der Benutzer die Färbung nach Ortschaft wählt
- **THEN** die Übersicht übernimmt die Ortsfarben der Personenkarten sofort

### Requirement: Verbindungen am Rand des Ausschnitts anzeigen

Die Detailansicht MUST eine Verbindung darstellen, sobald mindestens einer ihrer Endpunkte sichtbar ist.

#### Scenario: Ein Endpunkt liegt ausserhalb des Ausschnitts

- **WHEN** nur der Anfang oder nur das Ende einer Verbindung im Ausschnitt liegt
- **THEN** der sichtbare Teil der Verbindung bleibt dargestellt

### Requirement: Verbindungen der ausgewählten Person hervorheben

Die Bearbeitungsansicht MUST die direkten Verbindungen einer ausgewählten Person in der Detailansicht und der kompakten Übersicht hervorheben.

#### Scenario: Auswahl wechselt oder wird aufgehoben

- **WHEN** der Benutzer eine andere Person auswählt oder die Auswahl aufhebt
- **THEN** die Hervorhebung folgt der aktuellen Auswahl und verschwindet bei aufgehobener Auswahl
