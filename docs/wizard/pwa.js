// Offline-Betrieb und Installation. Wo der Browser das nicht erlaubt, läuft die App normal weiter.
{
const $ = id => document.getElementById(id);
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let aus = false; try { aus = localStorage.getItem('wizard-installhinweis') === 'aus'; } catch {}
$('installzu').onclick = () => { $('install').hidden = true; try { localStorage.setItem('wizard-installhinweis', 'aus'); } catch {} };
const zeige = text => { if (!app && !aus) { $('installtext').textContent = text; $('install').hidden = false; } };
let frage;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); frage = e;
  zeige('Installiert startet der Block vom Startbildschirm und funktioniert ohne Internet.');
  $('installbtn').hidden = false;
});
$('installbtn').onclick = async () => { if (!frage) return; frage.prompt(); await frage.userChoice; frage = null; $('installbtn').hidden = true; };
addEventListener('appinstalled', () => { $('install').hidden = true; });
(async () => {
  try {
    // Neue Version: einmal neu laden, aber nur auf der Startseite. Der Spielstand bleibt gespeichert.
    // Beim ersten Besuch kann noch der Service Worker des übergeordneten Qwixx-Spielzettels zuständig sein, dann nicht neu laden.
    const eigen = navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href;
    if (eigen) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!$('start').hidden) location.reload(); }, { once: true });
    await navigator.serviceWorker.register('sw.js');
    if (/iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) zeige('Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Danach funktioniert der Block auch ohne Internet.');
  } catch {}
})();
}
