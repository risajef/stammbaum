## MODIFIED Requirements

### Requirement: YAML-Datei als HTML-Statistik auswerten

Das Statistik-Tool SHALL eine YAML-Datei mit `persons` und `relationships` einlesen und eine eigenständige HTML-Datei erzeugen. Die Quelldatei MUST unverändert bleiben, und das erzeugte HTML MUST ohne weitere Laufzeit- oder Netzwerkabhängigkeiten die Diagramme anzeigen können.

#### Scenario: Statistikdatei wird erfolgreich erzeugt

- **WHEN** das Tool mit einer gültigen YAML-Datei und einem Ausgabepfad aufgerufen wird
- **THEN** wird am Ausgabepfad eine HTML-Datei mit den neun Statistikdiagrammen erstellt

#### Scenario: Eingabedatei ist ungültig

- **WHEN** die Eingabedatei fehlt oder `persons` beziehungsweise `relationships` keine Listen sind
- **THEN** beendet sich das Tool mit einer verständlichen Fehlermeldung und erzeugt keine Statistik als gültiges Ergebnis

## ADDED Requirements

### Requirement: Namenshäufigkeiten und Geburtenabstände darstellen

Der Bericht SHALL die bis zu 20 häufigsten Vor- und Nachnamen in zwei Diagrammen darstellen und jeden eingetragenen Namen als Ganzes zählen. Er SHALL Abstände zwischen aufeinanderfolgenden Geburten desselben erfassten Elternpaars in Sechsmonatsklassen darstellen. Teil-Datumsangaben SHALL als Näherungen ausgewiesen werden.

#### Scenario: Ein Elternpaar hat mehrere Kinder

- **WHEN** für ein Elternpaar alle n Geburtsdaten auswertbar sind
- **THEN** trägt es n minus eins Abstände zum Histogramm bei
- **AND** Kinder eines anderen Elternpaars zählen zu dessen eigener Folge

#### Scenario: Reihenfolge ist wegen eines fehlenden Geburtsdatums offen

- **WHEN** mindestens ein Kind des Elternpaars kein auswertbares Geburtsdatum hat
- **THEN** trägt dieses Elternpaar keine Abstände bei
