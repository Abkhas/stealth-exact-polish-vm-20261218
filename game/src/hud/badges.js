// r18: belief headline in plain words on cover (WRONGFOOT tell), cools arc in intent line.
// Round 14: plate fill dark ink-brown, not green (green-on-green parse).
// Round 3: near-miss badge shows the full cool-down arc 76%->18%
// with timer, matching the internal champion's clearest tell.
// r32 ONE floating plate per shot (WRONGFOOT readability): cover +
// SEEN carry the belief badge, alarm-recovery carries the near-miss
// counter instead — never badge AND counter stacked on one board.
export function hudPlate(shot){return shot===4?'counter':'badge';}
// r34 ONE planner/cools line merged into the single plate (NEXT MOVE
// strip retired): priced options + cools arc read in one place.
export function plannerLine(shot){
  if(shot===2) return 'NEXT: BREAK LINE \u2192 seen 100%\u21929% \u00b7 BANK $180 safe';
  if(shot===4) return 'NEXT: WAIT cools 45%\u219218% \u00b7 BANK $180 safe \u00b7 CARRY $360';
  if(shot===3) return 'NEXT: WAIT 48%\u219218% \u00b7 BANK $180 safe \u00b7 CARRY $360'; // r37 third gameplay state
  return 'NEXT: BANK $180 safe \u00b7 WAIT 76%\u219218% \u00b7 CARRY $0';
}
export function sceneBadge(shot){
  // r28 decision OFF the badge: priced on the trail tag itself,
  // cools in the top glyph pill; badge is one belief line only
  const decision='FALSE SCENT -$44 · BANK safe · WAIT cools';
  if(shot===2) return {text:'SEEN — BREAK THE LINE',decision,fill:'#4a1118',col:'#ffb3ba'};
  if(shot===4) return {text:'TOLL THINKS CORK WAS PIP ✗',decision,fill:'#241a10',col:'#a9f2ae'};
  if(shot===3) return {text:'WAIT IN SHADE — MARA COOLS',decision,fill:'#173d22',col:'#a9f2ae'}; // r37 grade/meta -> gameplay
  return {text:'MARA BELIEVES THE PRINTS ✗',decision,fill:'#241a10',col:'#a9f2ae'}; // r30 footprint belief headline
}

// r37 badge+planner ONE line (sheet crowd subtract): belief/state +
// cools arc + priced option in a single 46px plate, no second row.
export function badgeLine(shot){
  if(shot===2) return 'SEEN — BREAK THE LINE \u00b7 seen 100%\u21929% \u00b7 BANK $180';
  if(shot===3) return 'WAIT IN SHADE \u00b7 MARA cools 48%\u219218% \u00b7 BANK $180'; // r39 count signs on shot3 canal, priced option back on badge
  if(shot===4) return 'NEAR-MISS 45%\u219218% \u00b7 ALARM 2/3 BELLS \u00b7 BANK $180';
  return 'MARA BELIEVES THE PRINTS \u2717'; // r38 belief only; WAIT/BANK/CARRY priced on planks
}
