## ADDED Requirements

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
