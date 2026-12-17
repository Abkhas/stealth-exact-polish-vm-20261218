// Round 11: cone contrast UP — saturated orange/red wash + saturated
// edge over a dark outline, so the danger wedge reads at shrink on the
// cream floor (r10 judge: cones/cover/exit not clear at shrink).
// Round 4 alpha/range cut kept the wedge narrow; hue now carries it.
export const CONE_HALF_ANGLE=0.30;
export const CONE_RANGE=178;
export function coneColor(seen){
  return seen?'rgba(255,30,48,.46)':'rgba(255,110,0,.32)';
}
export function coneEdge(seen){
  return seen?'#ff2e3e':'#ff7a00';
}
