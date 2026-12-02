## ADDED Requirements

### Requirement: Personen ohne genau zwei Eltern lassen sich hervorheben

Die Arbeitsfläche MUST einen anfangs ausgeschalteten Schalter «Personen ohne genau zwei Eltern hervorheben» anbieten. Beim Einschalten MUST sie sichtbare Personenknoten mit 0, 1 oder mehr als 2 eindeutigen Eltern mit einem dickeren Rahmen hervorheben. Die Elternzahl MUST im gesamten geöffneten Stammbaum ermittelt werden. Explizite und geschlussfolgerte Eltern-Kind-Beziehungen zählen mit. Der Schalter MUST ausschliesslich die Darstellung beeinflussen.

#### Scenario: Elternzahlen von null bis drei unterscheiden

- **GIVEN** sichtbare Personen haben 0, 1, 2 oder 3 Eltern, darunter eine Person mit genau zwei Eltern dank automatischer Ableitung
- **WHEN** die Benutzerin die Markierung einschaltet
- **THEN** erscheinen die Personen mit 0, 1 oder 3 Eltern mit dickem Rahmen und die Person mit genau zwei Eltern mit dem üblichen Rahmen
- **AND** die Elternmarkierung verschwindet beim Ausschalten

#### Scenario: Ausgeblendete Eltern zählen weiter

- **GIVEN** die Markierung ist eingeschaltet und ein sichtbarer Knoten hat zwei Eltern im Stammbaum
- **WHEN** ein Ortsfilter die Eltern ausblendet
- **THEN** behält der sichtbare Knoten seinen üblichen Rahmen

### Requirement: Zur ausgewählten Person passende Kategorien werden hervorgehoben

Wenn eine Person ausgewählt ist und die Färbung «Ortschaft» oder «Beruf» aktiv ist, MUST die Arbeitsfläche andere sichtbare Personenknoten mit derselben ausgefüllten Angabe hervorheben. Die Markierung MUST der Auswahl und dem Farbmodus folgen und sich mit der Elternmarkierung kombinieren lassen.

#### Scenario: Auswahl nach Ort und Beruf vergleichen

- **GIVEN** passende Personen teilen den Ort oder den Beruf einer ausgewählten Person
- **WHEN** die Benutzerin die Färbung von «Ortschaft» auf «Beruf» und danach auf «Geschlecht» stellt
- **THEN** sind zuerst die Personen mit gleichem Ort und dann die Personen mit gleichem Beruf hervorgehoben
- **AND** bei «Geschlecht» oder nach Aufheben der Auswahl entfällt der Rahmenakzent
