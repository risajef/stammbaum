## ADDED Requirements

### Requirement: Sterbealter ab zehn Jahren separat zusammenfassen

Das Statistikdiagramm zum Alter beim Tod SHALL zusätzlich Durchschnitt und Median für Personen anzeigen, deren auswertbares Sterbealter mindestens zehn Jahre beträgt. Personen mit einem Sterbealter unter zehn Jahren SHALL in dieser ergänzenden Kennzahl nicht berücksichtigt werden. Das vorhandene Sterbealterdiagramm und dessen vollständige Verteilung bleiben erhalten.

#### Scenario: Kindersterblichkeit wird in einer ergänzenden Kennzahl ausgelassen

- **WHEN** die Auswertung Sterbealter unter zehn Jahren und Sterbealter ab zehn Jahren enthält
- **THEN** zeigt das Diagramm zusätzlich Durchschnitt und Median nur für die Werte ab zehn Jahren

#### Scenario: Keine Person erreicht zehn Jahre

- **WHEN** kein auswertbares Sterbealter mindestens zehn Jahre beträgt
- **THEN** zeigt die ergänzende Kennzahl an, dass Durchschnitt und Median nicht verfügbar sind
