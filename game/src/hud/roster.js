// Round 19: roster interest % + almanac breadth live in the cover
// rail only (VM55/INKPAW breadth tell) — board stays belief + cold
// floor, no new plates over the play area.
export const ALMANAC_COUNTS=['12 DISTRICTS','4 WARDENS','4 TRICKS','20 COVER','1,152 MEDALS'];
export function rosterLine(w){return `${w.name} ${Math.round(w.suspicion)}%`;}
export function rosterState(w){return `${w.state} · ${w.timer.toFixed(1)}s`;}
export const rosterPanel={id:'roster',drawnBy:'rail'};
