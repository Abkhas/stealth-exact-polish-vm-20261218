// Round 2: smaller speech bubble, tucked to the warden, off the
// playfield centre so it never covers cones or the player.
export function speechLine(shot){
  return shot===2?'MARA the Nose: "Ledger ink!"':'MARA the Nose: "I smell ink."';
}
export const SPEECH={w:196,h:26,font:13};
