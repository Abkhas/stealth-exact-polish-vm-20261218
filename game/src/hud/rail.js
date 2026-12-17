// Round 2: decluttered rail. Giant scale counter, one state line,
// WARY decay, forecast, warden roster with timers. No micro-text rows.
export const RAIL={x:836,w:184,title:'BELLWATCH',scale:'384',scaleSub:'LEVELS · 12×32',
  medals:'1,152 MEDALS · 20 KINDS'};
export function railWardenLine(w){return `${w.trait||''} ${Math.round(w.suspicion)}%` ;}
export function railWardenState(w){return `${w.state} · ${w.timer.toFixed(1)}s`;}
