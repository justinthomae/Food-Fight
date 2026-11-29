// Player-name filter, shared by the game and its tests; supabase/migrations/*_ff_safety.sql has the same list.
// Names other players see (rooms, leaderboards, friends) go through FFNames.show(); a name that's a slur or
// strong profanity shows as "Cook". Matching is on a normalised name (lower case, accents and look-alike digits
// folded, punctuation and spaces dropped, letters allowed to repeat), so "F.U.U.C.K" and "fvck" style
// spellings are caught. Short or common words with innocent uses (ass, hell, dick, cock, sex, cum) are left out
// on purpose so names like Cassidy, Dickens or Hancock aren't flagged.
(function(root){
  'use strict';
  // anywhere in the name, even run together with other words
  const TERMS=['fuck','fuk','fvck','shit','cunt','nigger','nigga','faggot','fagot','retard','whore','slut','bitch',
    'cocksucker','pussy','vagina','nazi','hitler','kike','chink','gook','wetback','tranny','twat','jizz',
    'cumshot','porn','asshole','motherf','killyourself','beaner','molest','blowjob','handjob','dildo','titties',
    'nipple','orgasm'];
  // only as a word of their own, because they hide inside innocent words (grape, spicy, torpedo, therapist,
  // swanky, thorny, princess t...)
  const WORDS=['rape','spic','homo','paki','pedo','dyke','wank','tits','boner','horny','incest','penis','slave','kys','rapist'];
  // innocent words that contain a term above, removed before checking
  const ALLOW=['shiitake','shitake','scunthorpe','therapist','matsushita','pushit'];
  const LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'i','+':'t'};
  function norm(s){
    s=String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    s=s.replace(/[0134578@$!|+9]/g,ch=>LEET[ch]||ch);
    return s.replace(/[^a-z]/g,'');
  }
  // each letter may repeat ("fuuuck"), so the pattern for "nigger" still needs two g's (Niger is fine)
  const pat=t=>t.split('').map(ch=>ch+'+').join('');
  const RX=new RegExp(TERMS.map(pat).join('|')),RXW=new RegExp('^(?:'+WORDS.map(pat).join('|')+')s*$');
  // words: split on spaces/punctuation and on camelCase ("BigRapeGuy" -> big, rape, guy)
  const words=name=>String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/([a-z])([A-Z])/g,'$1 $2').split(/[^A-Za-z0-9@$!|+]+/).map(norm).filter(Boolean);
  const bad=name=>RX.test(ALLOW.reduce((n,a)=>n.split(a).join(''),norm(name)))||words(name).some(w=>RXW.test(w));
  const show=(name,fallback)=>bad(name)?(fallback||'Cook'):String(name==null?'':name);
  root.FFNames={TERMS,WORDS,ALLOW,norm,bad,show};
})(typeof window!=='undefined'?window:globalThis);
