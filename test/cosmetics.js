// Board backgrounds and achievements (js/cosmetics.js). Usage: node test/cosmetics.js
const store={};globalThis.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)}};
require('../js/cosmetics.js');const C=globalThis.FFCosmetics;
let fails=0;const check=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
C._reset();
const b=k=>C.BOARDS.find(x=>x.key===k);
check(C.boardOpen(b('classic'),1)&&!C.boardOpen(b('gingham'),2)&&C.boardOpen(b('gingham'),3),'level boards open at their level');
check(!C.boardOpen(b('gold'),40),'achievement boards need the achievement, not a level');
let f=C.record({won:true,mode:'classic',classic:true,maxChain:2,trash:10});
check(f.map(a=>a.key).join()==='firstwin','a first win earns First taste');
check(C.record({won:false,mode:'classic',classic:true,maxChain:4,trash:0}).some(a=>a.key==='chain4')&&C.boardOpen(b('sizzle'),1),'a 4-chain earns Chain gang and the Hot griddle board');
check(C.record({won:false,mode:'stack',classic:false,maxChain:9}).length===0&&C.stats.maxChain===4,'chains outside Classic don\'t count for Chain gang');
for(let i=0;i<4;i++)C.record({won:false,mode:['shot','slurp','buffet','order'][i],trash:10});
check(C.earned('modes6')&&C.boardOpen(b('court'),1),'six different modes earn Food court regular');
check(C.earned('trash50')===true,'50 trash cleared earns Clean plate club');
check(C.record({won:true,hard:true,mode:'classic'}).some(a=>a.key==='hardwin')&&C.boardOpen(b('gold'),1),'a Hard win earns Head chef and the Golden plate');
check(C.record({won:true,hard:true,mode:'classic'}).length===0,'achievements are earned once');
check(JSON.parse(store['ff-stats']).got.hardwin>0,'progress is saved');
console.log(fails?fails+' failed':'all cosmetics checks passed');process.exitCode=fails?1:0;
