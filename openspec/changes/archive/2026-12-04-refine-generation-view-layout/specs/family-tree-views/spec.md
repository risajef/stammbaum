## ADDED Requirements

### Requirement: Generationsansicht vermeidet unnötige Zeilensprünge und Kreuzungen

In «Generationen» MUST die Projektion Ehepartner in derselben Zeile halten. Für Eltern-Kind-Beziehungen MUST die Projektion nach Möglichkeit benachbarte Zeilen verwenden. Falls sich Abstände widersprechen, MUST sie die Eltern oberhalb der Kinder anordnen, soweit die Beziehungen und die gemeinsame Zeile für Ehepartner dies zulassen. Liegen zwei Familiengruppen nebeneinander, MUST das Layout einen vermeidbaren Schnitt ihrer Eltern-Kind-Verbindungen beseitigen, wenn die Gruppen getauscht werden können und dabei keine andere Kreuzung entsteht. Die Reihenfolge innerhalb der Gruppen MUST stabil bleiben.

#### Scenario: Ein Elternpaar kann näher an sein Kind rücken

- **GIVEN** ein Kind und sein Ehepartner stehen in derselben Zeile, und die direkten Eltern des Kindes können gemeinsam in die vorherige Zeile rücken, ohne einen anderen Eltern-Kind-Abstand zu vergrössern
- **WHEN** «Generationen» den Baum anordnet
- **THEN** stehen die Eltern in der unmittelbar vorherigen Zeile
- **AND** das Kind und sein Ehepartner bleiben auf derselben Höhe

#### Scenario: Unterschiedlich lange Abstammungspfade erzwingen Abstand

- **GIVEN** zwei unterschiedlich lange Eltern-Kind-Pfade verbinden dieselben Familiengruppen
- **WHEN** «Generationen» die Gruppen anordnet
- **THEN** stehen Ehepartner jeweils auf derselben Höhe und die Eltern oberhalb ihrer Kinder
- **AND** mindestens eine Verbindung des kürzeren Pfads überspannt die erforderliche zusätzliche Zeile

#### Scenario: Zwei Elternpaare können entkreuzt werden

- **GIVEN** zwei Ehepartner haben je ein eigenes Elternpaar in der vorherigen Zeile, deren Reihenfolge sich ohne weitere Konflikte vertauschen lässt
- **WHEN** «Generationen» den Baum anordnet
- **THEN** stehen die beiden Elternpaare in der Reihenfolge ihrer jeweiligen Kinder
- **AND** die Verbindungen der beiden Elternpaare zu ihren Kindern kreuzen sich nicht

### Requirement: Kanten und Rahmen sind proportional zu den Personenkarten

«Generationen» MUST die Dicke von Eltern-Kind- und Eheverbindungen, deren Pfeilspitzen und Ehezeichen samt Rahmen auf die Grösse der verbundenen Karten abstimmen. Die Proportion richtet sich bei unterschiedlich grossen Endpunkten nach der kleineren Karte. Die Dicke der Kartenrahmen MUST sich an der jeweiligen Karte orientieren. Die Proportionen MUST bei verschiedenen Zoomstufen erkennbar gleich bleiben.

#### Scenario: Dichte Zeile bei tiefer Vergrösserung

- **GIVEN** eine dicht belegte Generation umfasst kleine Personenkarten mit Eltern-Kind- und Eheverbindungen
- **WHEN** die Benutzerin die Zeile so weit vergrössert, dass die Karten gut lesbar sind
- **THEN** bleiben Linien, Pfeilspitzen, Ehezeichen und deren Umrandungen so proportioniert, dass die Karten klar erkennbar bleiben
- **AND** die Kartenrahmen erscheinen im selben Verhältnis zur Karte wie bei einer gewöhnlich grossen Karte
