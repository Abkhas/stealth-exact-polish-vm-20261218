// Round 2: saturated, narrower cones. Lower wash alpha, stronger hue,
// white edge drawn by the renderer so the cone reads at 192px without
// swallowing the room.
export const CONE_HALF_ANGLE=0.30;
export const CONE_RANGE=205;
export function coneColor(seen){
  return seen?'rgba(255,38,52,.46)':'rgba(255,158,32,.34)';
}
export function coneEdge(seen){
  return seen?'rgba(255,235,238,.98)':'rgba(255,246,220,.95)';
}
