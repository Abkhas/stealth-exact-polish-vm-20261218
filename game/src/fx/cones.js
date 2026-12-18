// Round 80: cone owns the glance (R79 verdict: proof registered,
// binding tax = crowded playfield, cones hard to find). Fan goes
// wider and longer, fill near-opaque saturated red; cover overlays
// shrink so nothing competes with the fan at thumbnail size.
export const CONE_HALF_ANGLE=0.48; // r81 revert r79 fan
export const CONE_RANGE=218; // r81 revert r79 fan
export const FLOOR_TONES=['#0c281a','#030d07']; // r58 dark floor
export function heroConeIdx(wardens){let bi=0;wardens.forEach((w,i)=>{if(w.suspicion>wardens[bi].suspicion)bi=i;});return bi;}
export function coneColor(seen){
  return seen?'rgba(235,0,32,.84)':'rgba(240,42,12,.78)'; // r81 revert
}
export function coneEdge(seen){
  return seen?'#ff1740':'#ff3b1f'; // r81 revert
}
