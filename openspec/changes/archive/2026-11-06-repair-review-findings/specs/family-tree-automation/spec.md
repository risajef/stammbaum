## ADDED Requirements

### Requirement: Ableitungen erhalten gueltige Abstammung

Das System MUST gerichtete Abstammungszyklen und Selbst-Elternschaften ablehnen. Gemeinsame Vorfahren und Ehen zwischen Verwandten MUESSEN moeglich bleiben. Hoechstens zwei unterschiedliche Eltern pro Kind MUST bei Import und Aenderungen einschliesslich automatischer Ableitungen konsistent gelten. Unsichere automatische Vorschlaege, die diese Grenze oder die Zyklenfreiheit verletzen, MUESSEN ausgelassen werden. Eine ungueltige Ableitung DARF kein ungueltiges Dokument erzeugen.

#### Scenario: Gegenlaeufige Elternschaft
- **GIVEN** A ist Vorfahr von B
- **WHEN** B als Elternteil von A eingetragen wird
- **THEN** wird die Aenderung atomar mit einem Abstammungsfehler abgelehnt

#### Scenario: Ehepartner ist zugleich Kind
- **GIVEN** A ist mit B verheiratet und A ist Elternteil von B
- **WHEN** die automatische Ableitung ausgefuehrt wird
- **THEN** entsteht keine Selbst-Elternschaft B nach B

#### Scenario: Dritter Elternteil
- **GIVEN** ein Kind besitzt bereits zwei unterschiedliche Eltern
- **WHEN** ein dritter Elternteil manuell oder automatisch hinzugefuegt werden soll
- **THEN** wird eine manuelle dritte Elternschaft abgelehnt und ein automatischer dritter Vorschlag ausgelassen
