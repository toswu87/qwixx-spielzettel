// Spielregeln, ohne Oberfläche. Ein Spiel ist eine Liste von Zügen (log), der Stand wird daraus berechnet.
// Züge: {t:'x',r,i} Kreuz · {t:'s',r,i} zweites Kreuz (Double) · {t:'b',r,i} Bonusreihe (Big Points)
//       {t:'e',i} Tauschfeld (X-Change) · {t:'w',r} gewählte Reihe (Bonus: Symbole)
//       {t:'c',r} Reihe von anderen geschlossen · {t:'m'} Fehlwurf
const reihe = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + (b > a ? i : -i));
const vier = max => [reihe(2, max), reihe(2, max), reihe(max, 2), reihe(max, 2)];
const FARBEN = ['r', 'y', 'g', 'b'], NAMEN = ['Rot', 'Gelb', 'Grün', 'Blau'];

const auf = [reihe(2, 12), reihe(2, 12), reihe(12, 2), reihe(12, 2)];
const klassik = { nums: auf, need: 5, ends: 1, cap: 12 };
// Position einer Zahl in ihrer Reihe, für die Angaben von den Originalblöcken
const pos = (r, ...n) => n.map(z => auf[r].indexOf(z));
const felder = (r, y, g, b) => [pos(0, ...r), pos(1, ...y), pos(2, ...g), pos(3, ...b)];
// Kette: Felder liegen direkt untereinander, [obere Reihe, Spalte]
const kette = (...p) => p.map(([r, z]) => [r, auf[r].indexOf(z)]);
const T = 'Umrandete Stufen zählen am Ende ein zweites Mal.', K = 'Ein Kreuz im gestrichelten Kreis setzt das verbundene Feld automatisch mit.';
const treppe = (blatt, ring) => ({ ...klassik, gruppe: 'treppe', blatt, name: 'Connected: Treppe', kurz: 'Treppe ' + blatt, text: 'Kreuze auf den elf Stufen werden zusätzlich gewertet. Jeder nimmt ein anderes Blatt.', hint: T, ring, treppe: true });
const ketten = (blatt, paare) => ({ ...klassik, gruppe: 'kette', blatt, name: 'Connected: Kette', kurz: 'Kette ' + blatt, text: 'Verbundene Felder: Ein Kreuz setzt das zweite mit. Jeder nimmt ein anderes Blatt.', hint: K, kette: paare });

const VARIANTEN = {
  classic: { ...klassik, name: 'Klassisch', text: 'Vier Farbreihen, 2 bis 12 und 12 bis 2. Auch für Express, XL, Deluxe und Characters.', hint: 'Der Reihe nach ankreuzen. Letztes Feld ab fünf Kreuzen.' },
  gemixxta: { ...klassik, name: 'Gemixxt: Farben', text: 'Zahlen der Reihe nach, aber jede Reihe wechselt mehrmals die Farbe.', hint: 'Das letzte Feld bestimmt, welcher Farbwürfel rausfliegt.', cols: ['yyybbbgggrr', 'rrggggbbyyy', 'bbbyyyrrrgg', 'ggrrrryybbb'] },
  gemixxtb: { ...klassik, name: 'Gemixxt: Zahlen', text: 'Farben wie gewohnt, die Zahlen stehen durcheinander.', hint: 'Zum Abschließen: Rot 11, Gelb 10, Grün 3, Blau 4.', nums: [[10, 6, 2, 8, 3, 4, 12, 5, 9, 7, 11], [9, 12, 4, 6, 7, 2, 5, 8, 11, 3, 10], [8, 2, 10, 12, 6, 9, 7, 4, 5, 11, 3], [5, 7, 11, 9, 12, 3, 8, 10, 2, 6, 4]] },
  bigpoints: { ...klassik, name: 'Big Points', text: 'Zwei Bonusreihen zwischen den Farben. Ein Bonuskreuz zählt für beide Nachbarn.', hint: 'Runde Felder gehen erst nach einem Nachbarkreuz und zählen für beide Reihen.', cap: 15, bonus: [[0, 1], [2, 3]] },
  double: { ...klassik, name: 'Double: Zweites Kästchen', kurz: 'Double A', text: 'Angekreuzte Zahlen lassen sich ein zweites Mal ankreuzen.', hint: 'Angekreuztes Feld nochmal antippen: zweites Kreuz. Letztes Feld ab sieben Kreuzen.', need: 7, cap: 16, sub: true },
  doubleb: { ...klassik, name: 'Double: Doppelzahlen', kurz: 'Double B', text: 'Vier Felder je Reihe geben gleich zwei Kreuze.', hint: 'Doppelt gedruckte Zahlen geben zwei Kreuze. Letztes Feld ab sieben Kreuzen.', need: 7, cap: 16, dbl: felder([3, 5, 9, 11], [3, 5, 9, 11], [10, 8, 6, 4], [10, 8, 6, 4]) },
  treppe_a: treppe('A', felder([7], [2, 6, 8, 12], [11, 9, 5, 3], [10, 4])),
  treppe_d: treppe('D', felder([3, 9], [2, 4, 8, 10], [9, 7, 3], [8, 2])),
  treppe_x: treppe('X', felder([6, 12], [5, 7, 11], [12, 10, 6, 4], [11, 5])),
  kette_a: ketten('A', kette([0, 6], [0, 11], [1, 3], [1, 8], [2, 9], [2, 4])),
  kette_d: ketten('D', kette([0, 5], [0, 10], [1, 3], [1, 8], [2, 8], [2, 3])),
  kette_x: ketten('X', kette([0, 6], [0, 9], [1, 3], [1, 11], [2, 9], [2, 6])),
  bonusa: { ...klassik, name: 'Bonus: Leiste', text: 'Zwölf Bonusfelder lösen Gratiskreuze aus, auch als Kettenreaktion.', hint: 'Umrandetes Feld angekreuzt: Die Leiste gibt sofort ein Kreuz in der nächsten Farbe.', ring: felder([3, 6, 9], [5, 8, 11], [11, 7, 4], [10, 8, 5]), leiste: 'rygbgrbyrybg' },
  bonusb: { ...klassik, name: 'Bonus: Symbole', text: 'Fünf Symbolpaare schalten fünf verschiedene Boni frei.', hint: 'Beide Felder eines Symbols angekreuzt: Der Bonus gilt sofort oder bei der Wertung.', sym: { '1-9': 0, '2-3': 0, '1-5': 1, '3-5': 1, '0-6': 2, '3-2': 2, '0-4': 3, '3-8': 3, '1-1': 4, '2-7': 4 } },
  xchange: { ...klassik, name: 'X-Change', text: 'Neun Tauschfelder ändern die weiße Summe in eine andere Zahl.', hint: 'Tauschfeld antippen, dann die getauschte Zahl ankreuzen. Leiste nur der Reihe nach.', tausch: [[8, 5], [9, 7], [11, 3], [7, 4], [10, 3], [8, 6], [10, 5], [11, 9], [6, 4]] },
  longo: { name: 'Longo', text: 'Achtseitige Würfel, Reihen bis 16 und zwei persönliche Glückszahlen.', hint: 'Eines der letzten beiden Felder schließt die Reihe, ab sechs Kreuzen.', nums: vier(16), need: 6, ends: 2, cap: 16, lucky: true },
};

const punkte = n => n * (n + 1) / 2;
const letzte = a => a.length ? Math.max(...a) : -1;

function stand(v, log) {
  const s = { x: [[], [], [], []], sub: [[], [], [], []], bonus: [[], []], shut: [0, 0, 0, 0], lock: [0, 0, 0, 0], miss: 0, leiste: [], frei: [], tausch: [], wahl: null, folge: [] }; // folge: was nacheinander passiert ist, für die Animationen
  const eigene = r => s.x[r].length + s.sub[r].length + (v.dbl ? s.x[r].filter(i => v.dbl[r].includes(i)).length : 0);
  const gesamt = r => {
    const b = v.bonus ? v.bonus.findIndex(p => p.includes(r)) : -1;
    return Math.min(v.cap, eigene(r) + s.lock[r] + (b < 0 ? 0 : s.bonus[b].length));
  };
  const offen = []; // Boni, die noch abzuhandeln sind
  const kreuz = (r, i) => {
    if (s.x[r].includes(i)) return;
    s.x[r].push(i); s.folge.push(`x:${r}-${i}`);
    if (i >= v.nums[r].length - v.ends) { s.lock[r] = s.shut[r] = 1; s.folge.push('c:' + r); }
    if (v.kette) for (const [o, c] of v.kette) if (c === i && (r === o || r === o + 1)) kreuz(r === o ? o + 1 : o, i);
    if (v.leiste && v.ring[r].includes(i)) offen.push({ art: 'leiste' });
    const k = v.sym?.[r + '-' + i];
    if (k !== undefined && Object.keys(v.sym).every(f => v.sym[f] !== k || s.x[+f[0]].includes(+f.slice(2)))) { s.frei.push(k); s.folge.push('f:' + k); if (k < 2) offen.push({ art: k }); }
  };
  // Gratiskreuz auf dem nächstmöglichen Feld; verfällt, wenn es keines gibt
  const naechstes = r => {
    const i = letzte(s.x[r]) + 1, n = v.nums[r].length;
    if (!s.shut[r] && i < n && (i < n - v.ends || eigene(r) >= v.need)) kreuz(r, i);
  };
  const boni = wahl => {
    while (offen.length) {
      const o = offen[0];
      if (o.art === 'leiste') {
        let k = s.leiste.length ? letzte(s.leiste) + 1 : 0;
        while (k < 12 && s.shut[FARBEN.indexOf(v.leiste[k])]) k++;
        offen.shift();
        if (k < 12) { s.leiste.push(k); s.folge.push('l:' + k); naechstes(FARBEN.indexOf(v.leiste[k])); }
      } else if (o.art === 1) { offen.shift(); for (let r = 0; r < 4; r++) naechstes(r); }
      else {
        const z = [0, 1, 2, 3].map(gesamt), min = Math.min(...z), kand = [0, 1, 2, 3].filter(r => z[r] === min && !s.shut[r]);
        if (kand.length > 1 && !kand.includes(wahl)) { s.wahl = kand; return; }
        const r = kand.length > 1 ? wahl : kand[0];
        wahl = undefined; s.wahl = null; offen.shift();
        if (r !== undefined) { naechstes(r); naechstes(r); }
      }
    }
  };
  for (const e of log) {
    if (e.t === 'm') s.folge.push('m:' + s.miss++);
    else if (e.t === 'c') { s.shut[e.r] = 1; s.folge.push('c:' + e.r); }
    else if (e.t === 's') { s.sub[e.r].push(e.i); s.folge.push(`s:${e.r}-${e.i}`); }
    else if (e.t === 'b') { s.bonus[e.r].push(e.i); s.folge.push(`b:${e.r}-${e.i}`); }
    else if (e.t === 'e') { s.tausch.push(e.i); s.folge.push('e:' + e.i); }
    else if (e.t === 'w') boni(e.r);
    else { kreuz(e.r, e.i); boni(); }
  }
  s.eigene = [0, 1, 2, 3].map(eigene);
  s.zahl = [0, 1, 2, 3].map(gesamt);
  s.pkt = s.zahl.map(punkte);
  s.extra = [];
  if (v.treppe) { const n = v.ring.reduce((a, f, r) => a + f.filter(i => s.x[r].includes(i)).length, 0); s.extra.push([`Treppe, ${n} ${n === 1 ? 'Kreuz' : 'Kreuze'}`, punkte(n)]); }
  if (s.frei.includes(2)) s.extra.push(['Schwächste Reihe doppelt', Math.min(...s.pkt)]);
  if (s.frei.includes(3)) s.extra.push(['Achteck-Bonus', 13]);
  s.minus = s.frei.includes(4) ? 0 : 5 * s.miss;
  s.total = s.pkt.reduce((a, b) => a + b, 0) + s.extra.reduce((a, e) => a + e[1], 0) - s.minus;
  s.ende = !s.wahl && (s.miss >= 4 || s.shut.filter(Boolean).length >= 2);
  return s;
}

// Liefert den Zug zum Antippen eines Farbfelds oder {nein: Grund}.
function tippe(v, s, r, i) {
  if (s.ende) return { nein: 'Das Spiel ist zu Ende.' };
  if (s.shut[r]) return { nein: (v.cols ? 'Diese Reihe' : NAMEN[r]) + ' ist geschlossen.' };
  if (s.x[r].includes(i)) {
    if (!v.sub) return { nein: 'Schon angekreuzt. Zum Ändern „Rückgängig“ nutzen.' };
    if (s.sub[r].includes(i)) return { nein: 'Hier sind schon beide Kreuze gesetzt.' };
    if (i < letzte(s.sub[r])) return { nein: 'Weiter hinten steht schon ein zweites Kreuz.' };
    return { t: 's', r, i };
  }
  if (i < letzte(s.x[r])) return { nein: 'Übersprungene Felder bleiben frei.' };
  if (i >= v.nums[r].length - v.ends && s.eigene[r] < v.need) return { nein: `Dafür brauchst du erst ${v.need} Kreuze in ${v.cols ? 'dieser Reihe' : NAMEN[r]}.` };
  return { t: 'x', r, i };
}

function tippeBonus(v, s, b, i) {
  if (s.ende) return { nein: 'Das Spiel ist zu Ende.' };
  if (s.bonus[b].includes(i)) return { nein: 'Schon angekreuzt. Zum Ändern „Rückgängig“ nutzen.' };
  if (i < letzte(s.bonus[b])) return { nein: 'Übersprungene Felder bleiben frei.' };
  if (!v.bonus[b].some(r => s.x[r].includes(i))) return { nein: 'Erst muss ein Farbfeld direkt daneben angekreuzt sein.' };
  return { t: 'b', r: b, i };
}
function tippeTausch(v, s, i) {
  if (s.ende) return { nein: 'Das Spiel ist zu Ende.' };
  if (s.tausch.includes(i)) return { nein: 'Dieses Tauschfeld ist schon benutzt.' };
  if (i < letzte(s.tausch)) return { nein: 'Übersprungene Tauschfelder verfallen.' };
  return { t: 'e', i };
}
if (typeof module !== 'undefined') module.exports = { VARIANTEN, stand, tippe, tippeBonus, tippeTausch };
