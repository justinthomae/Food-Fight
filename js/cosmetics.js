// Food Fight cosmetics: board backgrounds ("tablecloths") and achievements. Purely looks: nothing here changes
// scores, XP or ratings. Backgrounds unlock by cook level (from the server's XP) or by achievements, which are
// counted on this phone from the games you finish.
(function(root){
  'use strict';
  // well: board colour; grid: the checker on top. Kept dark and low-contrast so food always reads first.
  const BOARDS=[
    {key:'classic',name:'Kitchen night',well:null,grid:null},
    {key:'gingham',name:'Picnic gingham',well:'#2A1519',grid:'rgba(255,120,130,.08)',lv:3},
    {key:'diner',name:'Diner tiles',well:'#111317',grid:'rgba(255,255,255,.065)',lv:6},
    {key:'wood',name:'Butcher block',well:'#23170E',grid:'rgba(255,190,120,.05)',lv:10},
    {key:'neon',name:'Night market',well:'#0E0B23',grid:'rgba(180,100,255,.09)',lv:15},
    {key:'sizzle',name:'Hot griddle',well:'#24100A',grid:'rgba(255,110,40,.08)',ach:'chain4'},
    {key:'court',name:'Food court',well:'#0D1E1C',grid:'rgba(80,220,180,.07)',ach:'modes6'},
    {key:'gold',name:'Golden plate',well:'#1F1A08',grid:'rgba(247,197,72,.1)',ach:'hardwin'},
  ];
  const ACH=[
    {key:'firstwin',name:'First taste',desc:'Win a game'},
    {key:'chain4',name:'Chain gang',desc:'Make a 4-chain in Classic',reward:'sizzle'},
    {key:'trash50',name:'Clean plate club',desc:'Turn 50 trash back into food',n:50,stat:'trash'},
    {key:'modes6',name:'Food court regular',desc:'Finish a game in 6 different modes',n:6,stat:'modes',reward:'court'},
    {key:'hardwin',name:'Head chef',desc:'Win a practice game on Hard',reward:'gold'},
    {key:'onlinewin',name:'Grudge match',desc:'Win an online match'},
    {key:'streak7',name:'Regular',desc:'Play the daily challenge 7 days in a row',n:7,stat:'streak'},
    {key:'games100',name:'Line regular',desc:'Finish 100 games',n:100,stat:'games'},
  ];
  const KEY='ff-stats';
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')||{}}catch(e){return{}}};
  const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  let st=Object.assign({games:0,wins:0,trash:0,maxChain:1,modes:[],hardwin:false,onlinewin:false,streak:0,got:{}},load());
  const value=a=>a.stat==='modes'?st.modes.length:a.stat?(+st[a.stat]||0):0;
  function earned(key){return !!st.got[key]}
  function check(){
    const fresh=[];
    const test={firstwin:st.wins>0,chain4:st.maxChain>=4,trash50:st.trash>=50,modes6:st.modes.length>=6,hardwin:!!st.hardwin,
      onlinewin:!!st.onlinewin,streak7:st.streak>=7,games100:st.games>=100};
    ACH.forEach(a=>{if(test[a.key]&&!st.got[a.key]){st.got[a.key]=Date.now();fresh.push(a)}});
    return fresh;
  }
  // after a finished game: {won, hard, online, mode, maxChain, trash, streak}; returns achievements just earned
  function record(g){
    st.games++;if(g.won)st.wins++;st.trash+=Math.max(0,g.trash|0);
    if(g.classic)st.maxChain=Math.max(st.maxChain,g.maxChain|0);
    if(g.mode&&!st.modes.includes(g.mode))st.modes.push(g.mode);
    if(g.won&&g.hard)st.hardwin=true;if(g.won&&g.online)st.onlinewin=true;
    if(g.streak)st.streak=Math.max(st.streak,g.streak|0);
    const fresh=check();save(st);return fresh;
  }
  function boardOpen(b,level){if(!b)return false;if(b.ach)return earned(b.ach);return !b.lv||(level||1)>=b.lv}
  function lockText(b){if(b.ach){const a=ACH.find(x=>x.key===b.ach);return a?a.name:''}return b.lv?`Lv ${b.lv}`:''}
  root.FFCosmetics={BOARDS,ACH,record,earned,value,boardOpen,lockText,get stats(){return st},
    _reset(v){st=Object.assign({games:0,wins:0,trash:0,maxChain:1,modes:[],hardwin:false,onlinewin:false,streak:0,got:{}},v||{});save(st)}};
})(typeof window!=='undefined'?window:globalThis);
