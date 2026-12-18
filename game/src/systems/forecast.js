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
// Round 7: wind-like shade drift forecast, shown on the pool plate so
// the cover re-plans like VM55 steam: which way the shade turns, when.
export function shadeDrift(t){
  const turnsIn=(((46.2-t)%7)+7)%7; // cover moment: turns east in 3.4s
  return {dir:'east',turnsIn,plan:`plan: shade turns east in ${turnsIn.toFixed(1)}s`};
}
// r41 wind moves the cover visibly: mist ribbons + leaves stream
// east with the shade band, ghost pools trail where cover just was.
export function windCover(t){
  const drift=shadeDrift(t);
  return {dir:drift.dir,ribbons:4,leaves:9,ghosts:2,plan:drift.plan};}
export function nextMoveOptions(t){
  const f=forecast(t);
  return [
    {n:1,label:'BANK $180',detail:'safe +15%',tone:'gold'},
    {n:2,label:'CARRY $360',detail:'caught $0',tone:'green'},
    {n:3,label:`WAIT ${f.shadeIn.toFixed(1)}s`,detail:`${f.seenNow}%\u2192${f.seenAfter}%`,tone:'cyan'},
  ];
}
// r52 DYNAMIC COVER shown as a system: the moving shade has an
// arrival timer, a safe window and a quantified seen% drop, all
// painted in-scene (band pill + planner dock), INKPAW/VM55 tell.
export function dynamicCover(t){
  const f=forecast(t),d=shadeDrift(t);
  return {dir:d.dir,arrives:f.shadeIn,safeFor:f.safeFor,
    seenNow:f.seenNow,seenAfter:f.seenAfter,turnsIn:d.turnsIn,
    label:`SHADE \u2192 ${f.shadeIn.toFixed(1)}s`,
    detail:`${f.seenNow}%→${f.seenAfter}% · SAFE ${f.safeFor.toFixed(1)}s`};
}
