export function alarmOf(ws){return Math.round(Math.max(...ws.map(w=>w.suspicion)))}
// r30 near-miss alarm counter: how close the loudest warden came,
// where it cools to in shade, and how many alarm bells have rung.
// Surfaced ON the board (WRONGFOOT near-miss + alarm counter tell).
export function nearMissCounter(ws,shot){
 const from=Math.round(Math.max(...ws.map(w=>w.suspicion)));
 const to=shot===2?9:18;
 const rung=from>=90?3:from>=40?2:from>=20?1:0;
 return {from,to,rung,of:3,
  line:`NEAR-MISS ${from}%\u2192${to}% \u00b7 ALARM ${rung}/3 BELLS`};
}
