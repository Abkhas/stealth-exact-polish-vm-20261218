// Round 14: cone wash alpha up again (.42/.54) over the teal shade
// band + cream floor — danger wedge must out-shout cover at shrink.
// Round 11: cone contrast UP — saturated orange/red wash + saturated
// edge over a dark outline, so the danger wedge reads at shrink on the
// cream floor (r10 judge: cones/cover/exit not clear at shrink).
// Round 4 alpha/range cut kept the wedge narrow; hue now carries it.
export const CONE_HALF_ANGLE=0.34; // r29 wider red fan
export const CONE_RANGE=178;
// r33 floor/cone contrast: pale desaturated slate floor (WRONGFOOT snow-
// board readability) so one hero red fan owns the cover; other owls'
// cones fade to thin wedges instead of overlapping red noise.
export const FLOOR_TONES=['#8fb0b2','#7ea3a8'];
export function heroConeIdx(wardens){let bi=0;wardens.forEach((w,i)=>{if(w.suspicion>wardens[bi].suspicion)bi=i;});return bi;}
export function coneColor(seen){
  return seen?'rgba(255,24,48,.44)':'rgba(255,60,50,.36)'; // r30 soft red vision fan, feathered edge
}
export function coneEdge(seen){
  return seen?'#ff1740':'#ff2e2e';
}
