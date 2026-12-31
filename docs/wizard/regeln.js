// Regeln für den Block der Wahrheit. Reine Funktionen, ohne Oberfläche.
const REGELN = {
  arten: {
    klassisch: { name: 'Klassisch', text: 'Jede Runde eine Karte mehr.' },
    einfarbig: { name: 'Einfarbig', text: 'Für 3 oder 4 Personen. Zwölf Runden ohne Trumpf, los geht es mit vier Karten.' },
    maximus: { name: 'Maximus', text: 'Nur fünf Runden. In jeder werden alle Karten verteilt, die Trumpffarbe steht fest.' }
  },
  ansagen: {
    offen: { name: 'Offen', text: 'Reihum, links vom Geber geht es los.' },
    plusminus: { name: 'Plus/minus Eins', text: 'Die Ansagen dürfen zusammen nicht genau die Zahl der Stiche ergeben.' },
    verdeckt: { name: 'Verdeckter Tipp', text: 'Alle legen sich geheim fest und decken dann gleichzeitig auf.' },
    geheim: { name: 'Geheime Vorhersage', text: 'Alle schreiben ihre Ansage auf einen Zettel und decken erst nach der Runde auf.' }
  },
  // Welche Optionen passen zusammen? Unpassendes wird abgeschaltet.
  bereinigt(c) {
    const k = { ...c };
    if (k.art === 'einfarbig' && k.namen.length > 4) k.art = 'klassisch';
    if (k.art !== 'klassisch') k.sonder = k.hellsehen = false;
    if (k.sonder) k.hellsehen = false;
    return k;
  },
  runden: c => c.art === 'einfarbig' ? 12 : c.art === 'maximus' ? 5 : 60 / c.namen.length,
  karten: (c, r) => c.art === 'einfarbig' ? r + 4 : c.art === 'maximus' ? 60 / c.namen.length : r + 1,
  // Fester Trumpf der Runde; null heißt: wird aufgedeckt. Mit Sonderkarten bleibt auch in der letzten Runde eine Karte dafür übrig.
  trumpf(c, r) {
    if (c.art === 'maximus') return ['Blau', 'Rot', 'Grün', 'Gelb', 'kein'][r];
    return c.art === 'einfarbig' || (!c.sonder && r === REGELN.runden(c) - 1) ? 'kein' : null;
  },
  geber: (c, r) => (c.geber + r) % c.namen.length,
  reihe: (c, r) => c.namen.map((_, i) => (REGELN.geber(c, r) + 1 + i) % c.namen.length),
  leer: c => ({ a: c.namen.map(() => null), s: c.namen.map(() => null), bombe: false, wolke: null }),
  // Ansage nach einer möglichen Änderung durch die Wolke
  ansage: (R, p) => R.a[p] === null ? null : R.a[p] + (R.wolke && R.wolke.p === p ? R.wolke.d : 0),
  punkte(R, p) {
    const d = Math.abs(REGELN.ansage(R, p) - R.s[p]);
    return d ? -10 * d : 20 + 10 * R.s[p];
  },
  voll: (R, f) => R[f].every(x => x !== null),
  summe: (R, f) => R[f].reduce((x, y) => x + (y || 0), 0),
  zuVergeben: (c, r, R) => REGELN.karten(c, r) - (R.bombe ? 1 : 0),
  // Plus/minus Eins: die Zahl, die die letzte Person nicht ansagen darf
  verboten(c, r, R, p) {
    if (c.ansage !== 'plusminus' || R.a.some((x, i) => x === null && i !== p)) return null;
    const v = REGELN.karten(c, r) - REGELN.summe(R, 'a') + (R.a[p] || 0);
    return v >= 0 ? v : null;
  },
  // Punktestand nach jeder fertigen Runde
  verlauf(c, fertig) {
    const t = c.namen.map(() => 0);
    return fertig.map(R => t.map((_, p) => t[p] += REGELN.punkte(R, p)));
  },
  plaetze: t => t.map(x => 1 + t.filter(y => y > x).length)
};
if (typeof module !== 'undefined') module.exports = REGELN;
