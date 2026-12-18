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
export const FLOOR_TONES=['#c9dee3','#b7d0d8']; // r36 snow-cold bright floor (WRONGFOOT contrast class)
export function heroConeIdx(wardens){let bi=0;wardens.forEach((w,i)=>{if(w.suspicion>wardens[bi].suspicion)bi=i;});return bi;}
export function coneColor(seen){
  return seen?'rgba(200,0,32,.50)':'rgba(214,32,24,.44)'; // r36 darker saturated cone on snow floor
}
export function coneEdge(seen){
  return seen?'#c4001e':'#d81e14'; // r36
}
