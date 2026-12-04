## ADDED Requirements

### Requirement: Vertikaler Zeilenabstand folgt der Kartengrösse

In «Generationen» MUST der vertikale Abstand zwischen der Unterkante einer Zeile und der Oberkante der nächsten belegten Zeile die Hälfte der kleineren Kartenhöhe der beiden Zeilen betragen. Hinein- und Herauszoomen MUST dieses Verhältnis erhalten.

#### Scenario: Eine dichte Zeile grenzt an eine dünner belegte Zeile

- **GIVEN** zwei benachbarte Generationszeilen enthalten unterschiedlich grosse Personenkarten
- **WHEN** die Benutzerin die Ansicht öffnet und anschliessend hineinzoomt
- **THEN** beträgt der vertikale Abstand zwischen den Zeilen bei beiden Zoomstufen die Hälfte der kleineren Kartenhöhe
