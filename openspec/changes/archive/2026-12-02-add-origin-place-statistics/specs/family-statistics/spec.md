## ADDED Requirements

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
