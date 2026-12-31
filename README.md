# Qwixx Spielzettel

Digitaler Spielzettel für Qwixx: Gewürfelt wird mit echten Würfeln, die App ersetzt den Block. Sie prüft die Regeln, zählt die Punkte und läuft nach dem ersten Öffnen auch ohne Internet.

Inoffizielles Fanprojekt, nicht vom Nürnberger-Spielkarten-Verlag.

## Varianten

Klassisch, Gemixxt (Farben, Zahlen), Big Points, Double (zweites Kästchen, Doppelzahlen), Connected (Treppe, Kette), Bonus (Leiste, Symbole), X-Change und Longo.

## Aufbau

- `docs/` ist die fertige App, ohne Build-Schritt. `regeln.js` enthält Zettelaufbau und Regeln, `app.js` die Oberfläche, `sw.js` den Offline-Betrieb.
- `test/` enthält die Regeltests.
- `docs/wizard/` ist eine eigenständige zweite App: „Block der Wahrheit“, ein Punkteblock für das Kartenspiel Wizard (siehe unten).

## Ändern

1. Dateien in `docs/` bearbeiten.
2. `npm run version-setzen` ausführen, damit installierte Apps die neue Version laden.
3. `npm test` ausführen.

## Veröffentlichen

GitHub Pages: Settings > Pages > Deploy from a branch > `main` und `/docs`.

Die Schrift Rubik steht unter der SIL Open Font License, siehe `docs/fonts/LICENSE.txt`.

## Versionen

- **Version 2.2** (`main`): eigene Gestaltung für jede Variante, Sonderfelder sind schwarz.
- **Version 2.1**: Spielanleitung zu allen Varianten und zur Bedienung (`docs/anleitung.js`).
- **Version 2**: echte Zettel als Vorschau in der Übersicht, „Weiterspielen“, Regeln und Punktetafel im Spiel, Zurück-Taste, größere Felder auf kleinen Handys.
- **Version 1** (`version-1`): erster veröffentlichter Stand.

## Block der Wahrheit (Wizard)

Punkteblock für Wizard mit echten Karten, unter `docs/wizard/`: Ansagen und Stiche eintippen, die App rechnet Punkte, Geber und Rangliste aus. Mit allen Varianten, Bombe und Wolke, Spielanleitung und Offline-Betrieb. Inoffizielles Fanprojekt, nicht von Amigo.

Die App hat einen eigenen Service Worker, eigene Speicherschlüssel (`wizard-…`) und eine eigene App-Kennung, damit sie den Qwixx-Spielzettel nicht berührt. Die Schriften Alegreya Sans und Grenze Gotisch stehen unter der SIL Open Font License, siehe `docs/wizard/fonts/`.
