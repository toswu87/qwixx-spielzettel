// Spielanleitungen in eigenen Worten. Schlüssel: Variante oder ihre Gruppe (Connected).
const li = (...p) => '<ul>' + p.map(t => `<li>${t}</li>`).join('') + '</ul>';
const ol = (...p) => '<ol>' + p.map(t => `<li>${t}</li>`).join('') + '</ol>';

const BEDIENUNG = li(
  '<b>Ankreuzen:</b> Tippe auf ein Feld. Die App prüft, ob das Kreuz erlaubt ist, und zählt die Punkte mit. Ob die Zahl gewürfelt wurde, prüft ihr selbst.',
  '<b>Dunkle Felder:</b> Sie sind übersprungen oder gesperrt. „ab 5×“ heißt, dass in dieser Reihe erst fünf Kreuze stehen müssen.',
  '<b>Reihe abschließen:</b> Kreuzt du das letzte Feld an, setzt die App das Schloss von selbst.',
  '<b>Jemand anderes schließt ab:</b> Tippe bei dir auf das Schloss dieser Reihe. Schließt du im selben Wurf mit ab, tippe stattdessen auf dein letztes Feld.',
  '<b>Fehlwurf:</b> Tippe unten auf ein Feld mit −5.',
  '<b>Vertippt?</b> Der Pfeil „Rückgängig“ nimmt Zug um Zug zurück.',
  '<b>Punkte:</b> Tippe unten rechts auf die Zahl, dann siehst du die Wertung.',
  '<b>Speichern:</b> Jeder Zettel wird auf deinem Gerät gespeichert, auch wenn du die App schließt. „Neu“ leert nur den offenen Zettel.',
  '<b>Mehrere Leute:</b> Jeder nutzt sein eigenes Handy oder Tablet. Die Geräte sind nicht miteinander verbunden.');

const GRUNDREGELN = `<p>Für 2 bis 5 Personen. Ihr braucht zwei weiße Würfel und je einen in Rot, Gelb, Grün und Blau. Wer am Ende die meisten Punkte hat, gewinnt.</p>
<h4>Ankreuzen</h4><p>In jeder Reihe kreuzt du von links nach rechts an, im Hochformat von oben nach unten. Du darfst Felder überspringen, sie bleiben dann aber für immer frei.</p>
<h4>Ein Zug</h4><p>Wer dran ist, würfelt mit allen Würfeln. Dann folgen zwei Aktionen in dieser Reihenfolge:</p>
${ol('<b>Weiß und Weiß, für alle:</b> Die Summe der weißen Würfel wird angesagt. Jeder darf sie in einer beliebigen Farbe ankreuzen.', '<b>Weiß und Farbe, nur für die Person am Zug:</b> Sie darf einen weißen Würfel mit einem Farbwürfel zusammenzählen und die Summe in dieser Farbe ankreuzen.')}
<p>Beides ist freiwillig. Danach ist die nächste Person im Uhrzeigersinn dran.</p>
<h4>Fehlwurf</h4><p>Kreuzt die Person am Zug in beiden Aktionen nichts an, bekommt sie einen Fehlwurf. Er kostet 5 Punkte. Alle anderen bekommen nie einen Fehlwurf.</p>
<h4>Reihe abschließen</h4><p>Das letzte Feld darfst du erst ankreuzen, wenn du in dieser Reihe schon mindestens fünf Kreuze hast. Du bekommst dann das Schloss als Kreuz dazu. Sag es laut an: Die Reihe ist nun für alle zu, und ihr Farbwürfel kommt weg. In der ersten Aktion können mehrere Personen dieselbe Reihe gleichzeitig abschließen.</p>
<h4>Spielende</h4><p>Das Spiel endet sofort, wenn zwei Reihen geschlossen sind oder jemand den vierten Fehlwurf hat.</p>
<h4>Wertung</h4><p>Je mehr Kreuze in einer Reihe stehen, desto mehr ist jedes weitere wert: Das erste bringt 1 Punkt, das zweite 2, das dritte 3 und so weiter. Davon gehen die Fehlwürfe ab.</p>`;

const ANLEITUNG = {
  classic: `<p>Hier gelten genau die Grundregeln. Rot und Gelb laufen von 2 bis 12, Grün und Blau von 12 bis 2.</p>`,
  gemixxta: `<p>Die Zahlen laufen wie gewohnt, aber jede Reihe besteht aus mehreren Farben.</p>${li(
    'Bei Weiß und Farbe zählt die Farbe des Feldes, nicht die Reihe. Eine Farbe kommt deshalb in mehreren Reihen vor.',
    'Gewertet wird Reihe für Reihe, egal welche Farben darin vorkommen.',
    'Beim Abschließen kommt der Würfel in der Farbe des letzten Feldes weg. Die ganze Reihe ist dann zu.',
    'Die Felder dieser Farbe in den anderen Reihen könnt ihr weiter mit den beiden weißen Würfeln ankreuzen.')}`,
  gemixxtb: `<p>Die Farben bleiben, aber die Zahlen stehen durcheinander.</p>${li(
    'Du kreuzt trotzdem streng der Reihe nach an. Es zählt der Platz des Feldes, nicht die Größe der Zahl.',
    'Abgeschlossen wird mit Rot 11, Gelb 10, Grün 3 und Blau 4. Auch hier brauchst du vorher fünf Kreuze.')}`,
  bigpoints: `<p>Zwischen Rot und Gelb und zwischen Grün und Blau liegt je eine Reihe mit runden Bonusfeldern.</p>${li(
    'Ein Bonusfeld ist erst offen, wenn eines der beiden Farbfelder direkt daneben angekreuzt ist. Offene Felder sind weiß.',
    'Fällt die gleiche Zahl später noch einmal, darfst du statt eines Farbfelds das Bonusfeld ankreuzen. Das geht mit den weißen Würfeln oder mit einer der beiden Nachbarfarben.',
    'Auch in den Bonusreihen geht es nur vorwärts.',
    'Jedes Bonuskreuz zählt am Ende für beide Nachbarreihen. Pro Reihe zählen höchstens 15 Kreuze, das sind 120 Punkte.',
    'Für die fünf Kreuze vor dem Abschließen zählen Bonuskreuze nicht mit.',
    'Neben einer geschlossenen Reihe darfst du Bonusfelder weiter ankreuzen.',
    'Ein Bonuskreuz verhindert einen Fehlwurf.')}`,
  double: `<p>Hier darfst du Zahlen in derselben Reihe ein zweites Mal ankreuzen.</p>${li(
    'Fällt eine schon angekreuzte Zahl noch einmal, kannst du sie wieder nehmen. Tippe dafür das Feld mit dem Plus noch einmal an.',
    'Die zweiten Kreuze laufen ebenfalls nur vorwärts. Das letzte Feld hat kein zweites Kästchen.',
    'Für das letzte Feld brauchst du sieben Kreuze in der Reihe.',
    'Pro Reihe zählen höchstens 16 Kreuze, das sind 136 Punkte.',
    'Ihr könnt diesen Zettel und den mit den Doppelzahlen in einer Runde mischen.')}`,
  doubleb: `<p>In jeder Reihe gibt es vier Felder mit doppelt gedruckter Zahl.</p>${li(
    'Kreuzt du so ein Feld an, zählt es sofort als zwei Kreuze. Einmal tippen reicht.',
    'Für das letzte Feld brauchst du sieben Kreuze in der Reihe. Doppelte Felder zählen dabei doppelt.',
    'Pro Reihe sind bis zu 16 Kreuze möglich, das sind 136 Punkte.',
    'Ihr könnt diesen Zettel und den mit dem zweiten Kästchen in einer Runde mischen.')}`,
  treppe: `<p>Elf schwarze Felder bilden eine Treppe durch alle vier Reihen. Jede Person nimmt ein anderes Blatt.</p>${li(
    'Gespielt wird nach den Grundregeln.',
    'Am Ende zählst du deine Kreuze auf der Treppe und wertest sie wie eine fünfte Reihe. Das bringt bis zu 66 Punkte extra.',
    'Die Kreuze zählen in ihrer Farbreihe trotzdem ganz normal mit.')}`,
  kette: `<p>Je zwei schwarze Felder sind miteinander verbunden. Jede Person nimmt ein anderes Blatt.</p>${li(
    'Kreuzt du eines davon an, bekommst du das andere sofort dazu. Die App setzt es von selbst.',
    'Das gilt immer: auch wenn du in der anderen Reihe schon weiter bist oder sie geschlossen ist.',
    'Achtung: Steht das zweite Kreuz weit hinten, sind die Felder davor übersprungen.')}`,
  bonusa: `<p>Zwölf schwarze Felder in den Reihen lösen Gratiskreuze aus. Welche, zeigt die Leiste mit den Farben.</p>${li(
    'Kreuzt du ein schwarzes Feld an, wird das weiß umrandete Feld der Leiste abgestrichen. Du bekommst sofort ein Kreuz auf dem nächsten freien Feld dieser Farbe.',
    'Ist das wieder ein schwarzes Feld, geht es gleich weiter. So entstehen Kettenreaktionen.',
    'Auf den Bonus darfst du nicht verzichten. Die App setzt alles automatisch.',
    'Ist eine Reihe geschlossen, verfallen ihre restlichen Felder auf der Leiste.',
    'Ein Bonus darf auch das letzte Feld ankreuzen und die Reihe schließen, wenn du genug Kreuze hast.')}`,
  bonusb: `<p>Fünf Symbole kommen je zweimal vor. Hast du beide Felder eines Symbols angekreuzt, gehört dir der Bonus. Die Punkte in der Leiste zeigen, wie viele du schon hast.</p>${li(
    '<b>Kreis:</b> sofort zwei Kreuze in der Reihe mit den wenigsten Kreuzen. Bei Gleichstand fragt dich die App nach der Reihe.',
    '<b>Raute:</b> sofort ein Kreuz in jeder Reihe.',
    '<b>Quadrat:</b> Die Reihe mit den wenigsten Kreuzen zählt am Ende doppelt.',
    '<b>Achteck:</b> 13 Punkte extra.',
    '<b>Stern:</b> Deine Fehlwürfe kosten keine Punkte. Der vierte beendet das Spiel trotzdem.')}<p>Gratiskreuze landen immer auf dem nächsten freien Feld. Ist dort keines erlaubt, verfallen sie.</p>`,
  xchange: `<p>Unter den Reihen liegt eine Leiste mit neun Tauschfeldern. Damit änderst du eine unpassende Summe.</p>${li(
    'Tauschen kannst du nur die Summe der beiden weißen Würfel, bevor du sie ankreuzt. Der Tausch gilt nur für dich, auch wenn jemand anderes gewürfelt hat.',
    'Das Feld 8⇄5 macht aus einer 8 eine 5 oder aus einer 5 eine 8.',
    'Pro Wurf darfst du ein Tauschfeld nutzen. Tippe es an und kreuze dann die neue Zahl an.',
    'Die Leiste läuft von links nach rechts, im Hochformat von oben nach unten. Übersprungene Tauschfelder verfallen.')}`,
  longo: `<p>Die lange Fassung mit achtseitigen Würfeln und Reihen von 2 bis 16.</p>${li(
    'Jede Person hat zwei verschiedene Glückszahlen für das ganze Spiel. Trage die Zahlen von deinem Originalzettel oben ein, oder einigt euch vorher auf welche.',
    'Ergeben die beiden weißen Würfel eine deiner Glückszahlen, darfst du statt dieser Summe das nächste freie Feld in deiner schwächsten Reihe ankreuzen. Bei Gleichstand wählst du die Reihe. Felder mit deinen Glückszahlen tragen einen gelben Punkt.',
    'Jede Reihe hat zwei Schlussfelder: 15 und 16 bei Rot und Gelb, 3 und 2 bei Grün und Blau. Jedes davon schließt die Reihe.',
    'Für ein Schlussfeld brauchst du vorher sechs Kreuze in der Reihe.')}`,
};

// Ausgaben, die mit dem klassischen Zettel gespielt werden
const AUSGABEN = [
  ['Qwixx Express', `<p>Ein schnelles Duell für zwei. Jede Person hat zwei Zahlenwürfel und einen Farbwürfel mit weißer Jokerseite.</p>${ol(
    'Beide würfeln gleichzeitig, so oft sie wollen, und legen passende Würfel beiseite. Wer zufrieden ist, ruft „Stopp!“ und ändert nichts mehr.',
    'Die andere Person darf weiterwürfeln, muss aber für jeden Nachwurf ein Feld im Fehlwurf-Bereich abstreichen. Bei einem −5-Feld ist Schluss.',
    'Zuerst kreuzt an, wer „Stopp!“ gerufen hat: die Summe in der gewürfelten Farbe. Bei Weiß ist die Farbe frei, und die andere Person darf dieselbe Summe auch nutzen.',
    'Dann kreuzt die andere Person ihr eigenes Ergebnis an. Bei Weiß ist auch hier die Farbe frei, aber nur für sie.')}<p>Wer sein Ergebnis nicht ankreuzt, streicht alle Felder bis zum nächsten −5 ab. Das entfällt, wenn beim Nachwürfeln in dieser Runde schon ein −5 erreicht wurde. Abschließen, Ende und Wertung gehen wie in den Grundregeln.</p><p class="tipp">Auf dem Originalzettel liegen vor jedem −5 vier kleine Felder. Der Zettel in der App hat nur die −5-Felder. Notiert die Nachwürfe daneben und tippt bei jedem erreichten −5 auf einen Fehlwurf.</p>`],
  ['Qwixx XL', '<p>Gleiche Regeln wie das Original, nur mit größeren Würfeln und größerem Block. Nimm den Zettel „Klassisch“.</p>'],
  ['Qwixx Deluxe', '<p>Die edle Ausgabe mit abwischbaren Tafeln. Vorne gelten die Grundregeln, nimm dafür den Zettel „Klassisch“. Hat deine Ausgabe auf der Rückseite gemischte Farben, spiele sie wie „Gemixxt: Farben“. Die Farben können dort anders verteilt sein als auf dem Zettel in der App.</p>'],
  ['Qwixx Characters', `<p>Jede Person zieht zu Beginn eine von fünf Figuren und behält sie. Die Fähigkeit gilt nur, wenn du am Zug bist, und ist freiwillig. Sonst gelten die Grundregeln mit dem Zettel „Klassisch“.</p>${li(
    '<b>Double Dutch:</b> Du darfst ein zweites Mal würfeln, mit allen oder nur einigen Würfeln. Erst dieses Ergebnis zählt für alle.',
    '<b>Tina Turner:</b> Du darfst einen Würfel von 3 auf 4 oder von 4 auf 3 drehen. Danach zählt das Ergebnis für alle.',
    '<b>Magic Mike:</b> Du darfst eine Lücke zwischen zwei Kreuzen nachträglich füllen, wenn genau ein Feld fehlt und die Zahl passt.',
    '<b>Chris Cross:</b> Du darfst bis zu drei Kreuze machen: eins mit Weiß und Weiß und zwei mit Weiß und Farbe.',
    '<b>Miss Take:</b> Du bekommst nie einen Fehlwurf. Kreuzt du nichts an, darfst du stattdessen ein beliebiges erlaubtes Feld ankreuzen, nur nicht das letzte einer Reihe.')}<p class="tipp">Die Lücken von Magic Mike kann die App nicht ankreuzen, weil übersprungene Felder gesperrt sind. Merkt euch diese Kreuze für die Wertung.</p>`],
];
if (typeof module !== 'undefined') module.exports = { ANLEITUNG, AUSGABEN, BEDIENUNG, GRUNDREGELN };
