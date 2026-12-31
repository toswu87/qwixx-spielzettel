const {VARIANTEN:V,stand,tippe,tippeBonus}=require('../docs/regeln.js'),A=require('assert');
const x=(r,...a)=>a.map(i=>({t:'x',r,i}));
let v=V.classic,s=stand(v,x(0,0,1,2,3));
A(tippe(v,s,0,10).nein);A(tippe(v,stand(v,x(0,3)),0,2).nein);
s=stand(v,x(0,0,1,2,3,4));A.equal(tippe(v,s,0,10).t,'x');
s=stand(v,x(0,0,1,2,3,4,5,6,7,8,9,10));A.equal(s.pkt[0],78);A(s.shut[0]&&!s.ende);
s=stand(v,[{t:'c',r:0},{t:'c',r:1}]);A(s.ende&&s.total===0);A(stand(v,Array(4).fill({t:'m'})).ende);
v=V.bigpoints;s=stand(v,x(0,0,1,2,3));A(tippeBonus(v,s,0,5).nein);A.equal(tippeBonus(v,s,0,3).t,'b');A(tippeBonus(v,s,1,3).nein);
const b=[0,1,2,3].map(i=>({t:'b',r:0,i}));s=stand(v,[...x(0,0,1,2,3),...b]);A.equal(s.zahl[0],8);A.equal(s.zahl[1],4);A(tippe(v,s,0,10).nein);
s=stand(v,[...x(0,0,1,2,3,4,5,6,7,8,9,10),...b]);A.equal(s.pkt[0],120);A.equal(tippeBonus(v,s,0,5).t,'b');
v=V.double;s=stand(v,[...x(0,0,1,2,3),{t:'s',r:0,i:1}]);A(tippe(v,s,0,0).nein);A.equal(tippe(v,s,0,3).t,'s');A.equal(s.zahl[0],5);A(tippe(v,s,0,10).nein);
v=V.longo;s=stand(v,x(2,0,1,2,3,4));A(tippe(v,s,2,13).nein);s=stand(v,x(2,0,1,2,3,4,5));A.equal(tippe(v,s,2,13).t,'x');s=stand(v,x(2,0,1,2,3,4,5,13));A(s.shut[2]);A.equal(s.zahl[2],8);A.equal(v.nums[2][14],2);
console.log('Regeln ok');
const {tippeTausch}=require('../docs/regeln.js'),F=(r,n)=>V.classic.nums[r].indexOf(n);
for(const[k,q]of Object.entries(V)){q.nums.forEach(n=>A.equal(new Set(n).size,n.length));if(q.cols)q.cols.forEach(c=>A.equal(c.length,11));if(q.treppe){A.equal(q.ring.flat().length,11);A.equal(new Set(q.ring.flat()).size,11)}if(q.kette)A.equal(new Set(q.kette.flatMap(([r,c])=>[r+'-'+c,r+1+'-'+c])).size,12)}
v=V.gemixxtb;A.deepEqual(v.nums.map(n=>n[10]),[11,10,3,4]);
v=V.doubleb;s=stand(v,x(0,1,3,7,8));A.equal(s.eigene[0],7);A.equal(tippe(v,s,0,10).t,'x');A.equal(stand(v,x(0,0,1,2,3,4,5,6,7,8,9,10)).pkt[0],136);
v=V.treppe_a;s=stand(v,[...x(0,F(0,7)),...x(1,0)]);A.equal(s.total,1+1+3);
v=V.kette_a;s=stand(v,[...x(1,F(1,8)),...x(0,F(0,6))]);A(s.x[1].includes(F(1,6))&&s.x[2].includes(F(2,6)));A.equal(s.total,1+3+1);
s=stand(v,[{t:'c',r:1},...x(0,F(0,6))]);A.equal(s.x[1].length,1);
// Beispiele aus der Verlagsanleitung zu Bonus A
v=V.bonusa;s=stand(v,[...x(0,0,2),...x(1,1),...x(2,F(2,11))]);A(s.x[0].includes(F(0,5)));A.deepEqual(s.leiste,[0]);
A.equal(v.leiste[6]+v.leiste[7],'by');
s=stand(v,[{t:'c',r:0},...x(2,F(2,11))]);A.deepEqual(s.leiste,[1]);A.equal(s.x[1].length,1);
s=stand(v,x(0,1));A.equal(s.x[0].length,2); // rote 3 -> rote 4
v=V.bonusb;s=stand(v,[...x(1,F(1,11)),...x(2,F(2,9))]);A.deepEqual(s.wahl,[0,3]);A(!s.ende);
s=stand(v,[...x(1,F(1,11)),...x(2,F(2,9)),{t:'w',r:3}]);A.equal(s.x[3].length,2);A.equal(s.wahl,null);
s=stand(v,[...x(1,F(1,7)),...x(3,F(3,7))]);A.deepEqual(s.zahl,[1,2,1,2]);
s=stand(v,[...x(1,F(1,3)),...x(2,F(2,5)),{t:'m'}]);A.equal(s.total,2);
s=stand(v,[...x(0,4),...x(3,F(3,4))]);A.equal(s.total,15);
v=V.xchange;s=stand(v,[{t:'e',i:2}]);A(tippeTausch(v,s,1).nein);A.equal(tippeTausch(v,s,3).t,'e');
console.log('Neue Varianten ok');
const {ANLEITUNG}=require('../docs/anleitung.js');for(const [k,w] of Object.entries(V))A(ANLEITUNG[w.gruppe||k],'Anleitung fehlt: '+k);
console.log('Anleitungen vollständig');
