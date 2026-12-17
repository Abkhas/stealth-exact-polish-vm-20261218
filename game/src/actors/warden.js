// Round 2: every warden carries a legible countdown chip in scene:
// name, state, suspicion %, and seconds to the next patrol turn or
// search decay. Bigger body radius so the outline reads at 192px.
export function makeWarden(name,x,y,wps){
  return {name,x,y,wps,suspicion:0,state:'ON ROUNDS',timer:3.2,angle:0,r:21,wary:0};
}
export function wardenChip(w){
  const verb=w.state==='SEEN'?'catches in':w.state==='HUNTING'?'looks away in':
    w.state==='SEARCHING'?'forgets in':'turns in';
  return `${w.name} ${w.state} ${Math.round(w.suspicion)}% · ${verb} ${w.timer.toFixed(1)}s`;
}
