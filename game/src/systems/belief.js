// Round 15: BELIEF mechanic on the board (WRONGFOOT leg binding r14:
// judge wants tracks/belief depth, not more HUD). PIP's bell leaves a
// scent trail the owls read as truth: the hunting owl follows the
// dotted bell-scent prints to a WRONG spot and searches there, while
// PIP is visibly elsewhere. Belief is drawn, not just written.
export function scentTrail(from,to,n=11){
  // Quadratic path PIP -> false spot, bowed away from the straight
  // line so the prints read as a walked route, not a HUD arrow.
  const cx=(from.x+to.x)/2+(to.y-from.y)*.28;
  const cy=(from.y+to.y)/2-(to.x-from.x)*.28;
  const pts=[];
  for(let i=0;i<n;i++){const u=i/(n-1),v=1-u;
    pts.push({x:v*v*from.x+2*v*u*cx+u*u*to.x,
              y:v*v*from.y+2*v*u*cy+u*u*to.y,u});}
  return pts;
}
export function beliefSpot(shot,player,cw,ch){
  // Where the owl BELIEVES PIP is. Shot1: an empty stall two rooms
  // off. Shot4: the tossed cork. Shot2 SEEN: belief is true, no lie.
  if(shot===2)return null;
  if(shot===4)return{x:player.x+cw*1.9,y:player.y-ch*1.17,label:'the cork'};
  return{x:player.x-cw*1.07,y:player.y-ch*1.0,label:'wrong stall'};
}
export function beliefLine(w,spot){
  return `${w.name} follows your bell-scent \u2192 ${spot?spot.label:'you'}`;
}
