# family-tree-views Specification

## Purpose

Diese Capability verbessert die Orientierung in grossen Stammbauemen durch Suche und lokale, nichtpersistente Sichtfilter. Sie arbeitet auf einer Projektion der vorhandenen Familienbeziehungen und laesst die fachlichen Grunddaten unveraendert.

## Requirements

### Requirement: Personen koennen in der aktuellen Ansicht gesucht und angesprungen werden

Das System MUST eine Suche nach Teiltreffern in Namen, Ortschaft und Beruf der aktuell sichtbaren Personen anbieten. Die Suche MUST Gross- und Kleinschreibung ignorieren. Treffer MUESSEN vom aeltesten zum juengsten bekannten Geburtsdatum geordnet werden; ein Vergleich darf nur bekannte Jahr-, Monats- und Tageskomponenten verwenden. Unbekannte, ungueltige oder nicht sicher vergleichbare Geburtsdaten MUESSEN am Ende beziehungsweise in stabiler Dokumentreihenfolge verbleiben. Die Aktionen fuer naechsten und vorherigen Treffer MUESSEN den jeweiligen Node auswaehlen und in der aktuellen Arbeitsflaeche anspringen; am Ende MUSS die Navigation zyklisch am anderen Ende fortsetzen. Bei null Treffern MUESSEN die Navigationsaktionen deaktiviert sein.

#### Scenario: Teiltreffer finden und zum naechsten Treffer springen

- **GIVEN** mehrere sichtbare Personen enthalten den gesuchten Namensbestandteil
- **WHEN** die Benutzerin den Bestandteil eingibt und die Aktion fuer den naechsten Treffer ausloest
- **THEN** wird der naechste Treffer ausgewaehlt und auf der Arbeitsflaeche fokussiert

#### Scenario: Treffer werden nach Geburtsdatum geordnet

- **GIVEN** sichtbare Treffer haben bekannte, teilweise bekannte und fehlende Geburtsdaten
- **WHEN** die Benutzerin zwischen den Treffern navigiert
- **THEN** erscheinen bekannte Daten aufsteigend, nicht sicher vergleichbare Daten stabil in Dokumentreihenfolge und unbekannte Daten zuletzt

#### Scenario: Suche ist unabhaengig von Grossschreibung

- **GIVEN** eine sichtbare Person heisst etwa `Anna Weber`
- **WHEN** die Benutzerin nach `anna` oder `WEBER` sucht
- **THEN** wird die Person als Treffer erkannt

#### Scenario: Keine Treffer deaktivieren die Navigation

- **GIVEN** kein sichtbarer Name, Ort oder Beruf passt zur Suche
- **WHEN** die Suchergebnisse angezeigt werden
- **THEN** wird kein Node ausgewaehlt und die Vor-/Naechster-Treffer-Aktionen sind deaktiviert

#### Scenario: Ortschaft oder Beruf finden

- **GIVEN** eine sichtbare Person hat die Ortschaft Siblingen und den Beruf Landwirt
- **WHEN** die Benutzerin nach `SIBL` oder `wirt` sucht
- **THEN** erscheint die Person in den Treffern und lässt sich anspringen

### Requirement: Ortschaft und Beruf sind in der Arbeitsfläche sichtbar

Die Arbeitsfläche MUST eine angegebene Ortschaft auf dem Personenknoten und einen angegebenen Beruf in den Personendetails anzeigen. Fehlende oder leere Werte MUST die entsprechende Zeile auslassen.

#### Scenario: Anzeige importierter Angaben

- **GIVEN** eine YAML-Datei enthält eine Person mit Ortschaft und Beruf sowie eine Person ohne diese Angaben
- **WHEN** die Arbeitsfläche angezeigt und die erste Person ausgewählt wird
- **THEN** steht die Ortschaft auf deren Knoten und der Beruf in den Personendetails
- **AND** bei der anderen Person fehlen die entsprechenden Zeilen

### Requirement: Die Arbeitsfläche ist nach Ortschaft filterbar

Die Arbeitsfläche MUST eine Einzelauswahl der im Dokument vorkommenden Ortschaften mit der Option «Alle Ortschaften» anbieten. Eine Ortsauswahl MUST die bestehenden Ansichtsfilter um den gewählten Ort ergänzen. Personen ohne Ortschaft erfüllen den Ortsfilter nur bei «Alle Ortschaften». Die Speicherausnahme für neue Personen gilt auch für diesen Filter.

#### Scenario: Ortschaft mit bestehenden Filtern kombinieren

- **GIVEN** ein Stammbaum enthält Personen aus mehreren Ortschaften und Personen ohne Ortschaft
- **WHEN** die Benutzerin eine Ortschaft und den Leaf-Filter auswählt
- **THEN** bleiben nur die Personen der gewählten Ortschaft sichtbar, die den Leaf-Filter erfüllen
- **AND** die Suche liefert nur Treffer aus der sichtbaren Menge

#### Scenario: Ortsfilter zurücksetzen

- **GIVEN** eine Ortschaft und ein weiterer Ansichtsfilter sind ausgewählt
- **WHEN** die Benutzerin «Alle Ortschaften» auswählt
- **THEN** richtet sich die sichtbare Menge wieder allein nach den übrigen Filtern

### Requirement: Personenknoten lassen sich nach Geschlecht, Ortschaft oder Beruf einfärben

Die Arbeitsfläche MUST eine Auswahl «Färbe nach» mit den Optionen «Geschlecht», «Ortschaft» und «Beruf» anbieten. «Geschlecht» MUST beim Start aktiv sein und die bisherige Einfärbung verwenden. In den anderen Modi MUST derselbe angegebene Wert dieselbe Farbe erhalten. Die Farbzuordnung MUST alle Kategorien der geöffneten Datei berücksichtigen und Farbton sowie Helligkeit variieren. Fehlende oder leere Werte MUST neutral dargestellt werden. Die Auswahl MUST in allen Baumansichten gelten und ausschliesslich die Darstellung der Personenknoten ändern.

#### Scenario: Nach Ortschaft und Beruf einfärben

- **GIVEN** mehrere sichtbare Personen teilen eine Ortschaft oder einen Beruf und mindestens eine Angabe fehlt
- **WHEN** die Benutzerin zwischen «Geschlecht», «Ortschaft» und «Beruf» wechselt
- **THEN** verwenden gleiche Angaben im jeweiligen Modus dieselbe Farbe und fehlende Angaben die neutrale Farbe
- **AND** bei «Geschlecht» gelten wieder die bisherigen Knotenfarben

#### Scenario: Die Farbwahl gilt in allen Baumansichten

- **GIVEN** die Benutzerin hat eine Einfärbung gewählt
- **WHEN** sie die Baumansicht wechselt
- **THEN** bleibt die gewählte Farbzuordnung für die Personenknoten sichtbar

#### Scenario: Mehrere Kategorien sind auch bei aktivem Filter unterscheidbar

- **GIVEN** die geöffnete Datei enthält mehrere Ortschaften und Berufe
- **WHEN** die Benutzerin nach Ortschaft oder Beruf einfärbt und danach eine Ortschaft filtert
- **THEN** verwendet die Farbzuordnung unterschiedliche Farbtöne und Helligkeitsstufen
- **AND** jeder weiterhin sichtbare Knoten behält seine zugewiesene Farbe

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

### Requirement: Zusammenhängende Komponenten lassen sich einzeln anzeigen

Die Arbeitsfläche MUST eine Auswahl «Komponente» mit der Voreinstellung «Alle Komponenten» anbieten. Jede Person gehört zu einer Komponente des vollständigen Dokuments. Eltern-Kind- und Ehebeziehungen verbinden ihre Endpunkte in beiden Richtungen, unabhängig vom Status. Eine Person ohne Beziehung bildet eine eigene Komponente. Die Auswahl MUST jede Komponente mit dem Namen einer enthaltenen Person und der Personenzahl anbieten. Ist Stefan Weber vorhanden, MUST seine Komponente zuerst unter den einzelnen Komponenten angezeigt und nach ihm benannt werden. Weitere Komponenten MUST absteigend nach Personenzahl und bei Gleichstand in Dokumentreihenfolge erscheinen.

#### Scenario: Komponenten anhand aller Beziehungskanten anzeigen

- **GIVEN** ein Dokument enthält getrennte Gruppen, eine Einzelperson sowie Eltern-Kind- und Ehebeziehungen mit unterschiedlichem Beziehungsstatus
- **WHEN** die Benutzerin die Komponentenauswahl öffnet
- **THEN** sind die Gruppen und die Einzelperson als eigene Einträge mit Personenzahl sichtbar
- **AND** ist die Komponente von Stefan Weber der erste einzelne Eintrag

#### Scenario: Zwischen Komponenten wechseln

- **GIVEN** «Alle Komponenten» ist ausgewählt
- **WHEN** die Benutzerin «Nächste Komponente» und danach «Vorherige Komponente» auslöst
- **THEN** zeigt die Arbeitsfläche zuerst die erste Komponente und danach wieder alle Personen
- **AND** am Anfang und Ende sind die jeweiligen Navigationsaktionen deaktiviert

#### Scenario: Komponente mit Ortsfilter kombinieren

- **GIVEN** eine Komponente enthält Personen aus mehreren Ortschaften und eine andere Komponente enthält ebenfalls Personen aus derselben Ortschaft
- **WHEN** die Benutzerin eine Komponente und die gemeinsame Ortschaft auswählt
- **THEN** zeigt die Arbeitsfläche die Schnittmenge beider Filter
- **AND** Suche und Export verwenden die sichtbare Ansicht

### Requirement: Ansichtsfilter veraendern nicht die Grunddaten

Das System MUST alle Such- und Ansichtsfilter als reine View-Zustaende behandeln. Das vollstaendige Dokument, seine Personen, Beziehungen und IDs MUESSEN unveraendert bleiben. Der normale Vollbaum-YAML-Export MUSS weiterhin alle Grunddaten ohne View-Einstellungen enthalten; der separate Export der aktuell sichtbaren Filteransicht ist in der Capability `filtered-family-tree-export` definiert. Neu angelegte Personen MUESSEN bis zum erfolgreichen YAML-Speichern unabhaengig von aktiven Ansichtsfiltern sichtbar bleiben; nach diesem Speichern MUESSEN sie wie alle anderen Personen den aktiven Filtern unterliegen. Die sichtbaren Personen und Beziehungen MUESSEN anschliessend mit demselben automatischen Layoutalgorithmus wie die Vollansicht angeordnet werden; eine Kante darf nur angezeigt werden, wenn beide Endpunkte sichtbar sind.

#### Scenario: Aktive Filter veraendern den normalen Vollbaumexport nicht

- **GIVEN** ein Stammbaum wird mit einer beliebigen Filterkombination angezeigt
- **WHEN** die Benutzerin den normalen Stammbaum mit „Speichern“ exportiert
- **THEN** enthaelt der Export weiterhin alle Grunddaten und keine View-Einstellungen

#### Scenario: Neu angelegte Personen bleiben bis zum Speichern sichtbar

- **GIVEN** ein Ansichtsfilter blendet eine neu angelegte Person nach seiner normalen Logik aus
- **WHEN** die Benutzerin die Person im Inspektor speichert
- **THEN** wird die neue Person trotzdem sofort in der Ansicht angezeigt

#### Scenario: Nach dem YAML-Speichern werden neue Personen gefiltert

- **GIVEN** eine neu angelegte Person bleibt wegen der Speicherausnahme sichtbar
- **WHEN** die Benutzerin den Stammbaum erfolgreich als YAML speichert
- **THEN** wird die neue Person bei der naechsten Ansichtsberechnung nach den aktiven Filtern behandelt

#### Scenario: Gefilterte Personen werden mit dem normalen Layout angeordnet

- **GIVEN** eine Filterkombination laesst nur einen Teil der Personen sichtbar
- **WHEN** die Ansicht neu berechnet wird
- **THEN** liegen die sichtbaren Personen nach denselben Layer- und Familiengruppenregeln wie in einem entsprechend reduzierten Stammbaum

### Requirement: Eine lokale Ansicht begrenzt die Beziehungsdistanz

Das System MUST eine lokale Ansicht mit einem ausgewaehlten Person-Node als Anker und einer waehlbaren nichtnegativen Distanz anbieten. Die kuerzeste Distanz MUSS im ungerichteten Gesamtgraphen aller Eltern-Kind- und Ehebeziehungen berechnet werden; jede Beziehung zaehlt als ein Schritt. Bei Distanz `0` wird nur der Anker angezeigt, bei Distanz `2` werden insbesondere Grosseltern, Enkel und ueber Eltern-Kind-Beziehungen erreichbare Geschwister bis zu zwei Schritten angezeigt. Der Anker MUSS enthalten sein, solange kein anderer aktiver Filter ihn ausblendet.

#### Scenario: Distanz null zeigt nur den Anker

- **GIVEN** eine Person ist ausgewaehlt und die lokale Ansicht ist auf Distanz `0` gestellt
- **WHEN** die Ansicht angezeigt wird
- **THEN** ist nur die ausgewaehlte Person sichtbar und es werden keine Beziehungen angezeigt

#### Scenario: Distanz zwei folgt auch Ehebeziehungen

- **GIVEN** die ausgewaehlte Person ist ueber Eltern-Kind- und Ehebeziehungen mit weiteren Personen verbunden
- **WHEN** die lokale Ansicht auf Distanz `2` gestellt wird
- **THEN** werden alle Personen mit kuerzester ungerichteter Beziehungsdistanz bis `2` angezeigt, einschliesslich erreichbarer Partnerpfade

#### Scenario: Nicht erreichbare Personen bleiben verborgen

- **GIVEN** ein Stammbaum enthaelt eine getrennte Familienkomponente
- **WHEN** die lokale Ansicht mit einem Anker und endlicher Distanz aktiv ist
- **THEN** bleibt die getrennte Komponente unsichtbar

### Requirement: Die Blutsverwandtschaftsansicht schliesst verschwaegerte Personen aus

Das System MUST eine gerichtete Blutsverwandtschaftsansicht des ausgewaehlten Nodes anbieten. Eine Person gilt als verwandt, wenn sie vom Anker aus ueber eine Folge von null oder mehr Aufwaertsschritten auf Eltern-Kind-Kanten und danach null oder mehr Abwaertsschritten erreichbar ist. Eltern, Kinder, Geschwister, Tanten, Onkel, Cousins und weitere ueber solche Ketten verbundene Personen MUESSEN enthalten sein. Nach dem ersten Abwaertsschritt darf kein Aufwaertsschritt mehr folgen. Dadurch MUESSEN die andere Elternperson eines Kindes, Partner von Nachkommen und deren ausschliesslich ueber diese Personen erreichbare Familien ausgeschlossen werden. Ehebeziehungen duerfen weder als Verbindungspfad noch als Grund dafuer dienen, eine Person einzubeziehen. Automatisch abgeleitete Eltern-Kind-Beziehungen werden wie alle anderen Eltern-Kind-Beziehungen beruecksichtigt.

#### Scenario: Geschwister und Cousins bleiben sichtbar

- **GIVEN** der ausgewaehlte Node hat Geschwister und Cousins, die ueber Eltern-Kind-Ketten verbunden sind
- **WHEN** die Blutsverwandtschaftsansicht aktiv ist
- **THEN** bleiben diese Personen zusammen mit dem Anker sichtbar

#### Scenario: Partner und Partnerfamilie werden ausgeschlossen

- **GIVEN** der Anker hat ein Kind mit einer anderen Elternperson und diese Elternperson hat eigene Eltern oder Kinder
- **WHEN** die Blutsverwandtschaftsansicht aktiv ist
- **THEN** werden die andere Elternperson und Personen, die nur ueber sie erreichbar sind, nicht angezeigt

#### Scenario: Partner von Nachkommen werden ausgeschlossen

- **GIVEN** ein Kind des Ankers hat mit einer weiteren Person ein Kind und diese weitere Person hat eigene Eltern
- **WHEN** die Blutsverwandtschaftsansicht aktiv ist
- **THEN** werden die weitere Person und Personen, die nur ueber sie erreichbar sind, nicht angezeigt

### Requirement: Personen ohne Kinder koennen ausgeblendet werden

Das System MUST einen Leaf-Filter anbieten, der jede Person ausblendet, von der im vollstaendigen Grunddokument keine Eltern-Kind-Beziehung zu einem Kind ausgeht. Die Auswertung MUSS vor den anderen View-Filtern auf den vollstaendigen Grunddaten erfolgen. Der Filter MUSS mit der lokalen und der Blutsverwandtschaftsansicht kombinierbar sein.

#### Scenario: Leaf-Personen werden verborgen

- **GIVEN** ein Stammbaum enthaelt Personen mit und ohne Kinder
- **WHEN** der Leaf-Filter aktiviert wird
- **THEN** bleiben nur Personen mit mindestens einem Kind sichtbar

#### Scenario: Leaf-Filter nutzt die Grunddaten

- **GIVEN** ein Elternteil wird durch einen anderen Filter ausgeblendet, hat aber im vollstaendigen Dokument ein Kind
- **WHEN** der Leaf-Filter aktiv ist
- **THEN** wird das Elternteil nicht wegen der Sichtbarkeit des Kindes als Leaf behandelt

### Requirement: Ausgeblendete Auswahl wird synchronisiert

Das System MUST die Personenauswahl aufheben, sobald ein aktiver Filter die ausgewaehlte Person aus der sichtbaren Menge entfernt. Eine dadurch nicht mehr sichtbare Beziehungsauswahl MUSS ebenfalls aufgehoben werden. Die Inspector-Ansicht DARF keine Bearbeitung einer ausgeblendeten Person oder Beziehung vortaeuschen.

#### Scenario: Verdeckter Anker hebt die Auswahl auf

- **GIVEN** eine Person ist ausgewaehlt und ein Filter blendet sie aus
- **WHEN** die gefilterte Ansicht berechnet wird
- **THEN** wird die Auswahl aufgehoben und der Inspector zeigt keine ausgeblendete Person weiter an

#### Scenario: Sichtbare Auswahl bleibt erhalten

- **GIVEN** eine ausgewaehlte Person besteht alle aktiven Filter
- **WHEN** ein anderer Filter aktiviert wird
- **THEN** bleibt die Person ausgewaehlt und ihr Inspector bleibt erreichbar

### Requirement: Mögliche Duplikate werden als bewertete Personenpaare angezeigt und angesprungen

Das System MUST aus dem vollständigen aktuellen Familiendokument alle Paare verschiedener Personen mit identischem normalisiertem Vor- und Nachnamen ermitteln. Für den Vergleich MUESSEN führende und nachgestellte Leerzeichen sowie Groß-/Kleinschreibung normalisiert werden; Umlautvarianten oder andere Schreibweisen DÜRFEN nicht transliteriert werden. Bei drei oder mehr gleichnamigen Personen MUSS jedes eindeutige Personenpaar einzeln betrachtet werden. Paare, zwischen denen eine direkte `parent-child`-Beziehung in beliebiger Richtung besteht, MUESSEN unabhängig von Geburtsdaten, Generationenabstand und sonstiger Kompatibilität ausgeschlossen werden.

Wenn beide Personen ein gültiges Geburtsdatum besitzen, MUSS das Paar nur bei kompatiblen bekannten Datumsbestandteilen aufgenommen werden. Alle in beiden Daten vorhandenen Jahr-, Monats- und Tagesbestandteile MUESSEN übereinstimmen; ein fehlender Bestandteil ist zulässig. Wenn mindestens eine Person kein Geburtsdatum besitzt, MUSS das Paar als kompatibel gelten, sobald sich die nicht persistierte Layout-Generation der beiden Personen um höchstens eine Generation unterscheidet. Gemischte Paare aus einer Person mit und einer Person ohne Geburtsdatum MUESSEN zulässig sein. Ungültige oder nicht kompatible Datumswerte DÜRFEN kein Paar erzeugen.

Jedes kompatible Paar MUSS eine Priorität erhalten und die Treffer MUESSEN aufsteigend nach dieser Priorität sortiert werden:

1. Beide Geburtsdaten sind vollständig (`YYYY-MM-DD`) und stimmen exakt überein.
2. Beide Geburtsdaten sind vorhanden und kompatibel, aber mindestens eines ist unvollständig (`YYYY` oder `YYYY-MM`).
3. Genau eines der beiden Geburtsdaten fehlt.
4. Beide Geburtsdaten fehlen.

Bei gleicher Priorität MUSS die Reihenfolge stabil aus der Reihenfolge der Personen im Dokument abgeleitet werden. Die Kandidatenpaare MUESSEN in einem sichtbaren Bereich „Duplikate“ am Ende des Arbeitsbereichs unterhalb von Stammbaum-Arbeitsfläche und Detailinspektor erscheinen. Jedes Paar MUSS beide Personen und seine Prioritätsreihenfolge erkennen lassen. Gibt es keine kompatiblen Paare, MUSS der Bereich eine verständliche Leeranzeige zeigen.

Ein Klick auf eine der beiden Personen MUSS diese Person auswählen und den zugehörigen Knoten im aktuellen Graphen fokussieren. Die Navigation MUSS in der bearbeitbaren Übersicht und in der Federungsansicht funktionieren. Wenn eine aktive lokale Ansicht, die Blutsverwandtschaftsansicht oder der Leaf-Filter die Zielperson ausblenden würde, MUSS die Anwendung diese widersprechenden Ansichtsfilter vor der Auswahl zurücksetzen oder so anpassen, dass die Zielperson sichtbar wird. Die Navigation MUSS den Stammbaum nicht verändern.

Der Bereich „Duplikate“ MUSS über einen zugänglichen Toggle im eigenen Header ein- und ausgeblendet werden können. Er MUSS beim Laden eines Dokuments geschlossen sein. Die Suche MUSS erst beim Öffnen des Bereichs ausgeführt werden; beim Ausblenden MUSS der Inhalt verborgen bleiben, während Header, Titel und Toggle zum Wiedereinblenden sichtbar bleiben. Der Sichtbarkeitszustand DARF weder das Familiendokument, den Dirty-State noch den YAML-Export verändern.

Personenkarten MÜSSEN ihre bestehende Größe, Farbgebung, Statusmarkierungen und fachlich notwendigen Handles behalten. Der Vorname MUSS in einer eigenen sichtbaren Zeile und der Nachname darunter dargestellt werden. Das Geschlechtskürzel sowie die ausgeschriebene Geschlechtsbezeichnung „Mann“ oder „Frau“ DÜRFEN nicht mehr in der Karte erscheinen; die bestehende geschlechtsspezifische Farbgebung bleibt die visuelle Unterscheidung.

#### Scenario: Alle gleichnamigen Personenpaare werden betrachtet

- **GIVEN** drei Personen heißen `Anna Weber` und besitzen kompatible Geburtsdaten
- **WHEN** der Bereich „Duplikate“ berechnet wird
- **THEN** erscheinen alle drei eindeutigen Paare einzeln in der Trefferliste

#### Scenario: Direkte Eltern-Kind-Beziehungen werden ausgeschlossen

- **GIVEN** ein Elternteil und sein Kind heißen gleich und besitzen kein Geburtsdatum, sodass sie höchstens eine Layout-Generation auseinanderliegen
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das direkte Eltern-Kind-Paar nicht angezeigt

#### Scenario: Vollständige gleiche Geburtsdaten erhalten die höchste Priorität

- **GIVEN** zwei gleichnamige Personen besitzen beide das vollständige Geburtsdatum `1900-05-20`
- **WHEN** die möglichen Duplikate sortiert werden
- **THEN** erhält das Paar Priorität 1 und steht vor allen Paaren mit ungenaueren oder fehlenden Daten

#### Scenario: Kompatible unvollständige Geburtsdaten erhalten Priorität 2

- **GIVEN** zwei gleichnamige Personen besitzen die Geburtsdaten `1900-05` und `1900-05-20`
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das Paar aufgenommen und mit Priorität 2 hinter Priorität-1-Paaren eingeordnet

#### Scenario: Kompatible gemischte Daten erhalten Priorität 3

- **GIVEN** eine Person heißt `Anna Weber` und besitzt `1900-05-20`, eine gleichnamige Person besitzt kein Geburtsdatum und beide liegen höchstens eine Layout-Generation auseinander
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das Paar aufgenommen und mit Priorität 3 eingeordnet

#### Scenario: Zwei fehlende Geburtsdaten erhalten Priorität 4

- **GIVEN** zwei gleichnamige Personen besitzen kein Geburtsdatum und liegen in derselben oder einer benachbarten Layout-Generation
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das Paar aufgenommen und mit Priorität 4 hinter allen Paaren mit bekannten Daten eingeordnet

#### Scenario: Fehlende Daten erlauben höchstens eine Generation Unterschied

- **GIVEN** zwei gleichnamige Personen haben mindestens ein fehlendes Geburtsdatum und ihre Layout-Generationen unterscheiden sich um zwei oder mehr
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das Paar nicht aufgenommen

#### Scenario: Bekannte inkompatible Geburtsdaten werden ausgeschlossen

- **GIVEN** zwei gleichnamige Personen besitzen die Geburtsdaten `1900-05` und `1900-06`
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** wird das Paar unabhängig von seiner Layout-Generation nicht angezeigt

#### Scenario: Namen werden ohne Groß-/Kleinschreibung verglichen

- **GIVEN** eine Person heißt `Anna Weber` und eine weitere `anna weber`
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** werden beide als gleichnamiges Paar betrachtet, sofern ihre Daten oder Generationen kompatibel sind

#### Scenario: Umlautvarianten gelten nicht automatisch als gleicher Name

- **GIVEN** eine Person heißt `Müller` und eine weitere `Mueller`
- **WHEN** die möglichen Duplikate berechnet werden
- **THEN** werden die Personen nicht allein wegen der phonetisch ähnlichen Schreibweise als Paar angezeigt

#### Scenario: Keine kompatiblen Paare zeigen den Leerzustand

- **GIVEN** das vollständige Dokument enthält keine kompatiblen gleichnamigen Personenpaare
- **WHEN** die Duplikatsuche angezeigt wird
- **THEN** erscheint eine verständliche Meldung, dass keine möglichen Duplikate gefunden wurden

#### Scenario: Duplikatperson wird im Übersicht-Graphen fokussiert

- **GIVEN** ein Duplikatpaar ist sichtbar und eine seiner Personen ist im aktuellen Graphen vorhanden
- **WHEN** die Benutzerin den Personeneintrag anklickt
- **THEN** wird diese Person ausgewählt und ihr Knoten im Übersicht-Graphen fokussiert

#### Scenario: Ausgeblendete Duplikatperson wird sichtbar gemacht

- **GIVEN** eine Duplikatperson wird durch die lokale Ansicht, die Blutsverwandtschaftsansicht oder den Leaf-Filter ausgeblendet
- **WHEN** die Benutzerin ihren Eintrag anklickt
- **THEN** werden die widersprechenden Ansichtsfilter zurückgesetzt oder angepasst, die Person wird sichtbar und anschließend ausgewählt und fokussiert

#### Scenario: Duplikatperson wird in der Federungsansicht fokussiert

- **GIVEN** die Federungsansicht ist aktiv und ein Duplikatpaar sichtbar
- **WHEN** die Benutzerin einen Personeneintrag anklickt
- **THEN** wird der zugehörige Knoten in der Federungsansicht fokussiert, ohne eine fachliche Dokumentänderung auszulösen

#### Scenario: Duplikatsuche verändert keine Stammbaumdaten

- **GIVEN** mögliche Duplikatspaare werden angezeigt oder eine Person aus einem Paar wird fokussiert
- **WHEN** die Benutzerin den Stammbaum exportiert oder den Speicherstatus prüft
- **THEN** bleiben Personen, Beziehungen, IDs, YAML-Inhalt und Dirty-State unverändert

#### Scenario: Duplikatbereich kann unabhängig ausgeblendet werden

- **GIVEN** der Bereich „Duplikate“ ist geöffnet und steht am Ende des Arbeitsbereichs
- **WHEN** die Benutzerin den Toggle im Header „Duplikate“ betätigt
- **THEN** wird nur der Inhalt des Duplikatbereichs ausgeblendet, während dessen Header und die übrige Arbeitsfläche unverändert bleiben
- **AND** der Toggle ermöglicht das erneute Einblenden des Duplikatinhalts

#### Scenario: OCR-Vorschläge können unabhängig ausgeblendet werden

- **GIVEN** die Anwendung wird ohne OCR-Vorschlagsbereich angezeigt
- **WHEN** die Benutzerin nach einem OCR-Toggle sucht
- **THEN** wird kein OCR-Bereich und kein OCR-Toggle angeboten
- **AND** der Duplikatbereich bleibt am Ende des Arbeitsbereichs verfügbar

#### Scenario: Personenkarten zeigen Namen kompakt und ohne Geschlechtslabel

- **GIVEN** eine Person mit Vorname `Anna`, Nachname `Weber` und Geschlecht `Frau` wird im Graphen angezeigt
- **WHEN** die Personenkarten gerendert werden
- **THEN** erscheint `Anna` in einer Zeile und `Weber` in der folgenden Zeile
- **AND** weder `W`/`Frau` noch `M`/`Mann` wird als Geschlechtsanzeige in der Karte gerendert
- **AND** die geschlechtsspezifische Kartenfarbe bleibt erhalten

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

### Requirement: Vorfahrenansichten sind auswählbare, nicht persistierte Filter

Das System MUST die Aktionen „Alle Personen“, „Nur Blutsverwandte“, „Direkte Vorfahren“, „Erweiterte direkte Vorfahren“, „Nachkommen“, „Erweiterte Nachkommen“, „Direkte Vor und Nachfahren“ und „Erweiterte direkte Vor und Nachfahren“ als Buttons anbieten. Die sieben personenbezogenen Modi MUESSEN beim Klick die zu diesem Zeitpunkt ausgewaehlte Person als Anker verwenden. Ein erneuter Klick auf denselben Button MUSS den Filter erneut mit der dann ausgewaehlten Person berechnen. Die Buttons DÜRFEN keinen dauerhaften Auswahl-, Checked- oder Radiozustand anzeigen. Das Auswaehlen einer anderen sichtbaren Person DARF die bestehende Filterprojektion nicht veraendern; es MUSS nur den Inspektor auf die neue Person umstellen. Ohne ausgewaehlte Person MUESSEN die sieben personenbezogenen Aktionen die Ansicht unveraendert lassen. „Alle Personen“ MUSS den Blutlinienmodus jederzeit zuruecksetzen, ohne andere aktive Ansichtsfilter zu veraendern. Die Modi MUESSEN mit lokaler Ansicht und Leaf-Filter kombinierbar sein; deren bestehende Schnittmengenlogik bleibt erhalten. Alle Modi MUESSEN reine View-Zustaende bleiben und duerfen weder das Dokument noch den normalen Vollbaum-YAML-Export veraendern.

#### Scenario: Die Filteroptionen sind ausloesende Buttons

- **GIVEN** die Ansichtsfilter werden angezeigt
- **WHEN** die Benutzerin die Blutlinien- und Nachkommenfilter betrachtet
- **THEN** sind „Alle Personen“, „Nur Blutsverwandte“, „Direkte Vorfahren“, „Erweiterte direkte Vorfahren“, „Nachkommen“, „Erweiterte Nachkommen“, „Direkte Vor und Nachfahren“ und „Erweiterte direkte Vor und Nachfahren“ als Buttons und nicht als Radio-Selectoren vorhanden
- **AND** kein Button zeigt einen dauerhaften Checked- oder Aktivzustand an

#### Scenario: Ein Blutlinienbutton filtert die aktuell ausgewaehlte Person

- **GIVEN** Person A ist ausgewaehlt und mehrere Personen sind im Stammbaum sichtbar
- **WHEN** die Benutzerin „Nur Blutsverwandte“ klickt
- **THEN** zeigt die Ansicht nur die Blutsverwandten von Person A nach der bestehenden Blutlinienlogik

#### Scenario: Ein Personenwechsel wendet den bestehenden Filter nicht erneut an

- **GIVEN** Person A ist ausgewaehlt und „Nur Blutsverwandte“ wurde fuer Person A angewendet
- **WHEN** die Benutzerin eine andere sichtbare Person B auswaehlt
- **THEN** bleibt die sichtbare Graphprojektion unveraendert
- **AND** der Inspektor zeigt Person B an

#### Scenario: Ein erneuter Klick uebernimmt die neue Person als Anker

- **GIVEN** die Ansicht zeigt weiterhin den fuer Person A angewendeten Blutlinienfilter und Person B ist ausgewaehlt
- **WHEN** die Benutzerin erneut „Nur Blutsverwandte“ klickt
- **THEN** wird der Filter mit Person B als Anker neu berechnet

#### Scenario: Die Modi ersetzen sich erst durch einen neuen Buttonklick

- **GIVEN** „Nur Blutsverwandte“ wurde fuer eine ausgewaehlte Person angewendet
- **WHEN** die Benutzerin „Direkte Vorfahren“ klickt
- **THEN** wird nur „Direkte Vorfahren“ als neuer Blutlinienmodus angewendet
- **AND** der vorherige Blutlinienmodus wird ersetzt

#### Scenario: Kein Anker laesst die Vollansicht unveraendert

- **GIVEN** keine Person ist ausgewaehlt
- **WHEN** die Benutzerin einen personenbezogenen Vorfahren- oder Nachkommenbutton klickt
- **THEN** bleibt die vollstaendige Personenmenge sichtbar und es werden keine Beziehungen aus dem Dokument entfernt

#### Scenario: Alle Personen setzt nur den Blutlinienfilter zurueck

- **GIVEN** ein Blutlinien- oder Nachkommenmodus ist aktiv und ein Leaf-Filter oder eine lokale Ansicht kann ebenfalls aktiv sein
- **WHEN** die Benutzerin „Alle Personen“ klickt
- **THEN** wird der Blutlinien- und Nachkommenfilter entfernt
- **AND** die anderen aktiven Ansichtsfilter bleiben unveraendert

#### Scenario: Der Nachkommenbutton übernimmt die aktuelle Person

- **GIVEN** Person A ist ausgewaehlt und mehrere Personen sind im Stammbaum sichtbar
- **WHEN** die Benutzerin „Nachkommen“ klickt
- **THEN** zeigt die Ansicht die Nachkommenansicht mit Person A als Anker
- **AND** ein späterer Wechsel zu Person B verändert die sichtbare Graphprojektion nicht

#### Scenario: Der erweiterte Nachkommenbutton kann erneut angewendet werden

- **GIVEN** die erweiterte Nachkommenansicht wurde für Person A angewendet und Person B ist danach ausgewählt
- **WHEN** die Benutzerin erneut „Erweiterte Nachkommen“ klickt
- **THEN** wird die erweiterte Nachkommenansicht mit Person B als neuem Anker berechnet

#### Scenario: Filter veraendern keine gespeicherten Daten

- **GIVEN** ein Vorfahren- oder Nachkommenmodus ist aktiv und die Ansicht ist gefiltert
- **WHEN** die Benutzerin den Stammbaum mit „Speichern“ sichert
- **THEN** enthaelt der normale Export weiterhin alle Personen und Beziehungen ohne Ansichtsmodus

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

### Requirement: Eine Nachkommenansicht kann gefiltert werden

Das System MUST eine Ansicht „Nachkommen“ anbieten, die den ausgewaehlten Anker und alle Personen enthaelt, die ueber beliebig viele gerichtete parent-child-Beziehungen abwaerts vom Anker erreichbar sind. Die Ansicht MUSS den Partner des Ankers sowie die direkten Partner aller angezeigten Nachkommen enthalten. Sie MUSS Eltern, Kinder und alle sonst ausschliesslich ueber einen Partner erreichbaren Personen ausschliessen. Die Auswertung MUSS fuer jede Generation gelten und darf nicht auf eine feste Tiefe begrenzt sein.

#### Scenario: Kinder und Enkel des Ankers bleiben sichtbar

- **GIVEN** der Anker hat ein Kind, ein Enkelkind und eine getrennte Person
- **WHEN** die Ansicht „Nachkommen“ aktiviert wird
- **THEN** werden der Anker, das Kind und das Enkelkind angezeigt
- **AND** die getrennte Person bleibt unsichtbar

#### Scenario: Partner der Nachkommen werden ausgeschlossen

- **GIVEN** der Anker hat einen Partner und ein Nachkomme hat einen Partner, der eigene Eltern und ein weiteres Kind aus einer anderen Beziehung hat
- **WHEN** die Ansicht „Nachkommen“ aktiviert wird
- **THEN** werden der Anker, sein Partner, der Nachkomme und dessen Partner angezeigt
- **AND** die Eltern des Nachkommenpartners und das weitere Kind bleiben unsichtbar

#### Scenario: Eine lange Nachkommenlinie wird nicht auf eine feste Generation begrenzt

- **GIVEN** der Anker hat eine Nachkommenlinie über mehr als zehn Generationen
- **WHEN** die Ansicht „Nachkommen“ aktiviert wird
- **THEN** bleiben alle über parent-child-Beziehungen erreichbaren Nachkommen sichtbar

### Requirement: Eine erweiterte Nachkommenansicht kann gefiltert werden

Das System MUST eine Ansicht „Erweiterte Nachkommen“ anbieten. Sie MUSS den Anker und alle Nachkommen des Ankers sowie den direkten Partner des Ankers und alle direkten Partner jedes tatsächlichen Nachkommens enthalten. Zusätzlich MUSS sie jedes Kind jedes Partners eines tatsächlichen Nachkommens enthalten, auch wenn dieses Kind nicht über den Anker abstammt. Der Partner des Ankers MUSS als einzelner Knoten sichtbar sein; seine eigene Familienlinie DARF nicht allein durch diese Ansicht eingeschlossen werden. Die Erweiterung DARF keine Partner der neu hinzugekommenen Kinder, keine Eltern der Partner und keine weiteren Personen aus einer Partnerkette rekursiv einbeziehen.

#### Scenario: Alle Partner der Nachkommen und deren Kinder bleiben sichtbar

- **GIVEN** ein Nachkomme hat zwei Partner und diese Partner haben jeweils Kinder
- **WHEN** die Ansicht „Erweiterte Nachkommen“ aktiviert wird
- **THEN** werden der Anker, der Nachkomme, beide Partner und alle Kinder dieser Partner angezeigt

#### Scenario: Der Partner des Ankers bleibt ausgeschlossen

- **GIVEN** der Anker hat einen Partner und dieser Partner hat ein eigenes Kind sowie der Anker ein Kind
- **WHEN** die Ansicht „Erweiterte Nachkommen“ aktiviert wird
- **THEN** werden der Anker, sein Partner und das Kind des Ankers angezeigt
- **AND** das eigene Kind des Ankerpartners bleibt unsichtbar

#### Scenario: Die Erweiterung folgt keiner Partnerkette

- **GIVEN** ein Partner eines Nachkommens hat ein Kind mit einer weiteren Person und diese weitere Person hat eigene Eltern
- **WHEN** die Ansicht „Erweiterte Nachkommen“ aktiviert wird
- **THEN** wird das Kind des eingeschlossenen Partners angezeigt
- **AND** die weitere Person, ihre Eltern und der Partner des Kindes werden nicht allein deshalb angezeigt

### Requirement: Vollständigkeit direkter Vorfahren anzeigen

Die Ansicht «Direkte Vorfahren» SHALL für den Filteranker je Generation einen geteilten Balken anzeigen. Explizite und implizite Eltern-Kind-Beziehungen aus dem Dokument belegen Plätze. Jeder Platz teilt sich in der nächsten Zeile in zwei Elternplätze. Die Übersicht MUST belegte Plätze und unterschiedliche Personen separat zählen. Die erste Generation ohne belegten Platz SHALL die letzte Zeile sein. Wenn dieselbe Personen-ID an mehr als einem belegten Platz im dargestellten Diagramm vorkommt, MUST jedes ihrer Segmente farblich hervorgehoben werden. Einmalig vorkommende Personenplätze bleiben ohne diese Hervorhebung.

#### Scenario: Elternteil fehlt

- **WHEN** ein Elternteil des Filterankers fehlt
- **THEN** bleiben sein Platz und die beiden Grosselternplätze in derselben Hälfte leer

#### Scenario: Person belegt mehrere Plätze

- **WHEN** dieselbe Person über mehrere Abstammungswege erreichbar ist
- **THEN** belegt sie alle zugehörigen Plätze in der Generation des jeweiligen Wegs
- **AND** zählt pro Generation einmal zu den unterschiedlichen Personen
- **AND** alle ihre belegten Segmente im Diagramm sind farblich hervorgehoben

#### Scenario: Einmalige Person bleibt unverändert dargestellt

- **WHEN** eine Person nur einen belegten Platz im dargestellten Diagramm hat
- **THEN** wird ihr Segment nicht als Mehrfachvorkommen hervorgehoben
- **AND** die Platz- und Personenzählungen bleiben unverändert

### Requirement: Personen aus der Vorfahren-Vollständigkeit fokussieren

Jedes belegte Segment in der Vorfahren-Vollständigkeit SHALL als zugänglicher Button die dargestellte Person benennen. Beim Aktivieren SHALL die Person im Stammbaum ausgewählt und ihr Knoten fokussiert werden, während der aktive Vorfahrenfilter bestehen bleibt. Alle Segmente, die im angezeigten Diagramm dieselbe ID wie die ausgewählte Person haben, MUST eine sichtbare Auswahl-Markierung erhalten. Die Auswahl-Markierung MUST neben der bestehenden Korall-Markierung für mehrfach vorkommende Personen erkennbar bleiben. Beim Wechsel der Personenauswahl MUST die Markierung zu allen Segmenten der neu ausgewählten Person wechseln. Freie Plätze SHALL keine Aktion auslösen.

#### Scenario: Bekannte Person wird aus dem Vorfahrenbalken geöffnet

- **WHEN** der Benutzer ein belegtes Personensegment auswählt
- **THEN** wird die dargestellte Person ausgewählt und ihr Knoten fokussiert
- **AND** die direkte Vorfahrenansicht bleibt aktiv
- **AND** alle Segmente dieser Personen-ID im Diagramm erhalten eine Auswahl-Markierung

#### Scenario: Alle Vorkommen der ausgewählten Person sind markiert

- **GIVEN** dieselbe Person kommt im angezeigten Vorfahren-Diagramm an mehreren Stellen vor
- **WHEN** der Benutzer eines ihrer Segmente auswählt
- **THEN** sind alle Segmente dieser Person sichtbar als ausgewählt markiert
- **AND** eine vorhandene Korall-Markierung für Mehrfachvorkommen bleibt erkennbar

#### Scenario: Markierung folgt einer geänderten Auswahl

- **GIVEN** ein Segment einer Person ist ausgewählt
- **WHEN** der Benutzer ein Segment einer anderen Person auswählt
- **THEN** sind alle Segmente der neu ausgewählten Person markiert
- **AND** die zuvor ausgewählte Person trägt keine Auswahl-Markierung mehr

#### Scenario: Vorfahrenplatz ist leer

- **WHEN** der Benutzer einen nicht belegten Platz sieht
- **THEN** ist für diesen Platz keine Navigation verfügbar

### Requirement: Aktualisieren bewahrt die aktuelle Baumansicht

Nach erfolgreichem Aktualisieren MUST die Anwendung den aktuellen Ansichtsmodus, alle aktiven Filter samt Ankern, die Suche und den Farbmodus beibehalten. Die sichtbare Projektion MUST mit dem neu geladenen Dokument neu berechnet werden, sodass neue und geänderte Personen nach denselben Filtern angezeigt werden. Temporäre Knotenpositionen MUST erhalten bleiben. Eine ausgewählte Person oder Beziehung MUST ausgewählt bleiben, solange ihre ID im neu geladenen Dokument existiert; andernfalls MUST die Auswahl aufgehoben werden. Das Aktualisieren MUST keine automatische Fit-View-Anforderung auslösen.

#### Scenario: Direkte Vorfahrenansicht zeigt ergänzte Vorfahren

- **GIVEN** eine Person ist ausgewählt und der Filter „Direkte Vorfahren“ ist aktiv
- **AND** die Quelldatei wurde um eine weitere bekannte Vorfahrenbeziehung ergänzt
- **WHEN** die Datei aktualisiert wird
- **THEN** bleiben derselbe Anker und der direkte Vorfahrenfilter aktiv
- **AND** die ergänzte Person erscheint in der sichtbaren Projektion

#### Scenario: Weitere Ansichtsfilter bleiben beim Aktualisieren aktiv

- **GIVEN** ein Ansichtsmodus, ein Ortsfilter, eine Suche und temporäre Knotenpositionen sind gesetzt
- **WHEN** eine gültig geänderte Datei aktualisiert wird
- **THEN** bleiben diese Ansichtseinstellungen erhalten und die Suche wird auf das neue Dokument angewandt

#### Scenario: Entfernte Auswahl wird aufgehoben

- **GIVEN** die ausgewählte Person oder Beziehung ist in der neu geladenen Datei nicht mehr vorhanden
- **WHEN** die Datei aktualisiert wird
- **THEN** wird die nicht mehr gültige Auswahl aufgehoben, während Ansichtsmodus und aktive Filter erhalten bleiben

### Requirement: Stammbaum in fensterbreiten Generationszeilen anzeigen

Die App MUST eine schreibgeschützte Arbeitsflächenansicht «Generationen» anbieten. Beim Öffnen und Zurücksetzen MUST die Baumfläche die gesamte Fensterbreite nutzen. Der Seiteninspektor ist in diesem Modus ausgeblendet. Jeder in der aktuellen Filteransicht enthaltene Personeneintrag MUST genau einen auswählbaren Knoten in seiner Generation erhalten. Alle belegten Generationszeilen MUST dieselbe Breite haben und deren Platz gleichmässig auf ihre sichtbaren Personen verteilen. Karten MUST in dichten Zeilen so verkleinert werden, dass sie in ihre Plätze passen. Sichtbare Ehe- und Eltern-Kind-Beziehungen MUST als Verbindungen mit zwei dargestellten Endpunkten erscheinen.

#### Scenario: Dichte und schwach belegte Generation teilen dieselbe Breite

- **GIVEN** der Stammbaum enthält eine schwach belegte und eine so dicht belegte Generation, dass ihre Karten in Normalgrösse über die Fensterbreite hinausragen würden
- **WHEN** die Benutzerin «Generationen» öffnet
- **THEN** steht beiden Zeilen dieselbe Fensterbreite zur Verfügung und die Karten der dichten Zeile erscheinen kleiner
- **AND** in der Übersicht passen beide Zeilen horizontal ins Fenster und der Seiteninspektor ist ausgeblendet

#### Scenario: Filter bestimmt Personen und Beziehungen

- **GIVEN** eine Person ist über mehrere Pfade verwandt und ein aktiver Filter blendet einen anderen Endpunkt einer Beziehung aus
- **WHEN** die Generationsansicht dargestellt wird
- **THEN** erscheint die sichtbare Person einmal in ihrer Generation
- **AND** die sichtbaren Ehe- und Eltern-Kind-Beziehungen werden gezeichnet und die Beziehung zum ausgeblendeten Endpunkt fehlt

#### Scenario: Personenauswahl in der schreibgeschützten Ansicht

- **GIVEN** die Generationsansicht zeigt eine Person
- **WHEN** die Benutzerin ihren Knoten anklickt und anschliessend versucht, ihn zu verschieben
- **THEN** lässt sich die Person auswählen
- **AND** ein Ziehen lässt ihren Platz in der Zeile bestehen und verändert keine gespeicherten Positionen

#### Scenario: Ansicht ist leer

- **GIVEN** die aktuellen Filter lassen keine Person sichtbar
- **WHEN** die Generationsansicht angezeigt wird
- **THEN** meldet die Baumfläche die leere Filteransicht und zeigt keine verwaisten Verbindungen

### Requirement: Dichte Generationszeilen lassen sich bis zur lesbaren Person vergrössern

Die Generationsansicht MUST Verschieben und kontinuierliches Hinein- und Herauszoomen anbieten. Beim Zoom mit dem Mauszeiger MUST der Punkt unter dem Zeiger als Bezugspunkt dienen. Die relative Anordnung von Knoten und Verbindungen MUST beim Zoom erhalten bleiben. Die App MUST tief genug zoomen können, um auch die kleinste Karte des aktuellen Baums mindestens auf die übliche Kartenbreite zu vergrössern. Weitere Vergrösserung MUST im technisch darstellbaren Bereich möglich sein. Die Übersichtsaktion MUST auf die fensterbreite Ausgangsansicht zurückführen.

#### Scenario: Kleinste Karte hineinzoomen und zur Übersicht zurückkehren

- **GIVEN** ein Knoten in einer dichten Zeile ist in der Übersicht zu klein zum Lesen
- **WHEN** die Benutzerin wiederholt über diesem Knoten hineinzoomt
- **THEN** bleibt der Knoten beim Zeiger und seine Beschriftung erreicht mindestens die Grösse einer üblichen Karte
- **AND** Knoten und Verbindungen behalten ihre relativen Positionen
- **WHEN** die Benutzerin zur Übersicht zurückkehrt
- **THEN** passen die Generationszeilen wieder in die gesamte Fensterbreite

#### Scenario: Suche fokussiert eine Person in einer dichten Zeile

- **GIVEN** die bestehende Personensuche findet in der Generationsansicht eine Person in einer dichten Zeile
- **WHEN** die Benutzerin zu diesem Treffer springt
- **THEN** wird die Person ausgewählt und ihre Karte in lesbarer Grösse fokussiert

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

### Requirement: Kanten und Rahmen sind proportional zu den Personenkarten

«Generationen» MUST die Dicke von Eltern-Kind- und Eheverbindungen, deren Pfeilspitzen und Ehezeichen samt Rahmen auf die Grösse der verbundenen Karten abstimmen. Die Proportion richtet sich bei unterschiedlich grossen Endpunkten nach der kleineren Karte. Die Dicke der Kartenrahmen MUST sich an der jeweiligen Karte orientieren. Die Proportionen MUST bei verschiedenen Zoomstufen erkennbar gleich bleiben.

#### Scenario: Dichte Zeile bei tiefer Vergrösserung

- **GIVEN** eine dicht belegte Generation umfasst kleine Personenkarten mit Eltern-Kind- und Eheverbindungen
- **WHEN** die Benutzerin die Zeile so weit vergrössert, dass die Karten gut lesbar sind
- **THEN** bleiben Linien, Pfeilspitzen, Ehezeichen und deren Umrandungen so proportioniert, dass die Karten klar erkennbar bleiben
- **AND** die Kartenrahmen erscheinen im selben Verhältnis zur Karte wie bei einer gewöhnlich grossen Karte

### Requirement: Vorfahren-Vollständigkeit hebt die Abstammungslinie der ausgewählten Person hervor

Ist eine Person ausgewählt, die in der Vorfahren-Vollständigkeit vorkommt, MUST die Anzeige zu jedem ihrer Vorkommen die Nachkommen entlang des Pfads zur Wurzel und die Vorfahren in dem zugehörigen Zweig markieren. Die Wurzel MUST als Teil der markierten Linie erkennbar sein. In älteren Zeilen MUST der markierte Zweig die Breite des ausgewählten Platzes behalten. Freie Plätze im markierten Zweig MUST einen dezenten Hintergrund erhalten und als freie, nicht interaktive Plätze erkennbar bleiben. Die Markierung für die Linie MUST sich von der Markierung der ausgewählten Person und der Markierung für Mehrfachvorkommen unterscheiden.

#### Scenario: Auswahl eines Grosselternteils

- **GIVEN** eine Grossmutter belegt ein Viertel der Grosselternzeile und mindestens ein Elternteil dieser Grossmutter ist bekannt
- **WHEN** die Benutzerin diese Grossmutter auswählt
- **THEN** sind oberhalb der Auswahl der zugehörige Elternteil auf dem Weg zum Anker und die Wurzel markiert
- **AND** der bekannte Elternteil der Grossmutter ist darunter innerhalb desselben Viertels markiert
- **AND** benachbarte Zweige bleiben neutral

#### Scenario: Ein Elternplatz im Zweig ist frei

- **GIVEN** die ausgewählte Person hat in der nächsten Zeile einen freien und einen belegten Elternplatz
- **WHEN** die Vorfahren-Vollständigkeit die Linie anzeigt
- **THEN** erhält der freie Platz den dezenten Hintergrund des Vorfahrenbereichs
- **AND** der belegte Platz hebt sich erkennbar davon ab und bleibt auswählbar

#### Scenario: Die ausgewählte Person belegt mehrere Plätze

- **GIVEN** dieselbe Person kommt auf mehreren Pfaden in der Anzeige vor
- **WHEN** die Benutzerin eines ihrer Segmente auswählt
- **THEN** sind die Pfade zur Wurzel und die Vorfahrenbereiche für jedes Vorkommen sichtbar markiert
- **AND** die Auswahl- und Mehrfachmarkierungen der Person bleiben unterscheidbar

#### Scenario: Auswahl wechselt zur Wurzel

- **GIVEN** eine von der Wurzel verschiedene Person ist ausgewählt
- **WHEN** die Benutzerin die Wurzel im Stammbaum auswählt
- **THEN** sind die Wurzel und die vollständigen Vorfahrenbereiche in allen angezeigten Zeilen markiert

#### Scenario: Auswahl gehört nicht zur dargestellten Abstammungslinie

- **GIVEN** die Anzeige markiert die Linie einer ausgewählten Person
- **WHEN** die Auswahl aufgehoben wird oder zu einer Person ausserhalb des Diagramms wechselt
- **THEN** verschwindet die Linienmarkierung

### Requirement: Vertikaler Zeilenabstand folgt der Kartengrösse

In «Generationen» MUST der vertikale Abstand zwischen der Unterkante einer Zeile und der Oberkante der nächsten belegten Zeile die Hälfte der kleineren Kartenhöhe der beiden Zeilen betragen. Hinein- und Herauszoomen MUST dieses Verhältnis erhalten.

#### Scenario: Eine dichte Zeile grenzt an eine dünner belegte Zeile

- **GIVEN** zwei benachbarte Generationszeilen enthalten unterschiedlich grosse Personenkarten
- **WHEN** die Benutzerin die Ansicht öffnet und anschliessend hineinzoomt
- **THEN** beträgt der vertikale Abstand zwischen den Zeilen bei beiden Zoomstufen die Hälfte der kleineren Kartenhöhe

### Requirement: Grosse Bäume kompakt bearbeiten

Die Bearbeitungsansicht MUST grosse gefilterte oder ungefilterte Bäume bei kleiner Vergrösserung kompakt anzeigen und beim Hineinzoomen bedienbare Personenkarten darstellen.

#### Scenario: Vom kompakten Baum zur bearbeitbaren Person wechseln

- **GIVEN** ein grosser Baum ist in der Bearbeitungsansicht geöffnet
- **WHEN** der Benutzer in einen Bereich hineinzoomt
- **THEN** die Karten im Ausschnitt erscheinen und öffnen bei Auswahl den Personeninspektor
- **AND** die Gesamtansicht lässt sich wiederherstellen

#### Scenario: Farbkategorie ändert sich in der kompakten Übersicht

- **GIVEN** die kompakte Übersicht ist sichtbar
- **WHEN** der Benutzer die Färbung nach Ortschaft wählt
- **THEN** die Übersicht übernimmt die Ortsfarben der Personenkarten sofort

### Requirement: Verbindungen am Rand des Ausschnitts anzeigen

Die Detailansicht MUST eine Verbindung darstellen, sobald mindestens einer ihrer Endpunkte sichtbar ist.

#### Scenario: Ein Endpunkt liegt ausserhalb des Ausschnitts

- **WHEN** nur der Anfang oder nur das Ende einer Verbindung im Ausschnitt liegt
- **THEN** der sichtbare Teil der Verbindung bleibt dargestellt

### Requirement: Verbindungen der ausgewählten Person hervorheben

Die Bearbeitungsansicht MUST die direkten Verbindungen einer ausgewählten Person in der Detailansicht und der kompakten Übersicht hervorheben.

#### Scenario: Auswahl wechselt oder wird aufgehoben

- **WHEN** der Benutzer eine andere Person auswählt oder die Auswahl aufhebt
- **THEN** die Hervorhebung folgt der aktuellen Auswahl und verschwindet bei aufgehobener Auswahl

### Requirement: Werkzeuge auf schmalen Bildschirmen einklappen

Auf schmalen Bildschirmen MUST die Arbeitsfläche aufklappbare Bereiche für Suche, Filter und Bearbeitung anbieten und den Stammbaum bei geschlossenen Bereichen direkt darunter zeigen.

#### Scenario: Mobile Arbeitsfläche öffnen

- **WHEN** die Seite auf einem schmalen Bildschirm geöffnet wird
- **THEN** Suche, Filter und Bearbeitung sind zunächst geschlossen und einzeln aufrufbar

#### Scenario: Zwischen Werkzeugen wechseln

- **GIVEN** ein Werkzeugbereich ist geöffnet
- **WHEN** ein anderer Bereich geöffnet wird
- **THEN** der vorherige Bereich schliesst und sein Eingabezustand bleibt erhalten
- **AND** ein erneuter Klick auf den offenen Bereich schliesst ihn

#### Scenario: Arbeitsfläche am Desktop öffnen

- **WHEN** die Seite auf einem breiten Bildschirm geöffnet wird
- **THEN** Suche, Filter und Bearbeitung sind direkt bedienbar
