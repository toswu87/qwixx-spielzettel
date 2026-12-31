{
const $ = id => document.getElementById(id), KEY = 'wizard-block-1', W = REGELN;
// S.neu: Eingaben auf der Startseite. S.spiel: { c, fertig: [Runde], R: laufende Runde, los, bilanz, ende }
let S = { neu: { namen: ['', '', '', ''], geber: 0, art: 'klassisch', ansage: 'offen', sonder: false, hellsehen: false }, spiel: null, ort: 'start', tab: 'runde' };
let sel = null, edit = null, warn = false, frisch = false, buch = false;   // edit: { r, R } beim Korrigieren einer alten Runde
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const vz = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
const mal = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a.at(-1);
const FARBE = { Blau: '#2f6fd6', Rot: '#d7263d', Grün: '#23935a', Gelb: '#ffcd1c' };
const MAGIER = k => `<svg class="${k}" viewBox="0 0 280 280" aria-hidden="true"><g><path d="M262 14 247 60 118 226l-15-12L232 48Z" fill="#dfe9e3"/><path d="M262 14 247 60 118 226l-7-6Z" fill="#9db3a5"/><path d="m92 186 52 41-8 11-52-41Z" fill="#ffd21f"/><path d="m101 214 15 12-24 30-15-12Z" fill="#7a4a1c"/><circle cx="82" cy="253" r="10" fill="#c99400"/></g><g><path d="M52 62 218 262l-11 9L41 71Z" fill="#8a5a26"/><path d="M52 62 218 262l-5 4L46 67Z" fill="#5e3a14"/><path d="M20 18 33 58l20 16 12-4 4-14L54 38 26 26Z" fill="#c99400"/><path d="m44 22 20 14-3 22-19 8-14-16 3-20Z" fill="#fff6c4"/><path d="m44 22 20 14-3 22-19 8 6-22Z" fill="#ffd21f"/><path d="m80 8-9 18 9 1-6 15 18-21-10-1 6-12ZM6 74l15 4-3 8 14 2-24 13 5-10-10-2Z" fill="#ffd21f"/></g><path d="M82 280c2-52 20-88 58-92 38 4 58 40 60 92Z" fill="#124a2d"/><path d="M140 188c38 4 58 40 60 92h-44Z" fill="#082a18"/><path d="M66 218q16-32 50-30l-6 40-20-4-10 14Zm148 0q-16-32-50-30l6 40 20-4 10 14Z" fill="#c99400"/><path d="M66 218q16-32 50-30l-2 13q-26-2-40 20Z" fill="#ffd21f"/><path d="M102 128h76l-6 58-32 26-32-26Z" fill="#04170c"/><path d="m112 146 24 11-4 9-17-5Zm56 0-24 11 4 9 17-5Z" fill="#ffd21f"/><path d="m106 164 18 10 16-6 16 6 18-10 4 30-14 22-4-8-8 26-6-10-6 30-8-30-6 10-8-26-4 8-12-22Z" fill="#eef4f0"/><path d="m140 168 16 6 18-10 4 30-14 22-4-8-8 26-6-10-6 30Z" fill="#a9bfb1"/><path d="M160 16c-34 18-52 60-60 106l40 14 40-14c-4-30-8-46-18-64l28 8q-4-36-30-50Z" fill="#2a9a5c"/><path d="M160 16q-6 24 2 42c10 18 14 34 18 64l-40 14q14-44 4-84Zm2 42 28 8q-4-36-30-50 8 20 2 42Z" fill="#17683c"/><path d="m99 112 41 12 41-12 3 20-44 14-44-14Z" fill="#ffd21f"/><path d="m140 124 41-12 3 20-44 14Z" fill="#c99400"/><path d="m140 118 12 14-12 18-12-18Z" fill="#c01722"/><path d="m140 118 12 14-12 18Z" fill="#7f0d17"/><path d="M54 134q24-10 42-8l44 20 44-20q18-2 42 8l-40 14-46 12-46-12Z" fill="#2a9a5c"/><path d="m140 146 44-20q18-2 42 8l-40 14-46 12Z" fill="#17683c"/></svg>`;
const PFEIL = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg>';
const KREUZ = PFEIL.replace(/<path.*\/>/, '<path d="M5 5l10 10M15 5 5 15"/>'), HAUS = PFEIL.replace(/<path.*\/>/, '<path d="M3 9l7-6 7 6v8H3Z"/>');

/* ---------- Startseite ---------- */
function start() {
  const n = S.neu, k = W.bereinigt(n), g = S.spiel;
  const knopf = (f, o, w, aus) => `<button id="${f}-${w}" data-f="${f}" data-w="${w}" aria-pressed="${k[f] === w}"${aus ? ' disabled' : ''}>${o.name}</button>`;
  const schalter = (f, b, t, aus) => `<button class="schalter" id="${f}" role="switch" data-um="${f}" aria-checked="${!!k[f]}"${aus ? ' disabled' : ''}><span><b>${b}</b><small>${t}</small></span><i></i></button>`;
  $('start').innerHTML = `<div class="kopf">${MAGIER('')}<h1>Block der<br>Wahrheit</h1><p>Punkteblock für Wizard mit echten Karten</p></div>
  ${g ? `<div id="laeuft"><span><b>${esc(liste(g.c.namen))}</b><br>${g.ende ? 'Spiel beendet' : `Runde ${Math.min(g.fertig.length + 1, W.runden(g.c))} von ${W.runden(g.c)}`}</span><button class="gelb" id="weiter">${g.ende ? 'Ergebnis ansehen' : 'Weiterspielen'}</button></div>` : ''}
  <section class="blatt"><h2>Wer spielt mit?</h2>
  ${n.namen.map((x, i) => `<div class="p"><input id="n${i}" data-n="${i}" value="${esc(x)}" placeholder="Person ${i + 1}" maxlength="16" autocomplete="off" aria-label="Name von Person ${i + 1}"><button class="g" id="g${i}" data-g="${i}" aria-pressed="${n.geber === i}" aria-label="Person ${i + 1} gibt zuerst">${n.geber === i ? 'gibt zuerst' : 'gibt'}</button>${i ? `<button id="h${i}" data-hoch="${i}" aria-label="Person ${i + 1} nach oben">${PFEIL}</button>` : '<button disabled style="visibility:hidden"></button>'}${n.namen.length > 3 ? `<button id="x${i}" data-weg="${i}" aria-label="Person ${i + 1} entfernen">${KREUZ}</button>` : ''}</div>`).join('')}
  ${n.namen.length < 6 ? '<button class="plus" id="dazu">Person hinzufügen</button>' : ''}
  <p class="erkl">Reihenfolge wie am Tisch, im Uhrzeigersinn. Ihr spielt ${W.runden(k)} Runden.</p>
  <h2>Spielart</h2><div class="wahl">${Object.entries(W.arten).map(([w, o]) => knopf('art', o, w, w === 'einfarbig' && n.namen.length > 4)).join('')}</div><p class="erkl">${W.arten[k.art].text}</p>
  <h2>Ansagen</h2><div class="wahl">${Object.entries(W.ansagen).map(([w, o]) => knopf('ansage', o, w)).join('')}</div><p class="erkl">${W.ansagen[k.ansage].text}</p>
  <h2>Extras</h2>${schalter('sonder', 'Sonderkarten', 'Bombe und Wolke lassen sich eintragen, die übrigen Karten ändern nichts am Block.', k.art !== 'klassisch')}${schalter('hellsehen', 'Hellsehen', 'In Runde 1 hält sich jeder die Karte vor die Stirn. Nicht mit Sonderkarten.', k.art !== 'klassisch' || k.sonder)}
  <button class="gelb" id="los">Spiel starten</button></section>
  <button class="leise" id="buchauf">Spielanleitung lesen</button>
  <p class="fuss">Inoffizielles Fanprojekt. Wizard ist ein Spiel von Ken Fisher, erschienen bei Amigo.</p>`;
}
function neuesSpiel(c) {
  S.spiel = { c, fertig: [], R: W.leer(c), los: false, bilanz: false, ende: false };
  S.ort = 'spiel'; S.tab = 'runde'; edit = null; warn = false; ersteWahl(); zeig(); scrollTo(0, 0);
}
function starten() {
  const c = W.bereinigt({ ...S.neu, namen: S.neu.namen.map((x, i) => x.trim() || `Person ${i + 1}`) });
  if (S.spiel && !S.spiel.ende) return frage('Neues Spiel starten?', 'Das laufende Spiel wird dabei gelöscht.', 'Neu starten', () => neuesSpiel(c));
  neuesSpiel(c);
}

/* ---------- Runde ---------- */
const lage = () => { const g = S.spiel; return edit ? { c: g.c, r: edit.r, R: edit.R } : { c: g.c, r: g.fertig.length, R: g.R }; };
const beides = () => edit || S.spiel.c.ansage === 'geheim';
// Reihenfolge, in der die Felder ausgefüllt werden
function felder() {
  const { c, r } = lage(), p = W.reihe(c, r);
  if (beides()) return p.flatMap(i => [[i, 'a'], [i, 's']]);
  return p.map(i => [i, S.spiel.los ? 's' : 'a']);
}
const ersteWahl = () => { const { c, R } = lage(); sel = c.ansage === 'geheim' && !S.spiel.los && !edit ? null : felder().find(([p, f]) => R[f][p] === null) || null; };
function setze(v) {
  const { R } = lage(), [p, f] = sel; R[f][p] = v; warn = false;
  if (R.wolke && W.ansage(R, R.wolke.p) < 0) R.wolke = null;
  const l = felder(), i = l.findIndex(x => x[0] === p && x[1] === f);
  sel = edit ? null : [...l.slice(i + 1), ...l.slice(0, i)].find(([q, g]) => R[g][q] === null) || null;
  zeig();
}
function standText() {
  const { c, r, R } = lage(), k = W.karten(c, r), g = S.spiel;
  if (sel && sel[1] === 'a') return `Was sagt ${c.namen[sel[0]]} an?`;
  if (sel) return `Wie viele Stiche hat ${c.namen[sel[0]]}?`;
  if (c.ansage === 'geheim' && !g.los && !edit) return 'Schreibt eure Ansagen geheim auf einen Zettel und spielt die Runde.';
  if (!g.los && !edit) { const d = W.summe(R, 'a') - k; return d ? `Zusammen ${mal(W.summe(R, 'a'), 'Stich', 'Stiche')} angesagt, ${Math.abs(d)} zu ${d > 0 ? 'viel' : 'wenig'}. Viel Glück!` : `Alle ${k === 1 ? 'Stiche sind' : k + ' Stiche sind'} angesagt, es kann für alle aufgehen.`; }
  const soll = W.zuVergeben(c, r, R), ist = W.summe(R, 's');
  if (ist !== soll) return `Eingetragen ${ist === 1 ? 'ist 1 Stich' : `sind ${ist} Stiche`}, es ${soll === 1 ? 'gab aber nur 1' : `müssten ${soll} sein`}. Tippt auf ein Feld, um es zu ändern.`;
  return 'Die Stiche gehen auf.';
}
function rundeHtml() {
  const g = S.spiel; if (!edit && (g.bilanz || g.ende)) return bilanzHtml();
  const { c, r, R } = lage(), k = W.karten(c, r), t = W.trumpf(c, r), geb = W.geber(c, r), stand = W.verlauf(c, g.fertig).at(-1) || c.namen.map(() => 0);
  const geheimVor = c.ansage === 'geheim' && !g.los && !edit;
  const zeile = p => { const a = W.ansage(R, p), w = R.wolke && R.wolke.p === p, an = f => sel && sel[0] === p && sel[1] === f;
    const zelle = (f, offen, inhalt) => `<button class="kz${an(f) ? ' an' : ''}" id="${f}${p}" data-p="${p}" data-feld="${f}" aria-label="${f === 'a' ? 'Ansage' : 'Stiche'} von ${esc(c.namen[p])}${R[f][p] === null ? '' : ': ' + (f === 'a' ? a : R.s[p])}"${offen ? '' : ' disabled'}>${inhalt}</button>`;
    return `<div class="z"><span class="n"><b>${esc(c.namen[p])}</b><small>${p === geb ? 'gibt, ' : ''}${vz(stand[p]).replace('+', '')} Punkte</small></span>${zelle('a', !geheimVor, a === null ? '' : w ? `<span><s>${R.a[p]}</s> ${a}</span>` : a)}${zelle('s', edit || g.los, R.s[p] ?? '')}</div>`; };
  const reihe = edit ? c.namen.map((_, i) => i) : W.reihe(c, r), fertigA = W.voll(R, 'a'), fertig = fertigA && W.voll(R, 's');
  const tip = r === 0 && c.hellsehen && !g.los && !edit ? 'Hellsehen: Karte ungesehen vor die Stirn halten. ' : c.ansage === 'verdeckt' && !g.los && !edit && R.a.every(x => x === null) ? 'Erst legen sich alle geheim fest. ' : '';
  const vb = sel && sel[1] === 'a' ? W.verboten(c, r, R, sel[0]) : null;
  const max = sel && sel[1] === 's' ? W.zuVergeben(c, r, R) : k;
  let knopf = '';
  if (!sel) {
    if (edit) knopf = `<button class="leise" id="abbr">Abbrechen</button><button class="gelb" id="ok">${warn ? 'Trotzdem speichern' : 'Speichern'}</button>`;
    else if (geheimVor) knopf = '<button class="gelb" id="gespielt">Runde ist gespielt</button>';
    else if (!g.los && fertigA) knopf = '<button class="gelb" id="gespielt">Stiche eintragen</button>';
    else if (fertig) knopf = `<button class="gelb" id="ok">${warn ? 'Trotzdem abrechnen' : 'Runde abrechnen'}</button>`;
  } else if (edit) knopf = '<button class="leise" id="abbr">Abbrechen</button>';
  else if (g.los && !beides() && R.s.every(x => x === null)) knopf = '<button class="leise" id="zurueck">Zurück zu den Ansagen</button>';
  const sonder = c.sonder && (g.los || edit) ? `<div class="sonder"><button id="bombe" class="${R.bombe ? 'ja' : ''}" aria-pressed="${R.bombe}">${R.bombe ? 'Bombe: 1 Stich zählt nicht' : 'Bombe gespielt'}</button><button id="wolke" class="${R.wolke ? 'ja' : ''}"${fertigA ? '' : ' disabled'}>${R.wolke ? `Wolke: ${esc(c.namen[R.wolke.p])} ${vz(R.wolke.d)}` : 'Wolke gewonnen'}</button></div>` : '';
  return `<div class="titel"><h1>${edit ? 'Korrektur ' : ''}Runde ${r + 1}</h1><p><b>${mal(k, 'Karte', 'Karten')}</b>${t ? `, <b>${FARBE[t] ? `<i class="trumpf" style="background:${FARBE[t]}"></i>Trumpf ${t}` : 'kein Trumpf'}</b>` : ''}<br>${esc(c.namen[geb])} gibt</p></div>
  <div class="spalten"><span>Ansage</span><span>Stiche</span></div><div class="zeilen blatt">${reihe.map(zeile).join('')}</div>
  <div class="unten">${sonder}<p class="stand" role="status">${esc(tip + standText())}</p>${sel ? `<div class="tasten" style="--k:${max < 8 ? Math.max(max + 1, 4) : Math.min(7, Math.ceil((max + 1) / 2))}">${Array.from({ length: max + 1 }, (_, v) => `<button id="t${v}" data-v="${v}"${v === vb ? ' disabled aria-label="' + v + ' ist wegen Plus/minus Eins gesperrt"' : ''}>${v}</button>`).join('')}</div>` : ''}${knopf ? `<div class="knoepfe">${knopf}</div>` : ''}</div>`;
}
function bilanzHtml() {
  const g = S.spiel, c = g.c, v = W.verlauf(c, g.fertig), t = v.at(-1) || c.namen.map(() => 0), pl = W.plaetze(t), R = g.fertig.at(-1), r = g.fertig.length;
  const o = c.namen.map((_, i) => i).sort((a, b) => t[b] - t[a] || a - b), sieger = o.filter(p => pl[p] === 1);
  return `<div class="titel"><h1>${g.ende ? (sieger.length > 1 ? 'Geteilter Sieg' : esc(c.namen[sieger[0]]) + ' gewinnt') : `Nach Runde ${r}`}</h1><p>${g.ende ? mal(r, 'Runde', 'Runden') + ' gespielt' : `noch ${W.runden(c) - r}`}</p></div>
  <div class="zeilen blatt${frisch ? ' frisch' : ''}">${o.map((p, i) => { const d = R ? W.punkte(R, p) : 0; return `<div class="z${g.ende && pl[p] === 1 ? ' sieg' : ''}" style="--i:${g.ende ? o.length - i : i}"><span class="platz gross">${pl[p]}</span><span class="n"><b>${esc(c.namen[p])}</b><small>${R ? `${W.ansage(R, p)} angesagt, ${R.s[p]} gemacht` : ''}</small></span>${g.ende ? '' : `<span class="pkt neu ${d < 0 ? 'minus' : 'gut'}">${vz(d)}</span>`}<span class="pkt">${vz(t[p]).replace('+', '')}</span></div>`; }).join('')}</div>
  ${g.ende ? MAGIER('held') : ''}<div class="unten"><div class="knoepfe">${g.ende ? '<button class="leise" id="heim2">Zur Startseite</button><button class="gelb" id="revanche">Revanche</button>' : `<button class="gelb" id="naechste">${r === W.runden(c) ? 'Zum Endergebnis' : 'Weiter zu Runde ' + (r + 1)}</button>`}</div></div>`;
}
function tafelHtml() {
  const g = S.spiel, c = g.c, v = W.verlauf(c, g.fertig), n = W.runden(c);
  return `<div class="rolle" tabindex="0" aria-label="Alle Runden"><table><thead><tr><th><span hidden>Runde</span></th>${c.namen.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: n }, (_, r) => {
    const R = g.fertig[r], gb = W.geber(c, r);
    return `<tr class="${R ? '' : 'offen'}"><td>${R ? `<button id="e${r}" data-edit="${r}" aria-label="Runde ${r + 1} korrigieren">${r + 1}</button>` : r + 1}</td>${c.namen.map((_, p) => `<td class="${p === gb ? 'geb' : ''}">${R ? `<b>${vz(v[r][p]).replace('+', '')}</b><small class="${W.punkte(R, p) < 0 ? 'minus' : ''}">${R.s[p]}/${W.ansage(R, p)}</small>` : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
  <p class="hinweis">Groß steht der Punktestand, darunter Stiche/Ansage. Getönt ist, wer gibt. ${g.fertig.length ? 'Tippt auf eine Rundennummer, um sie zu korrigieren.' : ''}</p>`;
}
function abrechnen() {
  const { c, r, R } = lage(), g = S.spiel;
  if (W.summe(R, 's') !== W.zuVergeben(c, r, R) && !warn) { warn = true; return zeig(); }
  warn = false;
  if (edit) { g.fertig[edit.r] = edit.R; edit = null; S.tab = 'tafel'; ersteWahl(); }
  else { g.fertig.push(R); g.R = W.leer(c); g.los = false; g.bilanz = true; sel = null; frisch = true; }
  zeig(); frisch = false;
}

/* ---------- Fenster ---------- */
let ja = null;
const offen = h => { $('dlg').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); };
const frage = (t, x, b, f) => { ja = f; offen(`<h2 id="dlgt">${t}</h2><p>${x}</p><div class="knoepfe"><button class="leise" data-zu>Abbrechen</button><button class="gelb" id="ja">${b}</button></div>`); };
function hilfe() {
  const g = S.spiel;
  offen(`<h2 id="dlgt">So zählt der Block</h2><p><b>Ansage getroffen:</b> 20 Punkte und 10 für jeden Stich.<br><b>Daneben:</b> 10 Minuspunkte für jeden Stich zu viel oder zu wenig.</p>
  <h3>${W.arten[g.c.art].name}</h3><p>${W.arten[g.c.art].text}</p><h3>${W.ansagen[g.c.ansage].name}</h3><p>${W.ansagen[g.c.ansage].text}</p>
  ${g.c.sonder ? '<h3>Bombe</h3><p>Den Stich mit der Bombe gewinnt niemand. Es ist also ein Stich weniger zu verteilen.</p><h3>Wolke</h3><p>Wer den Stich mit der Wolke gewinnt, ändert die eigene Ansage um 1 nach oben oder unten. Liegt die Bombe im selben Stich, ändert sich nichts.</p>' : ''}
  <div class="knoepfe"><button class="leise" id="buchauf2">Ganze Anleitung</button>${g.ende ? '' : '<button class="leise" id="beenden">Spiel vorzeitig beenden</button>'}<button class="gelb" data-zu>Schließen</button></div>`);
}
function wolke() {
  const { c, R } = lage();
  offen(`<h2 id="dlgt">Wer hat die Wolke gewonnen?</h2>${c.namen.map((x, p) => `<b>${esc(x)}</b><div class="wahl">${[-1, 1].map(d => `<button data-w="${p}" data-d="${d}" aria-pressed="${!!R.wolke && R.wolke.p === p && R.wolke.d === d}"${R.a[p] + d < 0 ? ' disabled' : ''}>Ansage ${R.a[p]} wird ${R.a[p] + d}</button>`).join('')}</div>`).join('')}<div class="knoepfe">${R.wolke ? '<button class="leise" id="ohne">Wolke entfernen</button>' : ''}<button class="leise" data-zu>Abbrechen</button></div>`);
}

const anleitung = () => { $('buch').innerHTML = `<header><button id="buchzu">${PFEIL}Zurück</button></header><h1>Spielanleitung</h1>${ANLEITUNG.map(([k, t, h], i) => `<details id="b-${k}"${i ? '' : ' open'}><summary>${t}</summary><div>${h}</div></details>`).join('')}`; };

/* ---------- Anzeige und Eingaben ---------- */
function zeig() {
  const f = document.activeElement?.id, im = S.ort === 'spiel' && S.spiel, y = document.querySelector('.rolle')?.scrollTop || 0;
  $('buch').hidden = !buch; if (buch) { $('start').hidden = $('spiel').hidden = true; if (!$('buchzu')) anleitung(); return; }
  $('start').hidden = !!im; $('spiel').hidden = !im;
  if (!im) start();
  else {
    $('spiel').dataset.t = S.tab;
    $('spiel').innerHTML = `<header><button id="heim" aria-label="Zur Startseite">${HAUS}</button><div class="reiter"><button id="tr" data-tab="runde" aria-pressed="${S.tab === 'runde'}">Runde</button><button id="tt" data-tab="tafel" aria-pressed="${S.tab === 'tafel'}">Tabelle</button></div><button id="hilfe">Hilfe</button></header><section id="runde">${rundeHtml()}</section><section id="tafel">${tafelHtml()}</section>`;
    document.querySelector('.rolle').scrollTop = y;
  }
  if (f && $(f) && !$(f).disabled) $(f).focus({ preventScroll: true });
  save();
}
addEventListener('input', e => { const i = e.target.dataset.n; if (i !== undefined) { S.neu.namen[i] = e.target.value; save(); } });
addEventListener('keydown', e => { const i = e.target.dataset?.n; if (i !== undefined && e.key === 'Enter') ($('n' + (+i + 1)) || $('los')).focus(); });
const tausche = (a, b) => { const n = S.neu; [n.namen[a], n.namen[b]] = [n.namen[b], n.namen[a]]; n.geber = n.geber === a ? b : n.geber === b ? a : n.geber; };
const KLICK = {
  los: starten, weiter() { S.ort = 'spiel'; if (!S.spiel.bilanz && !S.spiel.ende) ersteWahl(); zeig(); },
  dazu() { S.neu.namen.push(''); zeig(); $('n' + (S.neu.namen.length - 1)).focus(); },
  heim() { edit = null; S.ort = 'start'; zeig(); scrollTo(0, 0); }, heim2() { KLICK.heim(); }, hilfe,
  gespielt() { S.spiel.los = true; ersteWahl(); zeig(); }, zurueck() { S.spiel.los = false; sel = null; zeig(); },
  ok: abrechnen, abbr() { edit = null; warn = false; S.tab = 'tafel'; ersteWahl(); zeig(); },
  naechste() { const g = S.spiel; g.bilanz = false; if (g.fertig.length === W.runden(g.c)) { g.ende = true; sel = null; frisch = true; } else ersteWahl(); zeig(); frisch = false; },
  revanche() { neuesSpiel(S.spiel.c); },
  bombe() { const { c, r, R } = lage(); R.bombe = !R.bombe; warn = false; if (R.bombe) R.s = R.s.map(x => x !== null && x > W.zuVergeben(c, r, R) ? null : x); if (!sel) ersteWahl(); zeig(); }, wolke,
  ohne() { lage().R.wolke = null; $('dlg').close(); zeig(); },
  beenden() { frage('Spiel jetzt beenden?', S.spiel.fertig.length ? 'Es zählt der Stand nach der letzten abgerechneten Runde.' : 'Es ist noch keine Runde abgerechnet, das Spiel wird gelöscht.', 'Beenden', () => { const g = S.spiel; edit = null; sel = null; S.tab = 'runde'; if (g.fertig.length) { g.ende = true; g.bilanz = false; frisch = true; } else { S.spiel = null; S.ort = 'start'; } zeig(); frisch = false; }); },
  buchauf() { $('dlg').close(); buch = true; zeig(); scrollTo(0, 0); }, buchauf2() { KLICK.buchauf(); }, buchzu() { buch = false; zeig(); scrollTo(0, 0); },
  ja() { $('dlg').close(); ja?.(); }
};
addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset, n = S.neu;
  if (KLICK[b.id]) return KLICK[b.id]();
  if ('zu' in d) return $('dlg').close();
  if (d.d) { lage().R.wolke = { p: +d.w, d: +d.d }; $('dlg').close(); return zeig(); }
  if (d.f) n[d.f] = d.w;
  else if (d.um) n[d.um] = !W.bereinigt(n)[d.um];
  else if (d.g) n.geber = +d.g;
  else if (d.hoch) tausche(+d.hoch, d.hoch - 1);
  else if (d.weg) { n.namen.splice(+d.weg, 1); if (n.geber > +d.weg || n.geber === n.namen.length) n.geber = Math.max(0, n.geber - 1); }
  else if (d.tab) { S.tab = d.tab; }
  else if (d.edit) { edit = { r: +d.edit, R: structuredClone(S.spiel.fertig[d.edit]) }; sel = null; warn = false; S.tab = 'runde'; }
  else if (d.feld) { sel = [+d.p, d.feld]; if (d.feld === 'a' && !beides()) S.spiel.los = S.spiel.los && lage().R.s.some(x => x !== null); }
  else if (d.v) return setze(+d.v);
  else return;
  zeig();
});
const boot = d => {
  try { S = { ...S, ...(d?.S || JSON.parse(localStorage.getItem(KEY) || '{}')) }; } catch {}
  if (S.spiel && !S.spiel.bilanz && !S.spiel.ende) ersteWahl();
  zeig();
};
boot();
}
