## Why

In «Generationen» können Eltern-Kind-Verbindungen eine Zeile überspringen und benachbarte Familienzweige einander kreuzen. Bei tiefer Vergrösserung können Pfeile, Ehesymbole und Rahmen die kleinen Personenkarten optisch überragen.

## What Changes

- Das Layout zieht direkte Eltern möglichst in die Zeile unmittelbar über ihrem Kind. Ehepartner haben Vorrang als Paar in derselben Zeile. Bei einem Konflikt aus unterschiedlich langen Abstammungspfaden bleibt der erforderliche Generationsabstand sichtbar.
- Das Layout ordnet benachbarte Familiengruppen so an, dass sich ihre Eltern-Kind-Verbindungen möglichst wenig kreuzen. Es hält zusammengehörende Paare beieinander und die Reihenfolge innerhalb einer Gruppe stabil.
- Linien, Pfeile, Ehesymbole samt Rahmen und Kartenrahmen skalieren in der Generationsansicht passend zu den Karten. Das gilt auch beim tiefen Zoom in einer dicht belegten Zeile.
- Kleine Teststammbäume bilden die gemeldeten Situationen ab. Sie enthalten einen vermeidbaren Generationssprung, einen echten Konflikt zwischen Abstammungspfaden, zwei vertauschbare Familiengruppen und eine dichte Zeile für den Zoomtest.

## Capabilities

### New Capabilities

### Modified Capabilities

- `family-tree-views` erhält Regeln für die Zeilenzuordnung, die Reihenfolge der Familiengruppen und die Proportionen in «Generationen».

## Impact

Betroffen sind die Projektion und die Diagrammdarstellung des Modus «Generationen». Die Korrektur arbeitet auf den vorhandenen Personen- und Beziehungsdaten. Die Projektprüfung umfasst gezielte Layout- und Browser-Tests sowie `npm run verify`.
