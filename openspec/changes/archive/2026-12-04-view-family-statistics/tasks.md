## 1. Verhalten durch Tests festhalten

- [x] 1.1 In `e2e/view-statistics.spec.ts` prüfen, dass der Bericht einen Ortsfilter auf Personen und gemeinsame Kinder anwendet und beim erneuten Öffnen den ungespeicherten Stand übernimmt. Mit `npm run test:e2e -- e2e/view-statistics.spec.ts` den erwarteten Fehlschlag beobachten.
- [x] 1.2 In derselben Testsuite die leere Filterkombination und einen blockierten Berichtstab prüfen. Den erwarteten Fehlschlag vor der Implementierung beobachten.

## 2. Bericht anbinden und prüfen

- [x] 2.1 Berechnung und HTML-Renderer aus dem CLI-Einstieg in browserfähigen gemeinsamen Code verschieben. Mit `npm run test:scripts` die Kompatibilität prüfen.
- [x] 2.2 Die Aktion „Statistik“ mit dem gefilterten Arbeitsdokument, Tab und Fehleranzeige anbinden. `npm run test:e2e -- e2e/view-statistics.spec.ts` muss erfolgreich sein.
- [x] 2.3 Die GUI-Nutzung neben dem CLI-Aufruf in `openspec/README.md` dokumentieren. `npm run verify` und `npm run test:e2e` erfolgreich ausführen.
