// Round 2: suspicion also drives the countdown chip and the WARY
// near-miss decay, so the sheet can show prediction instead of state.
export function updateSuspicion(w,vis,dt,lit){
  w.suspicion=Math.max(0,Math.min(100,w.suspicion+(vis>0?vis*(lit?55:34)*dt:-9*dt)));
  w.state=w.suspicion>=100?'SEEN':w.suspicion>55?'HUNTING':w.suspicion>8?'SEARCHING':'WARY';
  w.timer=Math.max(0.4,(w.timer??3.2)-dt);
  if(w.timer<=0.41) w.timer=w.state==='SEEN'?1.2:w.state==='HUNTING'?2.0:3.2;
  w.wary=w.state==='WARY'||w.state==='SEARCHING'?Math.round(w.suspicion):0;
  return w;
}
export function waryLabel(pct,timer){
  return `NEAR MISS cools ${Math.round(pct)}%→18% · ${timer.toFixed(1)}s`;
}
