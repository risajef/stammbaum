## Context

Die Ansicht hat einen beim Filterklick gesetzten Anker. Eltern-Kind-Beziehungen verbinden jeweils zwei direkt aufeinanderfolgende Plätze eines Abstammungswegs.

## Decisions

Die Darstellung nutzt dieselben Elternbeziehungen wie der direkte Vorfahrenfilter und wertet das ganze Dokument aus. Nur belegte Plätze werden fortgeschrieben und farbig eingezeichnet. Der durchgehende Hintergrund zeigt freie Plätze. Jede Elternposition nutzt die entsprechende Hälfte des Intervalls ihres Kindes. Väter stehen links und Mütter rechts, soweit die Eltern dadurch eindeutig zugeordnet werden können. Ein Elternteil ohne Geschlechtsangabe nutzt den nächsten freien Platz. Mehrere Wege zur selben Person bleiben nebeneinander oder über verschiedene Zeilen sichtbar. Die Übersicht endet mit der ersten Zeile ohne auswertbaren Platz.

Ein Zweig mit mehr als zwei verknüpften Eltern wird als nicht eindeutig zuordenbar gemeldet. Ein Kreis wird nur auf dem betroffenen Weg abgeschnitten. Beide Fälle werden im Diagramm ausgewiesen.

## Risks / Trade-offs

Bei tiefen Generationen sind einzelne Plätze schmal. Die genauen Zähler bleiben lesbar, und die Namen belegter Plätze sind zusätzlich in der Balkenbeschreibung verfügbar.
