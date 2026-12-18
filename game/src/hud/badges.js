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
  const decision='FALSE COMB -$44 · BANK safe · WAIT cools';
  if(shot===2) return {text:'STUNG — BREAK THE SWARM',decision,fill:'#4a1118',col:'#ffb3ba'};
  if(shot===4) return {text:'TOLL THINKS SMOKER WAS PIP ✗',decision,fill:'#241a10',col:'#a9f2ae'};
  if(shot===3) return {text:'WAIT IN SMOKE — QUEEN COOLS',decision,fill:'#173d22',col:'#a9f2ae'}; // r37 grade/meta -> gameplay
  return {text:'QUEEN BELIEVES THE FALSE COMB ✗',decision,fill:'#241a10',col:'#a9f2ae'}; // r30 footprint belief headline
}

// r37 badge+planner ONE line (sheet crowd subtract): belief/state +
// cools arc + priced option in a single 46px plate, no second row.
// r41 ONE planner sentence chalked in-world on the floor per shot:
// the decision in plain words, no plate, no numbers (r40 subtract kept).
export function plannerSentence(shot){ // r48 INKPAW tell: planner WITH timer, board-scale on badge line 2
  if(shot===2) return 'Break 1.2s \u2192 bank $180.';
  if(shot===3) return 'Cool 2.8s \u2192 carry $360.';
  if(shot===4) return 'Cork -$44 \u2192 bank $180.';
  return 'Wait 2.0s \u2192 bank $180.';
}
export const PLANNER_SCALE='384 LEVELS \u00b7 4 WARDENS'; // r48 roster scale riding the planner line
export function badgeLine(shot){
  if(shot===2) return 'STUNG \u2014 BREAK THE SWARM'; // r40 badge one clause, numbers subtracted
  if(shot===3) return 'WAIT IN SMOKE \u2014 QUEEN COOLS'; // r40 one clause; count signs carry breadth
  if(shot===4) return 'NEAR-MISS \u2014 THE HIVE COOLS'; // r40 one clause
  return 'QUEEN BELIEVES THE FALSE COMB \u2717'; // r38 belief only; WAIT/BANK/CARRY priced on planks
}
