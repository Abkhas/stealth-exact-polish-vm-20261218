// r18: belief headline in plain words on cover (WRONGFOOT tell), cools arc in intent line.
// Round 14: plate fill dark ink-brown, not green (green-on-green parse).
// Round 3: near-miss badge shows the full cool-down arc 76%->18%
// with timer, matching the internal champion's clearest tell.
// r32 ONE floating plate per shot (WRONGFOOT readability): cover +
// SEEN carry the belief badge, alarm-recovery carries the near-miss
// counter instead — never badge AND counter stacked on one board.
export function hudPlate(shot){return shot===4?'counter':'badge';}
export function sceneBadge(shot){
  // r28 decision OFF the badge: priced on the trail tag itself,
  // cools in the top glyph pill; badge is one belief line only
  const decision='FALSE SCENT -$44 · BANK safe · WAIT cools';
  if(shot===2) return {text:'SEEN — BREAK THE LINE',decision,fill:'#4a1118',col:'#ffb3ba'};
  if(shot===4) return {text:'TOLL THINKS CORK WAS PIP ✗',decision,fill:'#241a10',col:'#a9f2ae'};
  return {text:'MARA BELIEVES THE PRINTS ✗',decision,fill:'#241a10',col:'#a9f2ae'}; // r30 footprint belief headline
}
