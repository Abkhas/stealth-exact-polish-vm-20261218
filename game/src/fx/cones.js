// Round 58: dark deep-green floor, so the hero cone goes wider,
// longer and fully saturated red with a white-hot rim. One fan owns
// the glance; amber bees and the smoke curtain read against green.
export const CONE_HALF_ANGLE=0.48; // r58 wider hero fan
export const CONE_RANGE=218; // r58 longer hero fan
export const FLOOR_TONES=['#0c281a','#030d07']; // r58 dark floor
export function heroConeIdx(wardens){let bi=0;wardens.forEach((w,i)=>{if(w.suspicion>wardens[bi].suspicion)bi=i;});return bi;}
export function coneColor(seen){
  return seen?'rgba(235,0,32,.84)':'rgba(240,42,12,.78)'; // r58 saturated
}
export function coneEdge(seen){
  return seen?'#ff1740':'#ff3b1f'; // r58 hot edge
}
