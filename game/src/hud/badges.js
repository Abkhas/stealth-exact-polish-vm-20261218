// Round 2: scene badges carry the WARY decay % and timer, not just a
// label, so near-miss recovery is visible where the player stands.
export function sceneBadge(shot){
  if(shot===2) return {text:'SEEN — BREAK THE LINE',fill:'#4a1118',col:'#ffb3ba'};
  if(shot===3) return {text:'WARY 45% · cools in 2.4s · CLATTER',fill:'#173d22',col:'#a9f2ae'};
  return {text:'NEAR MISS · WARY 76% · cools in 3.4s',fill:'#173d22',col:'#a9f2ae'};
}
