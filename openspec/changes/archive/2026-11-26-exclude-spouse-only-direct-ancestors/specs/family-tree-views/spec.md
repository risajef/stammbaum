## MODIFIED Requirements

### Requirement: Eine direkte Vorfahrenansicht kann gefiltert werden

Das System MUST neben der bestehenden Blutsverwandtschaftsansicht eine Ansicht „Direkte Vorfahren“ anbieten. Wenn eine Person als Anker ausgewaehlt ist, MUSS die Ansicht den Anker und alle über aufwärts gerichtete Eltern-Kind-Beziehungen erreichbaren Vorfahren enthalten. Explizite und geschlussfolgerte Eltern-Kind-Beziehungen MUESSEN über beliebig viele Generationen berücksichtigt werden. Eine Ehebeziehung allein DARF keine Person in diese Ansicht aufnehmen. Geschwister und weitere Kinder von Vorfahren MUESSEN ausgeschlossen bleiben, sofern sie nicht selbst entlang einer Eltern-Kind-Linie erreichbar sind.

#### Scenario: Direkte Vorfahren und ihre Partner bleiben sichtbar

- **GIVEN** ein Ehepaar ist über zwei Eltern-Kind-Beziehungen mit dem Anker verbunden
- **WHEN** die Ansicht „Direkte Vorfahren“ aktiviert wird
- **THEN** bleiben beide Elternteile sichtbar

#### Scenario: Reine Ehepartner eines Vorfahren bleiben ausgeblendet

- **GIVEN** der Anker hat erfasste Eltern und Grosseltern und ein Elternteil hat einen weiteren Ehepartner
- **WHEN** die Ansicht „Direkte Vorfahren“ aktiviert wird
- **THEN** werden Anker, Eltern und Grosseltern angezeigt
- **AND** der weitere Ehepartner bleibt ausgeblendet, sofern ihn keine Eltern-Kind-Linie mit dem Anker verbindet

#### Scenario: Seitenlinien der Vorfahren bleiben ausgeschlossen

- **GIVEN** ein direkter Vorfahr hat ein Geschwister, dessen Partner und dessen Kind
- **WHEN** die Ansicht „Direkte Vorfahren“ aktiviert wird
- **THEN** bleiben das Geschwister, dessen Partner und dessen Kind unsichtbar

#### Scenario: Eine lange Vorfahrenlinie wird nicht auf eine feste Generation begrenzt

- **GIVEN** der Anker hat eine direkte Vorfahrenlinie ueber mehr als zehn Generationen
- **WHEN** die Ansicht „Direkte Vorfahren“ aktiviert wird
- **THEN** bleiben alle erreichbaren direkten Vorfahren sichtbar

#### Scenario: Ein geschlussfolgerter Elternteil zählt als Vorfahr

- **GIVEN** ein Elternteil ist über eine geschlussfolgerte Eltern-Kind-Beziehung mit dem Anker verbunden
- **WHEN** die Ansicht „Direkte Vorfahren“ aktiviert wird
- **THEN** bleibt dieser Elternteil sichtbar

### Requirement: Eine erweiterte direkte Vorfahrenansicht kann gefiltert werden

Das System MUST eine Ansicht „Erweiterte direkte Vorfahren“ anbieten. Sie MUSS die gesamte direkte Vorfahrenansicht sowie alle Geschwister jedes direkten Vorfahren und deren Partner enthalten. Eine Ehe mit einem direkten Vorfahren allein DARF keine Person in diese Ansicht aufnehmen. Kinder der Geschwister direkter Vorfahren und alle ausschliesslich ueber diese Kinder erreichbaren Nachkommen MUESSEN ausgeschlossen bleiben. Ein Partner darf nur als einzelne eingeschlossene Person hinzukommen; seine eigene Familienlinie darf nicht rekursiv erweitert werden.

#### Scenario: Geschwister direkter Vorfahren und ihre Partner bleiben sichtbar

- **GIVEN** ein direkter Vorfahr hat ein Geschwister mit einem Partner
- **WHEN** die Ansicht „Erweiterte direkte Vorfahren“ aktiviert wird
- **THEN** werden der direkte Vorfahr, das Geschwister und der Partner des Geschwisters angezeigt

#### Scenario: Kinder der Geschwister bleiben ausgeschlossen

- **GIVEN** ein Geschwister eines direkten Vorfahren hat ein Kind, einen Enkel und einen Partner des Kindes
- **WHEN** die Ansicht „Erweiterte direkte Vorfahren“ aktiviert wird
- **THEN** bleiben das Kind, der Enkel und der Partner des Kindes unsichtbar

#### Scenario: Die Erweiterung folgt nicht der Partnerfamilie

- **GIVEN** ein eingeschlossenes Geschwister hat einen Partner mit eigenen Eltern und Kindern
- **WHEN** die Ansicht „Erweiterte direkte Vorfahren“ aktiviert wird
- **THEN** wird der Partner des Geschwisters angezeigt, aber dessen Eltern und Kinder werden nicht allein deshalb angezeigt

### Requirement: Kombinierte direkte Vor- und Nachfahrenfilter

Das System MUST einen Filter „Direkte Vor und Nachfahren“ anbieten. Er MUSS die Vereinigung der bestehenden Filter „Direkte Vorfahren“ und „Nachkommen“ mit demselben Anker bilden: Alle direkten Vorfahren des Ankers sowie alle direkten Nachkommen des Ankers und deren direkte Partner werden angezeigt. Der direkte Partner des Ankers MUSS ebenfalls angezeigt werden. Familienlinien, die ausschliesslich über einen dieser Nachkommenpartner oder den Ankerpartner erreichbar sind, MUESSEN in diesem direkten kombinierten Filter ausgeschlossen bleiben, sofern sie nicht durch eine andere aktive Filterregel sichtbar werden. Die resultierende sichtbare Teilmenge MUSS automatisch mit dem bestehenden Layoutalgorithmus angeordnet werden; ein eigener Sanduhr-Layoutmodus ist nicht erforderlich.

#### Scenario: Direkte Vor- und Nachfahren zeigen beide Richtungen entlang direkter Linien

- **GIVEN** ein Anker hat Eltern, Grosseltern, Kinder und Enkel sowie einen Ehepartner, der nur über die Ehe mit einem direkten Vorfahren verbunden ist
- **WHEN** der Filter „Direkte Vor und Nachfahren“ angewendet wird
- **THEN** werden der Anker, sein direkter Partner, alle direkten Vorfahren, alle direkten Nachkommen, deren direkte Partner und die Beziehungen zwischen sichtbaren Personen angezeigt
- **AND** der nur über die Ehe mit einem Vorfahren verbundene Partner bleibt ausgeblendet
- **AND** die sichtbare Teilmenge wird mit dem bestehenden Layoutalgorithmus angeordnet

#### Scenario: Direkte Nachkommenpartner bleiben im einfachen kombinierten Filter verborgen

- **GIVEN** ein direkter Nachkomme des Ankers hat einen Partner und ein weiteres Kind, das ausschliesslich über diesen Partner erreichbar ist
- **WHEN** der Filter „Direkte Vor und Nachfahren“ angewendet wird
- **THEN** bleibt der Partner als direkter Nachkommenpartner sichtbar
- **AND** das ausschliesslich über den Partner erreichbare Kind bleibt in dieser Ansicht unsichtbar

### Requirement: Erweiterter kombinierter Vor- und Nachfahrenfilter

Das System MUST einen Filter „Erweiterte direkte Vor und Nachfahren“ anbieten. Er MUSS die Vereinigung der bestehenden Filter „Erweiterte direkte Vorfahren“ und „Erweiterte Nachkommen“ mit demselben Anker bilden. Oberhalb des Ankers MUESSEN dadurch Geschwister direkter Vorfahren und deren Partner eingeschlossen werden. Eine Ehe mit einem direkten Vorfahren allein DARF keine Person in diese Ansicht aufnehmen. Unterhalb des Ankers MUESSEN Partner von Nachkommen sowie deren gemeinsame Kinder eingeschlossen werden. Der Filter DARF keiner Partnerkette folgen: Eltern, Kinder oder weitere Familienlinien eines nur als Partner eingeschlossenen Menschen MUESSEN ausgeschlossen bleiben, sofern sie nicht durch eine ausdrücklich beschriebene Einschlussregel erreicht werden. Die resultierende sichtbare Teilmenge MUSS automatisch mit dem bestehenden Layoutalgorithmus angeordnet werden; ein eigener Sanduhr-Layoutmodus ist nicht erforderlich.

#### Scenario: Der erweiterte kombinierte Filter zeigt beide Seiten

- **GIVEN** direkte Vorfahren haben Geschwister mit Partnern und direkte Nachkommen haben Partner mit gemeinsamen Kindern
- **WHEN** der Filter „Erweiterte direkte Vor und Nachfahren“ angewendet wird
- **THEN** werden die direkte Vorfahrenlinie, die erweiterten Seitenlinien oben, die direkte Nachkommenlinie, die Nachkommenpartner und deren Kinder unten angezeigt
- **AND** die sichtbare Teilmenge wird mit dem bestehenden Layoutalgorithmus angeordnet

#### Scenario: Der erweiterte kombinierte Filter folgt keiner Partnerkette

- **GIVEN** ein eingeschlossener Nachkommenpartner hat eigene Eltern und ein eingeschlossenes Geschwister eines Vorfahrenpartners hat weitere Kinder
- **WHEN** der Filter „Erweiterte direkte Vor und Nachfahren“ angewendet wird
- **THEN** werden diese zusätzlichen Familienlinien nicht allein wegen der eingeschlossenen Partner angezeigt

#### Scenario: Die kombinierten Modi übernehmen den ausgewählten Anker erst beim Klick

- **GIVEN** Person A ist ausgewaehlt und ein kombinierter Modus wurde angewendet
- **WHEN** Person B ausgewaehlt wird, ohne den Filterbutton erneut zu klicken
- **THEN** bleibt die sichtbare gefilterte Projektion um Person A unveraendert
- **AND** ein erneuter Klick auf denselben kombinierten Button berechnet den Filter mit Person B als Anker und ordnet die neue Projektion mit dem bestehenden Layoutalgorithmus an
