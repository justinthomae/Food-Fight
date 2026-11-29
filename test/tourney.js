// Friday Night Food Fight schedule (js/tourney.js). Usage: node test/tourney.js
require('../js/tourney.js');const T=globalThis.FFTourney;
let fails=0;const check=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const t=s=>Date.parse(s);
let w=T.at(t('2026-12-05T02:30:00Z'));check(w.live&&w.start===t('2026-12-05T02:00:00Z')&&w.left===90*6e4,'live Saturday 02:30 UTC (Friday 7:30 pm in Alberta)');
w=T.at(t('2026-12-05T04:00:00Z'));check(!w.live&&w.next===t('2026-12-12T02:00:00Z'),'over at 04:00 UTC; next one a week later');
w=T.at(t('2026-12-04T12:00:00Z'));check(!w.live&&w.next===t('2026-12-05T02:00:00Z'),'Friday daytime: next one is that evening');
check(T.at(t('2026-12-05T02:10:00Z')).week===T.at(t('2026-12-05T03:50:00Z')).week&&T.at(t('2026-12-12T02:10:00Z')).week!==T.at(t('2026-12-05T02:10:00Z')).week,'one week number per night');
const c=T.code(T.at(t('2026-12-05T02:10:00Z')).week,7);check(/^8\d{4}$/.test(c)&&T.isCode(c)&&!T.isCode('123')&&!T.isCode('81234x'),'tournament rooms use 5-digit codes starting 8 ('+c+')');
check(/^T\d\d-/.test(T.mid(3)),'tournament matches are marked for the server');
console.log(fails?fails+' failed':'all tourney checks passed');process.exitCode=fails?1:0;
