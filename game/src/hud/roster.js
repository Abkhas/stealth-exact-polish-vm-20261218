// Round 20: breadth at BOARD scale — giant almanac strip under the
// board + roster chips on the board (r19 rail-only text was invisible
// at 384px shrink and read as cramped blue-on-blue density).
export const ALMANAC_COUNTS=['12 DISTRICTS','4 WARDENS','4 TRICKS','20 COVER','1,152 MEDALS'];
export const ALMANAC_GIANT=[['384','LEVELS'],['1,152','MEDALS'],['20','COVER'],['12','DISTRICTS'],['4','WARDENS'],['4','TRICKS']];
export function rosterLine(w){return `${w.name} ${Math.round(w.suspicion)}%`;}
export function rosterState(w){return `${w.state} \u00b7 ${w.timer.toFixed(1)}s`;}
export const rosterPanel={id:'roster',drawnBy:'board-chips+almanac-strip'};
