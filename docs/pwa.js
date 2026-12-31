// Offline-Betrieb und Installation. Wo der Browser das nicht erlaubt, läuft die App normal weiter.
{
const $ = id => document.getElementById(id);
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const zeige = text => { if (!app) { $('installtext').textContent = text; $('install').hidden = false; } };
let frage;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); frage = e;
  zeige('Installiert startet der Spielzettel vom Startbildschirm und funktioniert ohne Internet.');
  $('installbtn').hidden = false;
});
$('installbtn').onclick = async () => { if (!frage) return; frage.prompt(); await frage.userChoice; frage = null; $('installbtn').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
(async () => {
  try {
    await navigator.serviceWorker.register('sw.js');
    if (/iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) zeige('Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Danach funktioniert der Spielzettel auch ohne Internet.');
  } catch {}
})();
}
