// Round 3: guard personalities. Each warden has a named trait that
// changes how they hunt, shown in the rail and speech, while the scene
// itself stays clean: full countdown chip only for HUNTING/SEEN, a
// small name+state tag for everyone else. No floating label wall.
export const TRAITS={
  MARA:{trait:'the Nose',line:'MARA the Nose: "I can smell ledger ink."',rule:'smells carried ledgers through walls'},
  TOLL:{trait:'the Bell-Ear',line:'TOLL the Bell-Ear: "That bell was early."',rule:'hears clatter one room farther'},
  VESK:{trait:'the Lantern',line:'VESK the Lantern: "Dark is just unlit."',rule:'relights pinched lamps fast'},
  ODILE:{trait:'the Counter',line:'ODILE the Counter: "One ledger short."',rule:'counts loot, notices a theft'},
};
export function makeWarden(name,x,y,wps){
  return {name,x,y,wps,suspicion:0,state:'ON ROUNDS',timer:3.2,angle:0,r:23,wary:0,
    trait:(TRAITS[name]||{}).trait||'the Watch',rule:(TRAITS[name]||{}).rule||''};
}
export function wardenChip(w){
  const verb=w.state==='SEEN'?'catches in':w.state==='HUNTING'?'looks away in':
    w.state==='SEARCHING'?'forgets in':'turns in';
  return `${w.name} ${w.trait} ${w.state} ${Math.round(w.suspicion)}% · ${verb} ${w.timer.toFixed(1)}s`;
}
export function wardenTag(w){return `${w.name} · ${w.state}`;}
export function chipWorthy(w){return w.state==='HUNTING'||w.state==='SEEN';}
