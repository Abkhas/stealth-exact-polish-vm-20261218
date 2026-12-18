// Round 21: actors shrink (r38->29) so cones/cover/exit own the cover.
// Round 10: signature character — PIP the bell-mouse: big round ears,
// long tail, green cloak, gold bell at the neck, ledger satchel.
// Silhouette reads at 192px against the owl wardens.
export const PLAYER_IDENTITY='PIP the bell-mouse';
export function makePlayer(x,y){
  return {x,y,r:29,name:'PIP',species:'bell-mouse',sneak:false,carrying:0,banked:0,caught:0,wary:76,waryTimer:3.4};
}
