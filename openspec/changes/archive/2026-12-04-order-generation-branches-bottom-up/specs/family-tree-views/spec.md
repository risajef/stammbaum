## MODIFIED Requirements

### Requirement: Generationsansicht vermeidet unnötige Zeilensprünge und Kreuzungen

In «Generationen» MUST die Projektion Ehepartner in derselben Zeile halten. Für Eltern-Kind-Beziehungen MUST die Projektion nach Möglichkeit benachbarte Zeilen verwenden. Falls sich Abstände widersprechen, MUST sie die Eltern oberhalb der Kinder anordnen, soweit die Beziehungen und die gemeinsame Zeile für Ehepartner dies zulassen. Die horizontale Anordnung MUST von der untersten Generation aus Zeile für Zeile nach oben erfolgen. Die Reihenfolge der jeweiligen Kinder MUST die Links-rechts-Reihenfolge ihrer unabhängigen Elternzweige bestimmen. Verbindungen zwischen unabhängigen, getrennt anordenbaren Zweigen MUST kreuzungsfrei sein. Wenn dieselbe Person über mehrere Zweige erreicht wird, MUST sie weiterhin einmal dargestellt werden. Die Projektion MUST dann ihre Verbindungen erhalten und vermeidbare Kreuzungen reduzieren. Die Reihenfolge innerhalb der Familiengruppen MUST stabil bleiben.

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

#### Scenario: Drei unabhängige Elternzweige folgen der Reihenfolge ihrer Kinder

- **GIVEN** eine untere Zeile zeigt von links nach rechts drei Kinder mit getrennten Elternzweigen, und zwei davon sind verheiratet
- **AND** die Ausgangsreihenfolge der Elternpaare in der Zeile darüber beginnt mit dem mittleren und endet mit dem linken Zweig
- **WHEN** «Generationen» den Baum von unten nach oben anordnet
- **THEN** stehen die Elternpaare und ihre getrennten Vorfahrenzweige in der Reihenfolge links, Mitte, rechts
- **AND** die Verbindungen dieser Zweige kreuzen sich nicht

#### Scenario: Zwei Zweige teilen sich eine Vorfahrin

- **GIVEN** zwei verheiratete Personen erreichen dieselbe Vorfahrin über unterschiedliche Elternpfade
- **WHEN** «Generationen» den Baum anordnet
- **THEN** erscheint die gemeinsame Vorfahrin einmal und beide Elternpfade sind sichtbar
- **AND** ihre Anordnung ist bei wiederholter Berechnung mit denselben Daten stabil
