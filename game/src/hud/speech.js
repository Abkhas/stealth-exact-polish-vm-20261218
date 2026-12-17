// Round 2: smaller speech bubble, tucked to the warden, off the
// playfield centre so it never covers cones or the player.
export function speechLine(shot){
  return shot===2?'Come out of the casks!':'Who is by the ledgers?';
}
export const SPEECH={w:150,h:24,font:12};
