{
const $ = id => document.getElementById(id), KEY = 'qwixx-zettel-1';
let S = { v: null, logs: {}, lucky: ['', ''] };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (!VARIANTEN[S.v]) S.v = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const log = () => S.logs[S.v] ||= [];
const X = '<svg class="x" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M7 7Q17 21 34 33"/><path pathLength="1" d="M33 6Q23 17 6 34"/></svg>';
const LOCK = '<svg width="20" height="22" aria-hidden="true"><path class="buegel" d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2" y="10" width="16" height="11" rx="2.5" fill="currentColor"/></svg>';
const THUMB = '<svg width="48" height="46" aria-hidden="true">' + ['#d7263d', '#f2b705', '#1c8c4e', '#1f5fbf'].map((c, i) => `<rect y="${i * 12}" width="48" height="10" fill="${c}"/>`).join('') + '</svg>';
const CF = { r: '#d7263d', y: '#f2b705', g: '#1c8c4e', b: '#1f5fbf' };
let timer;
const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('toast').hidden = true, 2600); };

const gruppe = (k, v) => {
  const alle = Object.entries(VARIANTEN).filter(([, w]) => w.gruppe === v.gruppe);
  return alle[0][0] !== k ? '' : `<div class="pick">${THUMB}<span><strong>${v.name}</strong><small>${v.text}</small><span class="chips">${alle.map(([q, w]) => `<button class="btn" data-v="${q}" aria-label="${v.name}, Blatt ${w.blatt}">Blatt ${w.blatt}${(S.logs[q] || []).length ? ', läuft' : ''}</button>`).join('')}</span></span></div>`;
};
const FORM = ['<circle cx="20" cy="20" r="17"/>', '<path d="M20 1 39 20 20 39 1 20Z"/>', '<path d="M4 4H36V36H4Z"/>', '<path d="M13 3H27L37 13V27L27 37H13L3 27V13Z"/>', '<path d="M20 1l4 6 7-3 1 7 7 2-3 7 3 7-7 2-1 7-7-3-4 6-4-6-7 3-1-7-7-2 3-7-3-7 7-2 1-7 7 3Z"/>'];
const form = k => `<svg class="form" viewBox="0 0 40 40" aria-hidden="true" fill="#fff" stroke="#16181d" stroke-width="2.5">${FORM[k]}</svg>`;
const BONI = ['2 Kreuze', 'Je 1', '×2', '+13', '−5 = 0'], BONUSTEXT = ['zwei Kreuze in der schwächsten Reihe', 'je ein Kreuz in jeder Reihe', 'schwächste Reihe zählt doppelt', '13 Punkte', 'Fehlwürfe ohne Minuspunkte'], SYMBOL = ['Kreis', 'Raute', 'Quadrat', 'Achteck', 'Stern'];
function strip(v, s) {
  let z = '';
  if (v.leiste) z = [...v.leiste].map((c, i) => { const x = s.leiste.includes(i), r = FARBEN.indexOf(c), weg = !x && (s.shut[r] || i < letzte(s.leiste)); return `<div class="z ${c}${weg ? ' gone' : ''}" data-k="l:${i}" role="img" aria-label="Leiste ${i + 1}, ${NAMEN[r]}${x ? ', benutzt' : weg ? ', verfallen' : ''}"><b></b>${x ? X : ''}</div>`; }).join('');
  if (v.sym) z = BONI.map((t, k) => { const x = s.frei.includes(k); return `<div class="z breit${x ? ' an' : ''}" data-k="f:${k}" role="img" aria-label="${SYMBOL[k]}: ${BONUSTEXT[k]}${x ? ', freigeschaltet' : ''}"><span class="fm">${form(k)}${x ? X : ''}</span><span>${t}</span></div>`; }).join('');
  if (v.tausch) z = v.tausch.map(([a, b], i) => { const x = s.tausch.includes(i), weg = !x && i < letzte(s.tausch); return `<button class="z t${weg ? ' gone' : ''}" data-k="e:${i}" data-e="${i}" aria-label="Tausche ${a} und ${b}${x ? ', benutzt' : weg ? ', verfallen' : ''}">${a}⇄${b}${x ? X : ''}</button>`; }).join('');
  return z && `<div class="line strip">${z}</div>`;
}
// Animationen: vergleicht den Ablauf vor und nach dem Zug und spielt nur ab, was neu ist
const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), TAKT = 230;
let alt = null, zaehlt = 0, danach = 0;
const spaeter = (f, ms) => { clearTimeout(danach); const n = log().length, k = S.v; danach = setTimeout(() => { if (S.v === k && log().length === n) f(); }, ruhig.matches ? 0 : ms); };
function bewege(s) {
  const war = alt; alt = { v: S.v, folge: s.folge, total: s.total, pkt: s.pkt, n: log().length };
  cancelAnimationFrame(zaehlt); $('total').textContent = s.total;
  if (ruhig.matches) return 0;
  const an = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
  if (!war || war.v !== S.v || (!alt.n && war.n > 1)) { an($('lines'), 'start'); return 0; }
  $('lines').classList.remove('start');
  const el = k => document.querySelector(`[data-k="${k}"]`);
  const neu = s.folge.slice(war.folge.length), weg = war.folge.slice(s.folge.length);
  neu.forEach((k, n) => {
    const e = el(k); if (!e) return;
    e.style.setProperty('--v', n * TAKT + 'ms'); e.classList.add('neu');
    if (k[0] === 'c') { const z = e.closest('.line'); z.style.setProperty('--v', n * TAKT + 'ms'); z.classList.add('dicht'); }
    if (k[0] === 'm') an($('misses'), 'ruettel');
  });
  weg.forEach(k => {
    const e = el(k); if (!e || !'xblem'.includes(k[0])) return;
    e.insertAdjacentHTML('beforeend', X); const x = e.lastElementChild; x.classList.add('weg'); setTimeout(() => x.remove(), 260);
  });
  s.pkt.forEach((p, r) => { if (p !== war.pkt[r]) document.querySelector(`[data-p="${r}"]`).classList.add('hopp'); });
  const dauer = Math.max(0, neu.length - 1) * TAKT, d = s.total - war.total;
  if (d) {
    if (neu.length) { const f = document.createElement('span'); f.className = 'plus' + (d < 0 ? ' minus' : ''); f.textContent = (d > 0 ? '+' : '−') + Math.abs(d); document.querySelectorAll('.plus').forEach(a => a.remove()); $('total').parentNode.append(f); setTimeout(() => f.remove(), 1100); }
    const t0 = performance.now(), lauf = t => { const q = Math.min(1, Math.max(0, (t - t0) / (350 + dauer))); $('total').textContent = Math.round(war.total + d * q); if (q < 1) zaehlt = requestAnimationFrame(lauf); };
    lauf(t0);
  }
  return neu.length ? dauer + 650 : 0;
}
function konfetti() {
  if (ruhig.matches) return;
  const box = document.createElement('div'); box.className = 'konfetti'; box.setAttribute('aria-hidden', 'true'); $('veil').prepend(box);
  const f = Object.values(CF).concat('#ffffff');
  for (let i = 0; i < 70; i++) {
    const t = document.createElement('i'), g = 7 + Math.random() * 9; box.append(t);
    t.style.cssText = `left:${Math.random() * 100}%;width:${g}px;height:${g}px;background:${f[i % 5]}`;
    t.animate([{ transform: 'translate(0,-10vh) rotate(0)' }, { transform: `translate(${Math.random() * 160 - 80}px,110vh) rotate(${Math.random() * 1400 - 700}deg)` }], { duration: 1800 + Math.random() * 1800, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 4400);
}
function draw() {
  $('toast').hidden = true; $('home').hidden = !!S.v; $('game').hidden = !S.v;
  if (!S.v) {
    alt = null;
    $('list').innerHTML = Object.entries(VARIANTEN).map(([k, v]) => v.gruppe ? gruppe(k, v) : `<button class="pick" data-v="${k}">${THUMB}<span><strong>${v.name}</strong><small>${v.text}</small></span>${(S.logs[k] || []).length ? '<em>Läuft</em>' : ''}</button>`).join('');
    return;
  }
  const v = VARIANTEN[S.v], s = stand(v, log());
  $('name').textContent = v.kurz || v.name; $('hint').textContent = s.ende ? 'Spielende. Tippe auf die Punkte für die Wertung.' : v.hint;
  const kt = {}; for (const [o, c] of v.kette || []) { kt[o + '-' + c] = ' kt oben'; kt[o + 1 + '-' + c] = ' kt'; }
  const farb = r => `<div class="line ${FARBEN[r]}${v.sub ? ' sub' : ''}${v.cols ? ' mix ' : ''}"${v.cols ? ` style="--e:${CF[v.cols[r][0]]}"` : ''}>` + v.nums[r].map((n, i) => {
    const x = s.x[r].includes(i), gone = !x && (s.shut[r] || i < letzte(s.x[r]));
    const c = v.cols ? v.cols[r][i] : '', dop = v.dbl?.[r].includes(i), sy = v.sym?.[r + '-' + i], ring = v.ring?.[r].includes(i);
    const mehr = (ring ? v.treppe ? ', Stufe' : ', Bonusfeld' : '') + (dop ? ', zählt doppelt' : '') + (sy !== undefined ? ', ' + SYMBOL[sy] : '') + (kt[r + '-' + i] ? ', Kettenfeld' : '');
    return `<button class="f ${c}${gone ? ' gone' : ''}${ring ? ' ring' : ''}${dop ? ' dop' : ''}${kt[r + '-' + i] || ''}" data-k="x:${r}-${i}" data-r="${r}" data-i="${i}" aria-label="${NAMEN[c ? FARBEN.indexOf(c) : r]} ${n}${mehr}${x ? ', angekreuzt' : gone ? ', gesperrt' : ''}${s.sub[r].includes(i) ? ', zweimal' : ''}">${sy !== undefined ? form(sy) : ''}<span class="n">${dop ? `<sup>${n}</sup><sub>${n}</sub>` : n}</span>${x ? X : ''}${v.sub && i < 11 - v.ends ? `<i data-k="s:${r}-${i}">${s.sub[r].includes(i) ? '<b>×</b>' : ''}</i>` : ''}</button>`;
  }).join('') + `<button class="lock${s.shut[r] ? ' on' : ''}" data-k="c:${r}" data-c="${r}" aria-label="${NAMEN[r]} ${s.shut[r] ? 'ist geschlossen' : 'schließen, weil jemand anderes abgeschlossen hat'}">${LOCK}</button><div class="pts" data-p="${r}">${s.pkt[r]}</div></div>`;
  const L = ['#fde3e6', '#fff3c9', '#dcf3e5', '#dfeafb'], D = ['#d7263d', '', '#1c8c4e', ''];
  const bon = b => { const [a, z] = v.bonus[b]; return `<div class="line bonus" style="--a:${L[a]};--z:${L[z]};--e:${D[a]}">` + v.nums[a].map((n, i) => {
    const x = s.bonus[b].includes(i), gone = !x && i < letzte(s.bonus[b]), can = !s.ende && !x && !tippeBonus(v, s, b, i).nein;
    return `<button class="f${gone ? ' gone' : ''}${can ? ' can' : ''}" data-k="b:${b}-${i}" data-b="${b}" data-i="${i}" aria-label="Bonus ${n}${x ? ', angekreuzt' : can ? ', möglich' : ', gesperrt'}">${n}${x ? X : ''}</button>`;
  }).join('') + '<span class="lock" style="visibility:hidden"></span><span class="pts"></span></div>'; };
  $('lines').innerHTML = v.bonus ? farb(0) + bon(0) + farb(1) + farb(2) + bon(1) + farb(3) : [0, 1, 2, 3].map(farb).join('') + strip(v, s);
  $('misses').innerHTML = [0, 1, 2, 3].map(i => `<button class="m${i < s.miss ? ' on' : ''}" data-m data-k="m:${i}" aria-label="Fehlwurf ${i + 1}${i < s.miss ? ', angekreuzt' : ''}">${i < s.miss ? X : '−5'}</button>`).join('');
  $('undo').disabled = !log().length; $('lucky').hidden = !v.lucky;
  $('lucky1').value = S.lucky[0]; $('lucky2').value = S.lucky[1];
  $('total').setAttribute('aria-label', s.total + ' Punkte, Wertung anzeigen');
  return bewege(s);
}
function zug(e, el) {
  const v = VARIANTEN[S.v], w = stand(v, log());
  if (w.wahl && e.t !== 'w') return waehlen(w);
  if (e.nein) { if (el && !ruhig.matches) { el.classList.remove('nein'); void el.offsetWidth; el.classList.add('nein'); } return toast(e.nein); }
  log().push(e); save(); const ms = draw();
  const s = stand(v, log());
  if (s.wahl) spaeter(() => waehlen(s), ms); else if (s.ende) spaeter(() => { wertung(); konfetti(); }, ms); else if (e.t === 'e') toast(`${v.tausch[e.i][0]} wird ${v.tausch[e.i][1]} oder umgekehrt. Jetzt die neue Zahl ankreuzen.`);
}
const waehlen = s => dialog(`<h2 id="boxh">Bonus: zwei Kreuze</h2><p>Mehrere Reihen haben gleich wenige Kreuze. Welche bekommt den Bonus?</p><nav>${s.wahl.map(r => `<button class="btn farbe ${FARBEN[r]}" data-w="${r}">${NAMEN[r]}</button>`).join('')}<button class="btn" data-a="undo">Rückgängig</button></nav>`);
let vorher;
const dialog = html => { vorher = document.activeElement?.id; $('box').innerHTML = html; $('veil').hidden = false; $('box').querySelector('button').focus(); };
const zu = () => { $('veil').hidden = true; if (vorher) $(vorher)?.focus(); };
function wertung() {
  const s = stand(VARIANTEN[S.v], log());
  dialog(`<h2 id="boxh">${s.ende ? 'Spielende' : 'Zwischenstand'}</h2>` + NAMEN.map((n, r) => `<div class="s ${FARBEN[r]}"><span>${n}, ${s.zahl[r]} ${s.zahl[r] === 1 ? 'Kreuz' : 'Kreuze'}</span><span>${s.pkt[r]}</span></div>`).join('') + `${s.extra.map(([t, n]) => `<div class="s n"><span>${t}</span><span>${n}</span></div>`).join('')}<div class="s n"><span>Fehlwürfe</span><span>${s.minus ? '−' + s.minus : 0}</span></div><div class="s n t"><span>Gesamt</span><span>${s.total}</span></div><nav><button class="btn dark" data-a="zu">Zum Zettel</button><button class="btn" data-a="neu">Neues Spiel</button></nav>`);
}
$('list').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { S.v = b.dataset.v; save(); draw(); wach(); offeneWahl(); } };
$('lines').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = VARIANTEN[S.v], s = stand(v, log()), d = b.dataset;
  if (d.c) return zug(s.ende ? { nein: 'Das Spiel ist zu Ende.' } : s.shut[d.c] ? { nein: NAMEN[d.c] + ' ist schon geschlossen.' } : { t: 'c', r: +d.c }, b);
  zug(d.e ? tippeTausch(v, s, +d.e) : d.b ? tippeBonus(v, s, +d.b, +d.i) : tippe(v, s, +d.r, +d.i), b);
};
$('misses').onclick = e => { if (!e.target.closest('button')) return; const s = stand(VARIANTEN[S.v], log()); zug(s.ende ? { nein: 'Das Spiel ist zu Ende.' } : { t: 'm' }); };
$('undo').onclick = () => { log().pop(); save(); draw(); };
$('back').onclick = () => { S.v = null; save(); draw(); };
$('total').onclick = wertung;
$('new').onclick = () => log().length ? dialog('<h2 id="boxh">Neues Spiel beginnen?</h2><p>Alle Kreuze auf diesem Zettel werden gelöscht.</p><nav><button class="btn" data-a="zu">Abbrechen</button><button class="btn dark" data-a="neu">Zettel leeren</button></nav>') : toast('Der Zettel ist schon leer.');
$('veil').onclick = e => { const w = e.target.closest('[data-w]'); if (w) { zu(); return zug({ t: 'w', r: +w.dataset.w }); } const offen = S.v && stand(VARIANTEN[S.v], log()).wahl; const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'neu') { S.logs[S.v] = []; save(); draw(); } if (a === 'undo') { log().pop(); save(); draw(); } if (a || (!offen && e.target === $('veil'))) zu(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('veil').hidden && !(S.v && stand(VARIANTEN[S.v], log()).wahl)) zu(); });
['lucky1', 'lucky2'].forEach((id, k) => $(id).oninput = e => { S.lucky[k] = e.target.value = e.target.value.replace(/\D/g, ''); save(); });
// Bildschirm beim Spielen anlassen, wo das erlaubt ist
const wach = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.v) wach(); });
const offeneWahl = () => { const s = S.v && stand(VARIANTEN[S.v], log()); if (s && s.wahl) waehlen(s); };
draw(); offeneWahl();
}
