// Round 2: player body 2x with a white+green outline ring so the thief
// is findable at 192px; wary carries the near-miss decay state.
export function makePlayer(x,y){
  return {x,y,r:22,sneak:false,carrying:0,banked:0,caught:0,wary:76,waryTimer:3.4};
}
