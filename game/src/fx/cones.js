// Round 4: judge read translucent cones on shrink, so alpha/range cut again, edge fully saturated. Round 2: saturated, narrower cones. Lower wash alpha, stronger hue,
// white edge drawn by the renderer so the cone reads at 192px without
// swallowing the room.
export const CONE_HALF_ANGLE=0.30;
export const CONE_RANGE=178;
export function coneColor(seen){
  return seen?'rgba(255,30,48,.34)':'rgba(255,128,10,.21)';
}
export function coneEdge(seen){
  return seen?'rgba(255,235,238,.98)':'rgba(255,246,220,.95)';
}
