// Schreibt die Prüfsumme aller zwischengespeicherten Dateien nach docs/sw.js. Mit --check wird nur geprüft.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../docs/');
const sw = fs.readFileSync(D + 'sw.js', 'utf8'), h = require('crypto').createHash('sha256');
for (const f of sw.match(/DATEIEN = \[(.*)\]/)[1].match(/'[^']+'/g).map(s => s.slice(1, -1)).filter(f => f !== './')) h.update(f).update(fs.readFileSync(D + f));
const v = h.digest('hex').slice(0, 12), neu = sw.replace(/VERSION = '[^']*'/, `VERSION = '${v}'`);
if (process.argv[2] === '--check') { if (neu !== sw) { console.error('docs/sw.js ist veraltet. Bitte „npm run version-setzen“ ausführen.'); process.exit(1); } console.log('Version aktuell:', v); }
else { fs.writeFileSync(D + 'sw.js', neu); console.log('Version:', v); }
