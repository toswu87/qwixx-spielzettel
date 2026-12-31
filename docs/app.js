{
const $ = id => document.getElementById(id), KEY = 'qwixx-zettel-1';
let S = { v: null, logs: {}, lucky: ['', ''] };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
if (!VARIANTEN[S.v]) S.v = null;
if (!VARIANTEN[S.zuletzt]) S.zuletzt = S.v || Object.keys(S.logs).find(k => VARIANTEN[k] && S.logs[k].length);
if (!history.state?.zettel === !!S.v) S.v ? history.pushState({ zettel: 1 }, '') : history.replaceState(null, '');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const log = () => S.logs[S.v] ||= [];
const X = '<svg class="x" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M7 7Q17 21 34 33"/><path pathLength="1" d="M33 6Q23 17 6 34"/></svg>';
const LOCK = '<svg width="20" height="22" aria-hidden="true"><path class="buegel" d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="2" y="10" width="16" height="11" rx="2.5" fill="currentColor"/></svg>';
const CF = { r: '#d7263d', y: '#f2b705', g: '#1c8c4e', b: '#1f5fbf' };
let timer;
const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('toast').hidden = true, 2600); };

const FORM = ['<circle cx="20" cy="20" r="17"/>', '<path d="M20 1 39 20 20 39 1 20Z"/>', '<path d="M4 4H36V36H4Z"/>', '<path d="M13 3H27L37 13V27L27 37H13L3 27V13Z"/>', '<path d="M20 1l4 6 7-3 1 7 7 2-3 7 3 7-7 2-1 7-7-3-4 6-4-6-7 3-1-7-7-2 3-7-3-7 7-2 1-7 7 3Z"/>'];
const form = k => `<svg class="form" viewBox="0 0 40 40" aria-hidden="true" stroke-width="2.5">${FORM[k]}</svg>`;
const PFEILE = '<svg width="12" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 4.500h9.500L7.500 1.500M11 9.500H1.500l3 3"/></svg>';
const BONI = ['2 Kreuze', 'Je 1', '×2', '+13', '−5 = 0'], BONUSTEXT = ['zwei Kreuze in der schwächsten Reihe', 'je ein Kreuz in jeder Reihe', 'schwächste Reihe zählt doppelt', '13 Punkte', 'Fehlwürfe ohne Minuspunkte'], SYMBOL = ['Kreis', 'Raute', 'Quadrat', 'Achteck', 'Stern'];
// Vorschau: der echte Zettel als Bild, mit den Kreuzen des laufenden Spiels
const HELL = { r: '#fde3e6', y: '#fff3c9', g: '#dcf3e5', b: '#dfeafb' }, DUNKEL = { r: '#a3112a', y: '#6b4e00', g: '#0e5c31', b: '#17478f' }, INK = '#16181d';
function vorschau(k, klein, leer) { // klein: nur die besonderen Felder tragen Zahlen
  const v = VARIANTEN[k], s = stand(v, !leer && S.logs[k] || []), n = v.nums[0].length, W = 45 + n * 33;
  let y = 0, o = '', kn = '';
  const T = (x, y, t, f, g = 15) => `<text x="${x}" y="${y}" font-size="${g}" fill="${f}">${t}</text>`;
  const R = (x, y, w, h, rx, f, mehr = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${mehr}/>`;
  const kr = (x, y) => `<path d="M${x - 11} ${y - 11}Q${x - 2} ${y} ${x + 11} ${y + 10}M${x + 10} ${y - 12}Q${x} ${y} ${x - 11} ${y + 11}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  const mitte = i => 21 + i * 33, linie = `stroke="${INK}" stroke-width="2.4"`;
  const farb = r => {
    o += R(0, y, W, 40, 0, CF[FARBEN[r]]) + (v.cols ? R(0, y, W / 2, 40, 0, CF[v.cols[r][0]]) : '');
    v.nums[r].forEach((z, i) => {
      const ring = v.ring?.[r].includes(i), c = v.cols ? v.cols[r][i] : FARBEN[r], x = mitte(i), m = y + 20, dop = v.dbl?.[r].includes(i), sy = v.sym?.[r + '-' + i];
      const an = s.x[r].includes(i), weg = !an && (s.shut[r] || i < letzte(s.x[r])), ket = (v.kette || []).some(([a, q]) => q === i && (a === r || a + 1 === r));
      if (v.cols) o += R(x - 16.5, y, 33, 40, 0, CF[c]);
      o += `<g${weg ? ' opacity=".5"' : ''}>` + R(x - 15, y + 5, 30, 30, 5, ring || ket ? INK : HELL[c]);
      if (dop) o += `<path d="M${x + 15} ${y + 5}v25a5 5 0 0 1 -5 5h-25Z" fill="${DUNKEL[c]}"/>`;
      const an2 = an && (ring || ket || sy !== undefined); if (an2) o += R(x - 13, y + 7, 26, 26, 4, '#fff');
      if (sy !== undefined) o += `<svg x="${x - 15}" y="${m - 15}" width="30" height="30" viewBox="0 0 40 40" fill="${an ? '#fff' : INK}" stroke="${INK}" stroke-width="2.6">${FORM[sy]}</svg>`;
      const fz = !an2 && (ring || ket || sy !== undefined) ? '#fff' : DUNKEL[c], dreh = k === 'gemixxtb' ? ` transform="rotate(${[-7, 6, 11][i % 3]} ${x} ${m})"` : '';
      if (!klein || ket || v.ring?.[r].includes(i)) o += dop ? T(x - 6, m - 1, z, DUNKEL[c], 12) + T(x + 7, m + 12, z, '#fff', 12) : v.sub && i < n - 1 ? T(x, m + 1, z, DUNKEL[c], 13) : `<g${dreh}>` + T(x, m + (klein ? 7 : 5.5), z, fz, sy === undefined ? klein ? 19 : 15 : 13) + '</g>';
      if (v.sub && i < n - 1) o += `<path d="M${x - 15} ${m + 6}h30v4a5 5 0 0 1 -5 5h-20a5 5 0 0 1 -5 -5Z" fill="${s.sub[r].includes(i) ? INK : CF[c]}" opacity=".45"/>`;
      o += '</g>' + (an ? kr(x, m) : '');
    });
    for (const [a, q] of v.kette || []) if (a === r) kn += `<path d="M${mitte(q)} ${y + 33}v18" stroke="${INK}" stroke-width="10"/>`;
    o += `<circle cx="${W - 21}" cy="${y + 20}" r="14" fill="${s.shut[r] ? INK : '#fff'}"/><path d="M${W - 25} ${y + 19}v-3a4 4 0 0 1 8 0v3" ${s.shut[r] ? '' : `transform="rotate(-28 ${W - 25} ${y + 19})"`} fill="none" stroke="${s.shut[r] ? '#fff' : DUNKEL[FARBEN[r]]}" stroke-width="2"/>` + R(W - 27, y + 18, 12, 9, 2, s.shut[r] ? '#fff' : DUNKEL[FARBEN[r]]);
    y += 43;
  };
  const bon = b => {
    const [p, q] = v.bonus[b].map(q => CF[FARBEN[q]]); y -= 3; o += R(0, y, W, 20.5, 0, p) + R(0, y + 20, W, 20, 0, q); y += 3;
    v.nums[v.bonus[b][0]].forEach((z, i) => { const [a, c] = v.bonus[b].map(q => FARBEN[q]), x = mitte(i); o += `<path d="M${x - 14} ${y + 17}a14 14 0 0 1 28 0Z" fill="${HELL[a]}"/><path d="M${x - 14} ${y + 17}a14 14 0 0 0 28 0Z" fill="${HELL[c]}"/>` + T(x, y + 22.5, z, INK) + (s.bonus[b].includes(i) ? kr(x, y + 17) : ''); });
    y += 37;
  };
  if (v.bonus) { farb(0); bon(0); farb(1); farb(2); bon(1); farb(3); } else for (let r = 0; r < 4; r++) farb(r);
  const stufen = v.treppe ? v.ring.flatMap((f, r) => f.map(i => [i, r])).sort((a, b) => a[0] - b[0]) : [];
  if (v.treppe) kn += `<path d="M${stufen.map(([i, r]) => `${mitte(i)} ${r * 43 + 20}`).join('L')}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + stufen.map(([i, r]) => s.x[r].includes(i) ? R(mitte(i) - 13, r * 43 + 7, 26, 26, 4, '#fff') + kr(mitte(i), r * 43 + 20) : T(mitte(i), r * 43 + (klein ? 27 : 25.5), v.nums[r][i], '#fff', klein ? 19 : 15)).join('');
  const leiste = v.leiste ? [...v.leiste] : v.sym ? BONI : v.tausch;
  if (leiste) {
    const w = (W - 9) / leiste.length; o += R(0, y, W, 40, 0, INK);
    leiste.forEach((t, i) => {
      const x = 4.5 + w * i, m = x + w / 2, an = (v.leiste ? s.leiste : v.sym ? s.frei : s.tausch).includes(i);
      o += R(x + 1.5, y + 5, w - 3, 30, 5, v.leiste ? CF[t] : '#fff') + (v.leiste ? '' : v.sym ? `<svg x="${m - 37}" y="${y + 10}" width="20" height="20" viewBox="0 0 40 40" fill="${INK}" stroke="${INK}" stroke-width="2">${FORM[i]}</svg>` + T(m + 12, y + 24, t, INK, 10.5) : T(m, y + 25, t.join('⇄'), INK, 13)) + (an ? kr(v.sym ? m - 27 : m, y + 20) : '');
    });
    y += 43;
  }
  return `<svg class="bild" viewBox="0 0 ${W} ${y - 3}" aria-hidden="true">${o}${kn}</svg>`;
}
const laeuft = k => (S.logs[k] || []).length > 0;
const status = k => { const s = stand(VARIANTEN[k], S.logs[k]); return `${s.ende ? 'Fertig' : 'Läuft'}, ${zahlwort(s.total)}`; }, zahlwort = n => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`;
const karte = (k, v) => {
  const kopf = `<strong>${v.name}${!v.gruppe && laeuft(k) ? ` <em>${status(k)}</em>` : ''}</strong><small>${v.text}</small>`;
  if (!v.gruppe) return `<button class="karte" data-v="${k}"><span class="rahmen">${vorschau(k)}</span>${kopf}</button>`;
  const alle = Object.entries(VARIANTEN).filter(([, w]) => w.gruppe === v.gruppe);
  return alle[0][0] !== k ? '' : `<div class="karte"><span class="blaetter">${alle.map(([q, w]) => `<button data-v="${q}" aria-label="${v.name}, Blatt ${w.blatt}${laeuft(q) ? ', ' + status(q) : ''}"><span class="rahmen">${vorschau(q, true)}</span><span>Blatt ${w.blatt}${laeuft(q) ? ' <b>läuft</b>' : ''}</span></button>`).join('')}</span>${kopf}</div>`;
};
function strip(v, s) {
  let z = '';
  if (v.leiste) { let dran = letzte(s.leiste) + 1; while (dran < 12 && s.shut[FARBEN.indexOf(v.leiste[dran])]) dran++; z = [...v.leiste].map((c, i) => { const x = s.leiste.includes(i), r = FARBEN.indexOf(c), weg = !x && (s.shut[r] || i < letzte(s.leiste)); return `<div class="z stein ${c}${weg ? ' gone' : ''}${i === dran && !s.ende ? ' dran' : ''}" data-k="l:${i}" role="img" aria-label="Leiste ${i + 1}, ${NAMEN[r]}${x ? ', benutzt' : weg ? ', verfallen' : i === dran ? ', als Nächstes' : ''}">${x ? X : ''}</div>`; }).join(''); }
  if (v.sym) z = BONI.map((t, k) => { const x = s.frei.includes(k), n = Object.keys(v.sym).filter(f => v.sym[f] === k && s.x[+f[0]].includes(+f.slice(2))).length; return `<div class="z breit${x ? ' an' : ''}" data-k="f:${k}" role="img" aria-label="${SYMBOL[k]}: ${BONUSTEXT[k]}, ${x ? 'freigeschaltet' : n + ' von 2 Feldern'}"><span class="fm">${form(k)}${x ? X : ''}</span><span>${t}<span class="paar"><u${n > 0 ? ' class="an"' : ''}></u><u${n > 1 ? ' class="an"' : ''}></u></span></span></div>`; }).join('');
  if (v.tausch) z = v.tausch.map(([a, b], i) => { const x = s.tausch.includes(i), weg = !x && i < letzte(s.tausch); return `<button class="z t tausch${weg ? ' gone' : ''}" data-k="e:${i}" data-e="${i}" aria-label="Tausche ${a} und ${b}${x ? ', benutzt' : weg ? ', verfallen' : ''}"><span>${a}</span>${PFEILE}<span>${b}</span>${x ? X : ''}</button>`; }).join('');
  return z && `<div class="line strip">${z}</div>`;
}
// Animationen: vergleicht den Ablauf vor und nach dem Zug und spielt nur ab, was neu ist
const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), TAKT = 230;
let alt = null, zaehlt = 0, danach = 0;
const spaeter = (f, ms) => { clearTimeout(danach); const n = log().length, k = S.v; danach = setTimeout(() => { if (S.v === k && log().length === n) f(); }, ruhig.matches ? 0 : ms); };
function bewege(s) {
  const war = alt; alt = { v: S.v, folge: s.folge, total: s.total, pkt: s.pkt, n: log().length };
  cancelAnimationFrame(zaehlt); $('sum').textContent = s.total;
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
    const t0 = performance.now(), lauf = t => { const q = Math.min(1, Math.max(0, (t - t0) / (350 + dauer))); $('sum').textContent = Math.round(war.total + d * q); if (q < 1) zaehlt = requestAnimationFrame(lauf); };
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
// Verbindungen zwischen Feldern: die Treppe als Band, die Kette als Glieder
function wege() {
  const v = S.v && VARIANTEN[S.v]; $('wege')?.remove(); if (!v?.treppe && !v?.kette) return;
  const m = (r, i) => { const f = document.querySelector(`[data-k="x:${r}-${i}"]`), l = f.parentNode; return [l.offsetLeft + f.offsetLeft + f.offsetWidth / 2, l.offsetTop + f.offsetTop + f.offsetHeight / 2]; };
  let d = '';
  if (v.treppe) d = `<path stroke-width="7" d="M${v.ring.flatMap((f, r) => f.map(i => [i, r])).sort((a, b) => a[0] - b[0]).map(([i, r]) => m(r, i).join(' ')).join('L')}"/>`;
  else for (const [o, c] of v.kette) d += `<path stroke-width="12" d="M${m(o, c).join(' ')}L${m(o + 1, c).join(' ')}"/>`;
  $('lines').insertAdjacentHTML('beforeend', `<svg id="wege" aria-hidden="true">${d}</svg>`);
}
new ResizeObserver(wege).observe($('lines'));
function draw() {
  $('toast').hidden = true; $('home').hidden = !!S.v; $('game').hidden = !S.v;
  if (!S.v) {
    alt = null;
    $('list').innerHTML = Object.entries(VARIANTEN).map(([k, v]) => karte(k, v)).join('');
    const w = laeuft(S.zuletzt) ? S.zuletzt : null;
    $('weiter').hidden = !w;
    if (w) { const s = stand(VARIANTEN[w], S.logs[w]); $('weiter').dataset.v = w; $('weiter').innerHTML = `<span>${s.ende ? 'Letztes Spiel ansehen' : 'Weiterspielen'}</span><small>${VARIANTEN[w].kurz || VARIANTEN[w].name}, ${zahlwort(s.total)}</small>`; }
    return;
  }
  const v = VARIANTEN[S.v], s = stand(v, log());
  $('name').textContent = v.kurz || v.name; $('hint').textContent = s.ende ? 'Spielende. Tippe auf die Punkte für die Wertung.' : v.hint;
  const kt = {}; for (const [o, c] of v.kette || []) { kt[o + '-' + c] = ' kt'; kt[o + 1 + '-' + c] = ' kt'; }
  const farb = r => `<div class="line ${FARBEN[r]}${v.sub ? ' sub' : ''}${v.cols ? ' mix' : ''}${v.ends > 1 ? ' lang' : ''}${S.v === 'gemixxtb' ? ' wirr' : ''}"${v.cols ? ` style="--e:${CF[v.cols[r][0]]}"` : ''}>` + v.nums[r].map((n, i) => {
    const x = s.x[r].includes(i), gone = !x && (s.shut[r] || i < letzte(s.x[r]));
    const c = v.cols ? v.cols[r][i] : '', dop = v.dbl?.[r].includes(i), sy = v.sym?.[r + '-' + i], ring = v.ring?.[r].includes(i);
    const zu = !x && !gone && i >= v.nums[r].length - v.ends && s.eigene[r] < v.need;
    const mehr = (zu ? `, erst ab ${v.need} Kreuzen` : '') + (ring ? v.treppe ? ', Stufe' : ', Bonusfeld' : '') + (dop ? ', zählt doppelt' : '') + (sy !== undefined ? ', ' + SYMBOL[sy] : '') + (kt[r + '-' + i] ? ', Kettenfeld' : '');
    return `<button class="f ${c}${gone ? ' gone' : ''}${x ? ' an' : ''}${zu ? ' zu' : ''}${ring || kt[r + '-' + i] ? ' ink' : ''}${dop ? ' dop' : ''}${sy !== undefined ? ' sy' : ''}${kt[r + '-' + i] || ''}${v.lucky && S.lucky.includes(String(n)) ? ' glueck' : ''}" data-k="x:${r}-${i}" data-r="${r}" data-i="${i}" aria-label="${NAMEN[c ? FARBEN.indexOf(c) : r]} ${n}${mehr}${x ? ', angekreuzt' : gone ? ', gesperrt' : ''}${s.sub[r].includes(i) ? ', zweimal' : ''}">${sy !== undefined ? form(sy) : ''}<span class="n">${dop ? `<sup>${n}</sup><sub>${n}</sub>` : n}${zu ? `<small>ab ${v.need}×</small>` : ''}</span>${x ? X : ''}${v.sub && i < 11 - v.ends ? `<i data-k="s:${r}-${i}"${x && !s.shut[r] && !s.sub[r].includes(i) && i > letzte(s.sub[r]) ? ' class="frei"' : ''}>${s.sub[r].includes(i) ? '<b>×</b>' : x && !s.shut[r] && i > letzte(s.sub[r]) ? '+' : ''}</i>` : ''}</button>`;
  }).join('') + `<button class="lock${s.shut[r] ? ' on' : ''}" data-k="c:${r}" data-c="${r}" aria-label="${NAMEN[r]} ${s.shut[r] ? 'ist geschlossen' : 'schließen, weil jemand anderes abgeschlossen hat'}">${LOCK}</button><div class="pts" data-p="${r}">${s.pkt[r]}</div></div>`;
  const L = ['#fde3e6', '#fff3c9', '#dcf3e5', '#dfeafb'];
  const bon = b => { const [a, z] = v.bonus[b]; return `<div class="line bonus" style="--a:${L[a]};--z:${L[z]};--ca:${CF[FARBEN[a]]};--cz:${CF[FARBEN[z]]}">` + v.nums[a].map((n, i) => {
    const x = s.bonus[b].includes(i), gone = !x && i < letzte(s.bonus[b]), can = !s.ende && !x && !tippeBonus(v, s, b, i).nein;
    return `<button class="f${gone ? ' gone' : ''}${can ? ' can' : ''}" data-k="b:${b}-${i}" data-b="${b}" data-i="${i}" aria-label="Bonus ${n}${x ? ', angekreuzt' : can ? ', möglich' : ', gesperrt'}">${n}${x ? X : ''}</button>`;
  }).join('') + '<span class="lock" style="visibility:hidden"></span><span class="pts">' + (s.bonus[b].length ? `<b>+${s.bonus[b].length}</b>` : '') + '</span></div>'; };
  $('lines').innerHTML = v.bonus ? farb(0) + bon(0) + farb(1) + farb(2) + bon(1) + farb(3) : [0, 1, 2, 3].map(farb).join('') + strip(v, s);
  wege();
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
  log().push(e); save(); navigator.vibrate?.(12); const ms = draw();
  const s = stand(v, log());
  if (s.wahl) spaeter(() => waehlen(s), ms); else if (s.ende) spaeter(() => { wertung(); konfetti(); }, ms); else if (e.t === 'c') toast(`${NAMEN[e.r]} ist für alle geschlossen. Falsch getippt? „Rückgängig“ öffnet die Reihe wieder.`); else if (e.t === 'e') toast(`${v.tausch[e.i][0]} wird ${v.tausch[e.i][1]} oder umgekehrt. Jetzt die neue Zahl ankreuzen.`);
}
const waehlen = s => dialog(`<h2 id="boxh">Bonus: zwei Kreuze</h2><p>Mehrere Reihen haben gleich wenige Kreuze. Welche bekommt den Bonus?</p><nav>${s.wahl.map(r => `<button class="btn farbe ${FARBEN[r]}" data-w="${r}">${NAMEN[r]}</button>`).join('')}<button class="btn" data-a="undo">Rückgängig</button></nav>`);
let vorher;
const dialog = (html, art = '') => { $('veil').className = art; if ($('veil').hidden) vorher = document.activeElement?.id; $('box').innerHTML = html; $('veil').hidden = false; $('game').inert = $('home').inert = true; $('veil').scrollTop = 0; $('box').querySelector('button').focus({ preventScroll: true }); };
const zu = () => { $('veil').hidden = true; $('game').inert = $('home').inert = false; if (vorher) $(vorher)?.focus(); };
function wertung() {
  const s = stand(VARIANTEN[S.v], log());
  dialog(`<h2 id="boxh">${s.ende ? 'Spielende' : 'Zwischenstand'}</h2>` + NAMEN.map((n, r) => `<div class="s ${FARBEN[r]}"><span>${n}, ${s.zahl[r]} ${s.zahl[r] === 1 ? 'Kreuz' : 'Kreuze'}</span><span>${s.pkt[r]}</span></div>`).join('') + `${s.extra.map(([t, n]) => `<div class="s n"><span>${t}</span><span>${n}</span></div>`).join('')}<div class="s n"><span>Fehlwürfe</span><span>${s.minus ? '−' + s.minus : 0}</span></div><div class="s n t"><span>Gesamt</span><span>${s.total}</span></div><nav><button class="btn dark" data-a="zu">Zum Zettel</button><button class="btn" data-a="${s.ende ? 'neu' : 'frage'}">Neues Spiel</button></nav>`);
}
const frage = () => dialog('<h2 id="boxh">Neues Spiel beginnen?</h2><p>Alle Kreuze auf diesem Zettel werden gelöscht.</p><nav><button class="btn" data-a="zu">Abbrechen</button><button class="btn dark" data-a="neu">Zettel leeren</button></nav>');
const tafel = cap => `<div class="tafel" role="img" aria-label="Oben die Kreuze, darunter die Punkte">${Array.from({ length: cap }, (_, i) => `<span><small>${i + 1}</small>${punkte(i + 1)}</span>`).join('')}</div>`;
const klapp = (t, h, auf) => `<details${auf ? ' open' : ''}><summary>${t}</summary><div>${h}</div></details>`;
const punkteText = cap => `<p>Oben die Kreuze einer Reihe mit Schloss, darunter die Punkte. Jeder Fehlwurf kostet 5 Punkte.</p>${tafel(cap)}`;
// Anleitung: im Spiel zur offenen Variante, in der Übersicht zu allen
function anleitung() {
  const art = k => { const v = VARIANTEN[k]; return `<div class="rahmen">${vorschau(k, false, true)}</div>${ANLEITUNG[v.gruppe || k]}`; };
  const alle = () => '<h3>Alle Varianten</h3>' + Object.entries(VARIANTEN).filter(([k, v], i, a) => k !== S.v && (!v.gruppe || (v.gruppe !== VARIANTEN[S.v]?.gruppe && a.find(([, w]) => w.gruppe === v.gruppe)[0] === k))).map(([k, v]) => klapp(v.name, art(k))).join('') + '<h3>Ausgaben mit klassischem Zettel</h3>' + AUSGABEN.map(([t, h]) => klapp(t, h)).join('');
  const v = VARIANTEN[S.v];
  dialog(`<h2 id="boxh" tabindex="-1">${v ? v.name : 'Spielanleitung'}</h2>${v ? art(S.v) : ''}<h3>${v ? 'Mehr dazu' : 'Für den Start'}</h3>${klapp('Grundregeln', GRUNDREGELN, !v)}${klapp('Punktetafel', punkteText(v ? v.cap : 12))}${klapp('So bedienst du die App', BEDIENUNG)}${alle()}<nav><button class="btn dark" data-a="zu">${v ? 'Zum Zettel' : 'Zur Übersicht'}</button></nav>`, 'lesen');
  $('boxh').focus({ preventScroll: true });
}
history.scrollRestoration = 'manual';
let rolle = 0;
const oeffne = k => { rolle = scrollY; S.v = S.zuletzt = k; save(); draw(); scrollTo(0, 0); wach(); offeneWahl(); };
$('home').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { oeffne(b.dataset.v); history.pushState({ zettel: 1 }, ''); } };
addEventListener('popstate', e => {
  if (!S.v && !$('veil').hidden) return zu();
  if (!S.v) { if (e.state?.zettel && S.zuletzt) oeffne(S.zuletzt); return; }
  if (!$('veil').hidden) { history.pushState({ zettel: 1 }, ''); if (!stand(VARIANTEN[S.v], log()).wahl) zu(); return; }
  S.v = null; save(); draw(); scrollTo(0, rolle); document.querySelector(`#list [data-v="${S.zuletzt}"]`)?.focus({ preventScroll: true });
});
$('lines').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = VARIANTEN[S.v], s = stand(v, log()), d = b.dataset;
  if (d.c) return zug(s.ende ? { nein: 'Das Spiel ist zu Ende.' } : s.shut[d.c] ? { nein: NAMEN[d.c] + ' ist schon geschlossen.' } : { t: 'c', r: +d.c }, b);
  zug(d.e ? tippeTausch(v, s, +d.e) : d.b ? tippeBonus(v, s, +d.b, +d.i) : tippe(v, s, +d.r, +d.i), b);
};
$('misses').onclick = e => { if (!e.target.closest('button')) return; const s = stand(VARIANTEN[S.v], log()); zug(s.ende ? { nein: 'Das Spiel ist zu Ende.' } : { t: 'm' }); };
$('undo').onclick = () => { log().pop(); save(); draw(); };
$('back').onclick = () => history.back();
$('total').onclick = wertung;
$('new').onclick = () => log().length ? frage() : toast('Der Zettel ist schon leer.');
$('hilfe').onclick = anleitung;
$('anleitung').onclick = () => { anleitung(); history.pushState({ hilfe: 1 }, ''); };
$('veil').onclick = e => { const w = e.target.closest('[data-w]'); if (w) { zu(); return zug({ t: 'w', r: +w.dataset.w }); } const offen = S.v && stand(VARIANTEN[S.v], log()).wahl; const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'frage') return frage(); if (a === 'neu') { S.logs[S.v] = []; save(); draw(); } if (a === 'undo') { log().pop(); save(); draw(); } if (a || (!offen && e.target === $('veil'))) schliessen(); };
// In der Übersicht hat die Anleitung einen eigenen Schritt für die Zurück-Taste
const schliessen = () => !S.v && history.state?.hilfe ? history.back() : zu();
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('veil').hidden && !(S.v && stand(VARIANTEN[S.v], log()).wahl)) schliessen(); });
['lucky1', 'lucky2'].forEach((id, k) => $(id).oninput = e => { S.lucky[k] = e.target.value = e.target.value.replace(/\D/g, ''); save(); draw(); });
// Bildschirm beim Spielen anlassen, wo das erlaubt ist
const wach = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.v) wach(); });
const offeneWahl = () => { const s = S.v && stand(VARIANTEN[S.v], log()); if (s && s.wahl) waehlen(s); };
draw(); offeneWahl();
}
