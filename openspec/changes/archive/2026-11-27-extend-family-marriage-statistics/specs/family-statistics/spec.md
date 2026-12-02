## MODIFIED Requirements

### Requirement: YAML-Datei als HTML-Statistik auswerten

Das Statistik-Tool SHALL eine YAML-Datei mit `persons` und `relationships` einlesen und eine eigenständige HTML-Datei erzeugen. Die Quelldatei MUST unverändert bleiben, und das erzeugte HTML MUST ohne weitere Laufzeit- oder Netzwerkabhängigkeiten die Diagramme anzeigen können.

#### Scenario: Statistikdatei wird erfolgreich erzeugt

- **WHEN** das Tool mit einer gültigen YAML-Datei und einem Ausgabepfad aufgerufen wird
- **THEN** wird am Ausgabepfad eine HTML-Datei mit den sechs Statistikdiagrammen erstellt

#### Scenario: Eingabedatei ist ungültig

- **WHEN** die Eingabedatei fehlt oder `persons` beziehungsweise `relationships` keine Listen sind
- **THEN** beendet sich das Tool mit einer verständlichen Fehlermeldung und erzeugt keine Statistik als gültiges Ergebnis

### Requirement: Zeit bis zur Wiederheirat auswerten

Das Tool SHALL für jede Person mit einer vorherigen Ehe, einem bekannten Todesdatum des vorherigen Ehepartners und einer folgenden datierten Eheschließung den zeitlichen Abstand zwischen dem Tod des vorherigen Ehepartners und dem Beginn der folgenden Ehe berechnen und als Histogramm mit Einjahresintervallen darstellen. Teil-Datumsangaben MUST als Näherungen gekennzeichnet werden.

#### Scenario: Vorheriger Ehepartner ist verstorben und Wiederheirat ist datiert

- **WHEN** eine Person eine vorherige Ehe mit einem verstorbenen Ehepartner und eine folgende Eheschließung mit Startdatum besitzt
- **THEN** wird der Zeitraum vom Todesdatum des vorherigen Ehepartners bis zum Startdatum der folgenden Ehe im Histogramm dargestellt

#### Scenario: Todesdatum des vorherigen Ehepartners fehlt

- **WHEN** die vorherige Ehe, der Tod des vorherigen Ehepartners oder das Startdatum der folgenden Ehe nicht auswertbar ist
- **THEN** erzeugt dieses Ehepaar keinen Wiederheirats-Abstand und verhindert nicht die Erzeugung der übrigen Diagramme

## ADDED Requirements

### Requirement: Ehedauer, Anzahl und Auflösungsgründe darstellen

Das Tool SHALL die Zahl erfasster Ehen pro Person einschließlich null, undatierter und abgeleiteter Ehen darstellen. Es SHALL Auflösungsgründe als Scheidungshinweis, wahrscheinlichen Tod oder unbekannt ausweisen. Die Ehedauer setzt einen auswertbaren Start und ein plausibel abgeleitetes Ende voraus.

#### Scenario: Scheidungshinweis im Ehekommentar

- **WHEN** ein Ehekommentar einen Scheidungshinweis enthält
- **THEN** zählt die Ehe als Scheidungshinweis

#### Scenario: Ein Todesfall erklärt das Eheende

- **WHEN** ein Partner nach Ehestart stirbt und kein Scheidungshinweis oder eine frühere Folgeehe vorliegt
- **THEN** zählt die Ehe als wahrscheinlicher Tod und ihre Dauer erscheint im Diagramm
