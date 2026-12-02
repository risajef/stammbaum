# family-statistics Specification

## Purpose

Dieses Tool liefert eine reproduzierbare, lokal öffnende HTML-Übersicht über Alters- und Heiratsmuster aus einer Stammbaum-YAML, ohne die Quelldaten zu verändern.

## Requirements

### Requirement: YAML-Datei als HTML-Statistik auswerten

Das Statistik-Tool SHALL eine YAML-Datei mit `persons` und `relationships` einlesen und eine eigenständige HTML-Datei erzeugen. Die Quelldatei MUST unverändert bleiben, und das erzeugte HTML MUST ohne weitere Laufzeit- oder Netzwerkabhängigkeiten die Diagramme anzeigen können.

#### Scenario: Statistikdatei wird erfolgreich erzeugt

- **WHEN** das Tool mit einer gültigen YAML-Datei und einem Ausgabepfad aufgerufen wird
- **THEN** wird am Ausgabepfad eine HTML-Datei mit den neun Statistikdiagrammen erstellt

#### Scenario: Eingabedatei ist ungültig

- **WHEN** die Eingabedatei fehlt oder `persons` beziehungsweise `relationships` keine Listen sind
- **THEN** beendet sich das Tool mit einer verständlichen Fehlermeldung und erzeugt keine Statistik als gültiges Ergebnis

### Requirement: Personenalter histogrammieren

Das Tool SHALL für jede Person mit auswertbarem Geburtsdatum und auswertbarem Todesdatum das Alter beim Tod berechnen und als Histogramm darstellen. Personen ohne Todesdatum MUESSEN aus dieser Auswertung ausgeschlossen werden; das gewählte Auswertungsdatum DARF nicht als Ersatz-Ende für ein unbekanntes Todesdatum verwendet werden. Teil-Datumsangaben MUST über ihre bekannten Bestandteile berücksichtigt und als Näherungen gekennzeichnet werden. Die x-Achse MUSS nur die Altersklassen bis zum höchsten tatsächlich vorhandenen Alterswert darstellen und darf nicht durch ausgeschlossene Personen oder einen künstlichen Auswertungszeitpunkt verlängert werden.

#### Scenario: Lebende und verstorbene Personen werden berücksichtigt

- **WHEN** Personen sowohl ein Todesdatum als auch kein Todesdatum haben
- **THEN** verwendet das Tool für Verstorbene das Alter beim Tod
- **AND** Personen ohne Todesdatum erscheinen nicht im Personenalter-Histogramm, auch wenn ein Auswertungsdatum angegeben ist

#### Scenario: Historische Personen ohne Todesdatum erzeugen keinen unrealistischen Ausreißer

- **GIVEN** eine Person hat ein sehr frühes Geburtsjahr, aber kein Todesdatum
- **WHEN** die Statistik mit einem späteren Auswertungsdatum erzeugt wird
- **THEN** wird diese Person nicht als mehrere hundert Jahre alt gezählt
- **AND** die x-Achse endet bei der höchsten Altersklasse der auswertbaren Todesalter

#### Scenario: Geburtsdatum fehlt

- **WHEN** eine Person kein gültiges Geburtsdatum besitzt
- **THEN** wird diese Person aus dem Personenalter-Histogramm ausgeschlossen, ohne die übrigen Auswertungen abzubrechen

### Requirement: Heiratsalter nach Kinderzahl auswerten

Das Tool SHALL das Heiratsalter beider Ehepartner für jede Ehe mit gültigem Ehestart und Geburtsdatum als Histogramm mit Fünfjahresgruppen darstellen. Zusätzlich SHALL es die Anzahl gemeinsamer, in den Eltern-Kind-Beziehungen beider Ehepartner verknüpfter Kinder je erfasster Ehe als separates Histogramm darstellen.

#### Scenario: Ehe mit bekannten Daten und Kindern

- **WHEN** eine Ehe ein Startdatum, beide Geburtsdaten und gemeinsame Kinder besitzt
- **THEN** erscheinen beide Heiratsalter im Altershistogramm
- **AND** erscheint die gemeinsame Kinderzahl einmal im separaten Kinderzahlhistogramm

#### Scenario: Heiratsalter wird unabhängig von der Kinderzahl gezählt

- **WHEN** eine Ehe ein Startdatum und die Ehepartner auswertbare Geburtsdaten besitzen
- **THEN** erscheinen beide Heiratsalter im eigenen Histogramm

#### Scenario: Gemeinsame Kinderzahl wird je Ehe gezählt

- **WHEN** eine Eherelation beide Ehepartner mit bekannten gemeinsamen Kindern verknüpft
- **THEN** erscheint genau eine Beobachtung mit der Anzahl ihrer gemeinsamen Kinder im Kinderzahlhistogramm
- **AND** Beziehungen zu Kindern, die nicht bei beiden als Eltern verknüpft sind, erhöhen diese Zahl nicht

#### Scenario: Unvollständige Heiratsdaten

- **WHEN** das Ehestartdatum oder das Geburtsdatum eines Ehepartners fehlt beziehungsweise ungültig ist
- **THEN** wird nur das nicht auswertbare Heiratsalter ausgelassen
- **AND** das Heiratsalterdiagramm bleibt für andere gültige Beobachtungen verfügbar

#### Scenario: Heiratsalter oder Kinderzahl hat unvollständige Daten

- **WHEN** Ehestart oder Geburtsdatum für ein Heiratsalter fehlt
- **THEN** wird nur dieses Heiratsalter ausgelassen
- **WHEN** eine Ehe undatierte Kinder oder keinen Ehestart besitzt
- **THEN** kann ihre Kinderzahl dennoch ausgewertet werden, sofern beide Ehepartner bekannt sind

### Requirement: Zeit bis zur Wiederheirat auswerten

Das Tool SHALL für jede Person mit einer vorherigen Ehe, einem bekannten Todesdatum des vorherigen Ehepartners und einer folgenden datierten Eheschließung den zeitlichen Abstand zwischen dem Tod des vorherigen Ehepartners und dem Beginn der folgenden Ehe berechnen und als Histogramm mit Einjahresintervallen darstellen. Teil-Datumsangaben MUST als Näherungen gekennzeichnet werden.

#### Scenario: Vorheriger Ehepartner ist verstorben und Wiederheirat ist datiert

- **WHEN** eine Person eine vorherige Ehe mit einem verstorbenen Ehepartner und eine folgende Eheschließung mit Startdatum besitzt
- **THEN** wird der Zeitraum vom Todesdatum des vorherigen Ehepartners bis zum Startdatum der folgenden Ehe im Histogramm dargestellt

#### Scenario: Todesdatum des vorherigen Ehepartners fehlt

- **WHEN** die vorherige Ehe, der Tod des vorherigen Ehepartners oder das Startdatum der folgenden Ehe nicht auswertbar ist
- **THEN** erzeugt dieses Ehepaar keinen Wiederheirats-Abstand und verhindert nicht die Erzeugung der übrigen Diagramme

### Requirement: Diagrammbeschriftungen lesbar darstellen

Die erzeugte HTML-Datei SHALL die Beschriftungen der Histogramm-x-Achsen so darstellen, dass benachbarte Klassenlabels bei vielen Klassen nicht horizontal überlagert werden.

#### Scenario: Histogramm enthält viele Altersklassen

- **WHEN** ein Histogramm mehrere benachbarte Klassen auf der x-Achse enthält
- **THEN** werden die Klassenlabels vertikal oder in einer vergleichbar platzsparenden Ausrichtung dargestellt und bleiben lesbar

### Requirement: Kalenderdaten werden konsistent validiert

Das Statistik-Tool MUST dieselben gueltigen Teil-Kalenderdaten wie der Editor erkennen. Ungueltige Kalendertage DARF es nicht als exakte Altersbeobachtung auswerten.

#### Scenario: Ungueltiger Februartag
- **WHEN** eine Person ein Geburtsdatum 1900-02-31 besitzt
- **THEN** wird sie ohne Abbruch der uebrigen Statistik aus den Altersbeobachtungen ausgeschlossen

#### Scenario: Gueltiger Schalttag
- **WHEN** eine Person ein Geburtsdatum 2000-02-29 und ein auswertbares Todesdatum besitzt
- **THEN** wird ihr Alter weiterhin ausgewertet

### Requirement: Ehedauer, Anzahl und Auflösungsgründe darstellen

Das Tool SHALL die Zahl erfasster Ehen pro Person einschließlich null, undatierter und abgeleiteter Ehen darstellen. Es SHALL Auflösungsgründe als Scheidungshinweis, wahrscheinlichen Tod oder unbekannt ausweisen. Die Ehedauer setzt einen auswertbaren Start und ein plausibel abgeleitetes Ende voraus.

#### Scenario: Scheidungshinweis im Ehekommentar

- **WHEN** ein Ehekommentar einen Scheidungshinweis enthält
- **THEN** zählt die Ehe als Scheidungshinweis

#### Scenario: Ein Todesfall erklärt das Eheende

- **WHEN** ein Partner nach Ehestart stirbt und kein Scheidungshinweis oder eine frühere Folgeehe vorliegt
- **THEN** zählt die Ehe als wahrscheinlicher Tod und ihre Dauer erscheint im Diagramm

### Requirement: Namenshäufigkeiten und Geburtenabstände darstellen

Der Bericht SHALL die bis zu 20 häufigsten Vor- und Nachnamen in zwei Diagrammen darstellen und jeden eingetragenen Namen als Ganzes zählen. Er SHALL Abstände zwischen aufeinanderfolgenden Geburten desselben erfassten Elternpaars in Sechsmonatsklassen darstellen. Teil-Datumsangaben SHALL als Näherungen ausgewiesen werden.

#### Scenario: Ein Elternpaar hat mehrere Kinder

- **WHEN** für ein Elternpaar alle n Geburtsdaten auswertbar sind
- **THEN** trägt es n minus eins Abstände zum Histogramm bei
- **AND** Kinder eines anderen Elternpaars zählen zu dessen eigener Folge

#### Scenario: Reihenfolge ist wegen eines fehlenden Geburtsdatums offen

- **WHEN** mindestens ein Kind des Elternpaars kein auswertbares Geburtsdatum hat
- **THEN** trägt dieses Elternpaar keine Abstände bei

### Requirement: Mittelwert und Median in Statistikdiagrammen anzeigen

Der HTML-Bericht SHALL für Sterbealter, Kinderzahl pro Ehe, Heiratsalter, Ehedauer, Zeit bis zur Wiederheirat und Zeit zwischen Geburten je einen arithmetischen Mittelwert und Median anzeigen. Die Kennzahlen MUST auf denselben auswertbaren Beobachtungen wie die jeweilige Verteilung beruhen. Zeitangaben SHALL dieselben Einheiten wie das jeweilige Diagramm verwenden. Bei leeren Verteilungen SHALL eine verständliche Meldung anstelle numerischer Kennzahlen erscheinen.

#### Scenario: Verteilung enthält Beobachtungen

- **WHEN** eine der sechs Verteilungen auswertbare Werte enthält
- **THEN** zeigt der Bericht deren Durchschnitt und Median mit einer Dezimalstelle an

#### Scenario: Verteilung enthält eine gerade Anzahl von Beobachtungen

- **WHEN** eine Verteilung eine gerade Zahl sortierter Beobachtungen enthält
- **THEN** ist der Median der Mittelwert der zwei mittleren Werte

#### Scenario: Verteilung ist leer

- **WHEN** für ein Diagramm keine auswertbaren Werte existieren
- **THEN** zeigt der Bericht an, dass Durchschnitt und Median nicht verfügbar sind

### Requirement: Sterbealter ab zehn Jahren separat zusammenfassen

Das Statistikdiagramm zum Alter beim Tod SHALL zusätzlich Durchschnitt und Median für Personen anzeigen, deren auswertbares Sterbealter mindestens zehn Jahre beträgt. Personen mit einem Sterbealter unter zehn Jahren SHALL in dieser ergänzenden Kennzahl nicht berücksichtigt werden. Das vorhandene Sterbealterdiagramm und dessen vollständige Verteilung bleiben erhalten.

#### Scenario: Kindersterblichkeit wird in einer ergänzenden Kennzahl ausgelassen

- **WHEN** die Auswertung Sterbealter unter zehn Jahren und Sterbealter ab zehn Jahren enthält
- **THEN** zeigt das Diagramm zusätzlich Durchschnitt und Median nur für die Werte ab zehn Jahren

#### Scenario: Keine Person erreicht zehn Jahre

- **WHEN** kein auswertbares Sterbealter mindestens zehn Jahre beträgt
- **THEN** zeigt die ergänzende Kennzahl an, dass Durchschnitt und Median nicht verfügbar sind

### Requirement: Herkunftsorte nach Häufigkeit darstellen

Der HTML-Bericht SHALL ein Diagramm mit den bis zu 20 häufigsten nicht-leeren Herkunftsorten der Personen anzeigen. Jeder Personeneintrag SHALL höchstens einmal zu einem Herkunftsort zählen. Herkunftsorte SHALL nach dem Entfernen führender und nachgestellter Leerzeichen als vollständige, case-sensitive Werte zusammengefasst werden. Personen ohne Herkunftsort SHALL nicht als eigene Kategorie erscheinen; das Diagramm SHALL dies in einem Hinweis benennen.

#### Scenario: Herkunftsorte werden nach Häufigkeit gezählt

- **GIVEN** mehrere Personen haben denselben eingetragenen Herkunftsort
- **WHEN** der Statistikbericht erzeugt wird
- **THEN** zeigt das Diagramm diesen Ort einmal mit der Anzahl dieser Personen

#### Scenario: Leerräume am Wert werden ignoriert, Schreibweisen bleiben getrennt

- **GIVEN** Personen haben Herkunftsorte mit zusätzlichen Rand-Leerzeichen oder abweichender Groß-/Kleinschreibung
- **WHEN** die Ortswerte für die Statistik gruppiert werden
- **THEN** werden Rand-Leerzeichen entfernt und unterschiedliche verbleibende Schreibweisen getrennt gezählt

#### Scenario: Fehlende Herkunftsorte werden ausgelassen

- **GIVEN** Personen haben keinen Herkunftsort oder nur einen leeren Wert
- **WHEN** der Bericht erzeugt wird
- **THEN** werden diese Personen nicht als Ortsbalken gezählt und der Hinweis erklärt den Ausschluss

#### Scenario: Es gibt keine Herkunftsorte

- **GIVEN** keine Person hat einen nicht-leeren Herkunftsort
- **WHEN** der Bericht erzeugt wird
- **THEN** zeigt der Diagrammbereich eine verständliche Leeranzeige
