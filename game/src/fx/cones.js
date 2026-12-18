// Round 80: cone owns the glance (R79 verdict: proof registered,
// binding tax = crowded playfield, cones hard to find). Fan goes
// wider and longer, fill near-opaque saturated red; cover overlays
// shrink so nothing competes with the fan at thumbnail size.
export const CONE_HALF_ANGLE=0.58; // r80 wider fan
export const CONE_RANGE=252; // r80 longer fan
export const FLOOR_TONES=['#0c281a','#030d07']; // r58 dark floor
export function heroConeIdx(wardens){let bi=0;wardens.forEach((w,i)=>{if(w.suspicion>wardens[bi].suspicion)bi=i;});return bi;}
export function coneColor(seen){
  return seen?'rgba(235,0,32,.94)':'rgba(242,36,8,.90)'; // r80 near-opaque
}
export function coneEdge(seen){
  return seen?'#ff1740':'#ff2d12'; // r80 hot edge
}
