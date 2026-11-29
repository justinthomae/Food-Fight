// Seasonal kitchen window (js/cuisines.js). Usage: node test/season.js
globalThis.window=globalThis;require('../js/cuisines.js');const C=globalThis.FFCuisines;
let fails=0;const check=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const d=(m,day)=>new Date(2026,m,day,12);
check(!C.seasonOpen('holiday',d(10,30)),'closed on Nov 30');
check(C.seasonOpen('holiday',d(11,1))&&C.seasonOpen('holiday',d(11,25))&&C.seasonOpen('holiday',d(11,31)),'open Dec 1 to Dec 31');
check(C.seasonOpen('holiday',d(0,1))&&C.seasonOpen('holiday',d(0,6)),'still open to Jan 6');
check(!C.seasonOpen('holiday',d(0,7))&&!C.seasonOpen('holiday',d(6,4)),'closed from Jan 7 and in summer');
check(C.seasonOpen('american',d(6,4)),'year-round kitchens are always open');
check(C.CUISINES.holiday.foods.length===5&&C.CUISINE_ORDER.includes('holiday'),'Holiday Bakery has five foods and is listed');
console.log(fails?fails+' failed':'all season checks passed');process.exitCode=fails?1:0;
