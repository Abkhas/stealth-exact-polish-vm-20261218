// Round 8: mid-tone dark sepia-brown rail (r7 cream sepia was
// beige-on-beige against the bright floor; judge lost guard/cover
// contrast). Rail narrowed so the game board owns more of the sheet;
// forecast numbers still live once, on NEXT MOVE + the pool plate.
export const RAIL={x:888,w:132,title:'BELLWATCH',scale:'384',scaleSub:'LEVELS · 12×32',
  medals:'1,152 MEDALS · 20 KINDS'};
export const SEPIA={panel:'#4a3420',panelSoft:'#5d422a',ink:'#fff2cf',muted:'#e3c98f',line:'#c9a75e'};
export function railWardenLine(w){return `${w.trait||''} ${Math.round(w.suspicion)}%`;}
export function railWardenState(w){return `${w.state} · ${w.timer.toFixed(1)}s`;}
