// Round 3: the tide-shade is a real moving cover band, not a label.
// shadeBand(t) gives its animated position across the board; the
// forecast drives the numbered NEXT MOVE panel: when shade arrives,
// how long it stays safe, exact seen% before and after waiting.
export function shadeBand(t,boardW=826){
  const cycle=14,ph=(((t+3.15)%cycle)+cycle)%cycle; // cover: band edge just short of player, arrives in 1.6s
  const x=-260+(ph/cycle)*(boardW+520); // sweeps left to right
  return {x,width:230,phase:ph,inside:(px)=>px>x&&px<x+230};
}
export function forecast(t){
  const ph=(((t+11.6)%14)+14)%14; // cover moment: shade arrives in 1.6s
  if(ph<5) return {label:'BELL MASKS',left:5-ph,shadeIn:0,safeFor:5-ph,seenNow:76,seenAfter:12};
  return {label:'SHADE IN',left:14-ph,shadeIn:14-ph,safeFor:4.2,seenNow:76,seenAfter:9};
}
export function nextMoveOptions(t){
  const f=forecast(t);
  return [
    {n:1,label:'BANK $180',detail:'\u2192 safe, banked now · bell +15% search',tone:'gold'},
    {n:2,label:'CARRY $360',detail:'\u2192 $360 if out · $0 carried if caught',tone:'green'},
    {n:3,label:`WAIT shade in ${f.shadeIn.toFixed(1)}s`,detail:`\u2192 seen ${f.seenNow}%\u2192${f.seenAfter}% · safe ${f.safeFor.toFixed(1)}s`,tone:'cyan'},
  ];
}
