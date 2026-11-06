## MODIFIED Requirements

### Requirement: Beziehungen werden bei der Fusion konsolidiert

Nach einer erfolgreichen Fusion MUST jede Ehe- und Eltern-Kind-Beziehung, deren `fromId` oder `toId` auf eine der beiden Personen zeigt, auf die ID der verbleibenden Person verweisen. Beziehungen, die dadurch dieselben Endpunkte und denselben Typ erhalten, MUESSEN zu einer Beziehung konsolidiert werden. Beziehungen, die dadurch zu einer Selbstbeziehung werden, MUESSEN entfernt werden. Nach der Umschreibung MUSS das System die eindeutigen Eltern pro Kind zaehlen; wenn ein Kind dadurch mehr als zwei Eltern hat, MUSS die Fusion abgelehnt werden. Explizite und automatisch abgeleitete Eltern-Kind-Beziehungen MUESSEN bei dieser Pruefung beruecksichtigt werden. Kompatible Quellen, Kommentare und Ehebeginndaten MUESSEN erhalten bleiben. Widerspruechliche nichtleere Quellen, inkompatible Ehebeginndaten und widerspruechliche manuelle Statuswerte MUESSEN die Fusion atomar mit einer konkreten Fehlermeldung ablehnen. Sichere automatische Beziehungen MUESSEN im resultierenden Dokument weiterhin korrekt abgeleitet und ungueltig gewordene automatische Beziehungen entfernt werden.

#### Scenario: Beziehungen in beide Richtungen zeigen auf die verbleibende Person

- **GIVEN** eine der beiden Personen ist Elternteil oder Kind in einer Eltern-Kind-Beziehung und an einer Ehe beteiligt
- **WHEN** die Fusion erfolgreich abgeschlossen wird
- **THEN** verweisen alle betroffenen Beziehungsendpunkte auf die verbleibende Person und keine Beziehung verweist mehr auf den entfernten Datensatz

#### Scenario: Gemeinsame Kinder erzeugen keine doppelte Elternkante

- **GIVEN** Person A und Person B sind beide als Elternteil desselben Kindes erfasst
- **WHEN** die Benutzerin A und B fusioniert
- **THEN** bleibt fuer dieses Kind genau eine Eltern-Kind-Beziehung zur verbleibenden Person bestehen und die Fusion ist zulaessig

#### Scenario: Gemeinsamer Ehepartner erzeugt keine doppelte Ehe

- **GIVEN** Person A und Person B haben jeweils eine Ehebeziehung mit derselben dritten Person
- **WHEN** die Benutzerin A und B fusioniert
- **THEN** bleibt genau eine Ehebeziehung zwischen der verbleibenden Person und der dritten Person bestehen

#### Scenario: Mehr als zwei Eltern blockieren die Fusion atomar

- **GIVEN** die Umschreibung der Beziehungen wuerde fuer ein Kind drei oder mehr eindeutige Eltern ergeben
- **WHEN** die Benutzerin die Fusion bestaetigt
- **THEN** wird die Fusion mit einem konkreten Fehler abgelehnt und der gesamte vorherige Dokumentzustand bleibt unveraendert

#### Scenario: Selbstbeziehungen werden bedeutungslos entfernt

- **GIVEN** eine Beziehung zwischen den beiden zu fusionierenden Personen wuerde nach der Umschreibung auf dieselbe Person zeigen
- **WHEN** die Benutzerin die Fusion bestaetigt und die Elternanzahlgrenze nicht verletzt wird
- **THEN** wird diese Selbstbeziehung entfernt und die verbleibende Person wird ohne diese Kante gespeichert

#### Scenario: Widerspruechliche Beziehungsevidenz bleibt erhalten

- **GIVEN** zwei nach der Fusion gleiche Beziehungen enthalten unterschiedliche nichtleere Quellen
- **WHEN** die Fusion ausgefuehrt wird
- **THEN** wird sie mit einem Quellenkonflikt abgelehnt und beide Originalbeziehungen bleiben unveraendert

## ADDED Requirements

### Requirement: Dateivorgaenge respektieren Dokumentrevisionen

Das System MUST beim Speichern genau die erfasste Dokumentrevision schreiben. Ein spaeterer Abschluss DARF neuere Aenderungen nicht als gespeichert markieren und DARF den Dateinamen eines inzwischen ersetzten Dokuments nicht aendern. Ein verzoegerter Ladevorgang MUST vor dem Ersetzen zwischenzeitlich entstandener Aenderungen erneut die Zustimmung zum Verwerfen einholen.

#### Scenario: Bearbeiten waehrend des Speicherns
- **GIVEN** eine Speicherung ist noch nicht abgeschlossen
- **WHEN** die Benutzerin den Stammbaum aendert und die alte Speicherung abschliesst
- **THEN** bleiben die neueren Aenderungen als ungespeichert markiert

#### Scenario: Veraltete Dateivorgaenge nach Dokumentwechsel
- **GIVEN** ein Dateivorgang ist noch nicht abgeschlossen
- **WHEN** ein neues Dokument erstellt wird und der alte Vorgang abschliesst
- **THEN** bleiben Inhalt, Dateiname und Speicherstatus des neuen Dokuments unveraendert

#### Scenario: Bearbeiten waehrend des Ladens
- **GIVEN** eine Datei wird verzoegert gelesen
- **WHEN** die Benutzerin inzwischen editiert und das Verwerfen dieser neuen Aenderungen ablehnt
- **THEN** bleibt das aktuelle Dokument unveraendert

### Requirement: Erfolgreiche Aenderungen bleiben speicherbar

Das System MUST vollstaendige Aenderungskandidaten einschliesslich abgeleiteter Beziehungen vor der Uebernahme validieren. Ungueltige Aenderungen MUESSEN atomar abgelehnt werden. Personen- und Beziehungs-IDs MUESSEN nichtleer sein. Automatische Herkunft ohne Ableitungsquelle MUSS mit einem Fehler abgelehnt werden. Dieselben Ehepaare MUESSEN auch beim Import als Duplikate abgelehnt werden. Endliche fraktionale Altpositionen MUESSEN im YAML-Roundtrip erhalten bleiben.

#### Scenario: Todesdatum widerspricht bestehender Ehe
- **GIVEN** eine Person ist seit 2000 verheiratet
- **WHEN** ihr Todesjahr auf 1990 geaendert wird
- **THEN** wird die Aenderung abgelehnt und der bisherige Stammbaum bleibt speicherbar

#### Scenario: Gleich gerichtete doppelte Ehe beim Import
- **WHEN** eine Datei zwei gleich gerichtete Ehen zwischen denselben Personen enthaelt
- **THEN** wird die Datei ohne Teiluebernahme abgelehnt

#### Scenario: Fraktionale Altposition
- **WHEN** ein Dokument mit einer endlichen Position 1.5 und 2.5 gespeichert und wieder geladen wird
- **THEN** bleibt diese Position erhalten

#### Scenario: Leere generierte ID
- **WHEN** eine neue Person eine leere ID erhalten wuerde
- **THEN** wird die Aenderung vor der Uebernahme abgelehnt

#### Scenario: Automatische Herkunft ohne Quelle
- **WHEN** eine Beziehung als automatisch markiert werden soll, aber keine Ableitungsquelle besitzt
- **THEN** wird die Aenderung mit einem Herkunftsfehler abgelehnt und keine vorhandene Beziehung entfernt

### Requirement: Virtuelle und fachliche Knoten bleiben unterscheidbar

Das System MUST jeden sichtbaren Personen- und Gruppenknoten eindeutig identifizieren, unabhaengig von importierten IDs. Auswahl, Verbindungen, Navigation und temporaere Positionen MUESSEN weiterhin die korrekte fachliche Person verwenden.

#### Scenario: Person mit Gruppenpraefix
- **GIVEN** eine Person hat dieselbe ID wie eine bisherige virtuelle Gruppenkennung
- **WHEN** die betroffene Kindergruppe eingeklappt wird
- **THEN** bleiben die Person und die Gruppe unterschiedliche adressierbare Knoten
