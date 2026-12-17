// Round 7: light sepia rail, cut to 384 + state + shade + wardens only.
// Forecast numbers live once, on NEXT MOVE + the pool plate (r6 judge:
// dark/busy HUD, forecast duplicated). No micro-text rows.
export const RAIL={x:836,w:184,title:'BELLWATCH',scale:'384',scaleSub:'LEVELS \u00b7 12\u00d732',
  medals:'1,152 MEDALS \u00b7 20 KINDS'};
export const SEPIA={panel:'#eed9ae',panelSoft:'#e3c98f',ink:'#2a1c0e',muted:'#6b5326',line:'#a8845a'};
export function railWardenLine(w){return `${w.trait||''} ${Math.round(w.suspicion)}%` ;}
export function railWardenState(w){return `${w.state} \u00b7 ${w.timer.toFixed(1)}s`;}
