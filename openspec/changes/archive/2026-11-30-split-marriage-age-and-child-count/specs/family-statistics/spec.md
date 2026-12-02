## MODIFIED Requirements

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
