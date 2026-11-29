// Friday Night Food Fight: the weekly tournament schedule. Every Saturday 02:00-04:00 UTC (Friday 7-9 pm in
// Alberta, shown in each player's own time). Tournament rooms have 5-digit codes 8WWSS (WW = week, SS = room 01-40)
// so they never clash with ordinary 3-digit rooms. Results and points come from the server (ff_tourney_board).
(function(root){
  'use strict';
  const WEEK=7*864e5,LEN=2*36e5,ROOM_SIZE=4,SHARDS=40;
  const ANCHOR=Date.UTC(2026,0,3,2);   // a Saturday, 02:00 UTC
  function at(now){
    now=now==null?Date.now():+now;
    const k=Math.floor((now-ANCHOR)/WEEK),start=ANCHOR+k*WEEK,end=start+LEN,live=now>=start&&now<end;
    return {live,start,end,next:live?start:start+WEEK,week:((k%100)+100)%100,left:live?end-now:start+WEEK-now};
  }
  const code=(week,shard)=>'8'+String(week).padStart(2,'0')+String(shard).padStart(2,'0');
  const isCode=c=>/^8\d{4}$/.test(String(c||''));
  const mid=week=>'T'+String(week).padStart(2,'0')+'-'+Math.random().toString(36).slice(2,9);
  root.FFTourney={at,code,isCode,mid,ROOM_SIZE,SHARDS,LEN};
})(typeof window!=='undefined'?window:globalThis);
