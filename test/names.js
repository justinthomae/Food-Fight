// Player-name filter (js/names.js). Usage: node test/names.js
require('../js/names.js');const N=globalThis.FFNames;
let fails=0;const check=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const bad=['fuck','F.U.U.C.K','fvck you','sh1tlord','n1gg3r','BigRapeGuy','rape','Nazi','kys','A$$hole','b!tch','Spic','tits','rapist','Pénis','Fuck Shiitake'];
const ok=['Cassidy','Hancock','Dickens','Grapes','GrapeKing','SpicyChef','Torpedo','Therapist','Swanky','Thorny','PrincessTina','Niger','Peacock',
  'Justin','Sprinkles','Bun','Cook','Hitch','Homer','Pakora','Shiitake','Shitake','Zoë','José','Scunthorpe','Assassin','Classy','Hello','Sussex'];
const missed=bad.filter(n=>!N.bad(n)),wrong=ok.filter(n=>N.bad(n));
check(!missed.length,'catches '+bad.length+' bad names, including look-alike spellings'+(missed.length?' (missed: '+missed.join(', ')+')':''));
check(!wrong.length,'leaves '+ok.length+' ordinary names alone'+(wrong.length?' (flagged: '+wrong.join(', ')+')':''));
check(N.show('fuck')==='Cook'&&N.show('Sam')==='Sam'&&N.show('fuck','Player')==='Player','show() swaps a bad name for a stand-in');
console.log(fails?fails+' failed':'all name checks passed');process.exitCode=fails?1:0;
