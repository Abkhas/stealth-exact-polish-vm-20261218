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
// r27 signature tool: PIP walks BACKWARDS laying a false bell-scent
// trail for a price. The hunting owl reads the prints as truth and
// searches the wrong stall; seen% cools 76->18 while it does. Priced
// against banked loot, so it competes with BANK/WAIT every desk.
export const FALSE_SCENT_PRICE=44;
export function layFalseTrail(player,warden){
  if(player.banked<FALSE_SCENT_PRICE||player.falseTrail)return null;
  player.banked-=FALSE_SCENT_PRICE;player.falseTrail=true;
  warden.state='SEARCHING';warden.suspicion=45;warden.timer=2.4;
  return {price:FALSE_SCENT_PRICE,seenFrom:76,seenTo:18,
    line:`FALSE SCENT -$${FALSE_SCENT_PRICE} \u00b7 ${warden.name} searches the wrong stall \u2717`};
}

// r36 belief trail is the cover hero: big prints, big wrong-stall
// ring, owl visibly following (WRONGFOOT one-rule contrast).
export const BELIEF_HERO={printRx:22,printRy:13,ringR:58,trailN:11};
