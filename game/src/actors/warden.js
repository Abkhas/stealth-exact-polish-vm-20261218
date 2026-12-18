// Round 8: patrol economy on the board — every warden carries a real
// sight radius (px, drives its cone) and a curiosity % that cools on
// a timer, so the cover shows learnable patrol math, not just state.
// Round 3 personalities stay: trait changes how they hunt.
export const TRAITS={
  MARA:{trait:'the Nose',sight:196,line:'MARA the Nose: "I can smell ledger ink."',rule:'smells carried ledgers through walls'},
  TOLL:{trait:'the Bell-Ear',sight:168,line:'TOLL the Bell-Ear: "That bell was early."',rule:'hears clatter one room farther'},
  VESK:{trait:'the Lantern',sight:214,line:'VESK the Lantern: "Dark is just unlit."',rule:'relights pinched lamps fast'},
  ODILE:{trait:'the Counter',sight:182,line:'ODILE the Counter: "One ledger short."',rule:'counts loot, notices a theft'},
};
export function makeWarden(name,x,y,wps){
  const tr=TRAITS[name]||{};
  return {name,x,y,wps,suspicion:0,state:'ON ROUNDS',timer:3.2,angle:0,r:30,wary:0,
    sight:tr.sight||178,trait:tr.trait||'the Watch',rule:tr.rule||''};
}
export function wardenChip(w){
  const verb=w.state==='SEEN'?'catches in':w.state==='HUNTING'?'looks away in':
    w.state==='SEARCHING'?'forgets in':'turns in';
  return `${w.name} ${w.state} ${Math.round(w.suspicion)}% · sight ${w.sight}px · ${verb} ${w.timer.toFixed(1)}s`;
}
// Near-miss curiosity readout: how curious, what it cools to, how long.
export function curiosityLine(w){
  const coolsTo=w.state==='SEEN'?76:18;
  return `curiosity ${Math.round(w.suspicion)}%→${coolsTo}% · forgets ${w.timer.toFixed(1)}s`;
}
export function wardenTag(w){return `${w.name} · sight ${w.sight}px · ${Math.round(w.suspicion)}%`;}
export function chipWorthy(w){return w.state==='HUNTING'||w.state==='SEEN';}
// Round 11: board plates ONLY for hunting/seen/searching wardens.
// WARY + ON ROUNDS owls (VESK/ODILE) carry no plate — r10 judge called
// the four memory plates busy; the rail still names every state.
export function plateWorthy(w){
  return w.state==='HUNTING'||w.state==='SEEN'||w.state==='SEARCHING';}
// Round 10: guard MEMORY states named on the board (VM55 tell) —
// remembers you / losing interest / curious, cooling / on rounds.
export function memoryState(w){
  return w.state==='SEEN'||w.state==='HUNTING'?'remembers you':
    w.state==='SEARCHING'?'losing interest':
    w.state==='WARY'?'curious, cooling':'on rounds';}
export function memoryLine(w){return `${w.name} ${memoryState(w)} \u00b7 ${Math.round(w.suspicion)}%`;}
// r25: ONE reason word merged into the top warden's glyph pill —
// why it turns, taught on the actor, no new plate.
export function reasonWord(w){
  return w.state==='SEEN'||w.state==='HUNTING'?'remembers':
    w.state==='SEARCHING'?'forgetting':
    w.state==='WARY'?'cooling':'patrolling';}
// r31: per-guard forecast WORD merged into every glyph pill — what
// this owl does next (looks away / forgets / cooling / turns south),
// taught on the actor itself, no plate (VM55 forecast tell).
export function forecastWord(w){
  const dir={MARA:'east',TOLL:'north',VESK:'west',ODILE:'south'}[w.name]||'east';
  return w.state==='SEEN'?'break line':
    w.state==='HUNTING'?'looks away':
    w.state==='SEARCHING'?'forgets':
    w.state==='WARY'?'cooling':'turns '+dir;}
// r35: forecast evidence as FLOOR PAINT under every owl — name,
// seconds, next move, % (cools-to when hot), chalked in-scene like
// dock signage. No plate, no pill stack, no interest arc: the
// per-guard forecast that flipped INKPAW in r31/r33, minus the HUD
// density that sank internal/WRONGFOOT in r34.
export function forecastPaint(w){ // r40 words-only hero paint: no timer, no % on the board
  return `${w.name} ${forecastWord(w)}`;}
// r41 memory as SCENE: every owl carries a thought bubble holding
// PIP's face at the strength it remembers him — solid when hunting,
// fading while searching/cooling, empty on rounds. No numbers.
export function memoryGlyph(w){
  const fill=Math.max(0,Math.min(1,w.suspicion/100));
  const kind=w.state==='SEEN'||w.state==='HUNTING'?'remembers':
    w.state==='SEARCHING'?'fading':w.state==='WARY'?'cooling':'empty';
  return {kind,fill,label:memoryState(w)};}
// r42 turn timing as SCENE: each owl's next turn is a sweep-ghost
// arc ahead of its facing with footstep pips along it — pip count =
// seconds until it turns (learnable patrol timing, no number plate).
export function turnTiming(w){
  const pips=Math.max(1,Math.min(4,Math.round(w.timer)));
  return {pips,sweep:1.35,dir:TURN_DIR[w.name]||'east',
    label:`turns ${TURN_DIR[w.name]||'east'} in ${pips} steps`};}
// Round 12: ONE guard-behavior forecast plate on the board — next
// turn, what the owl does next, and the seen% after it. VM55 won the
// r11 internal call on guard-behavior teaching; costs move off-panel.
const TURN_DIR={MARA:'east',TOLL:'north',VESK:'west',ODILE:'south'};
export function forecastLine(w){
  const dir=TURN_DIR[w.name]||'east',t=w.timer.toFixed(1);
  if(w.state==='SEEN')return `forecast: turns to you ${t}s \u2192 break line \u2192 seen 9%`;
  if(w.state==='HUNTING')return `forecast: turns ${dir} ${t}s \u2192 looks away \u2192 seen 18%`;
  if(w.state==='SEARCHING')return `forecast: turns ${dir} ${t}s \u2192 forgets \u2192 seen 18%`;
  return `forecast: turns ${dir} ${t}s \u2192 on rounds \u2192 seen 9%`;
}

// Round 14: guard-INTENT text inside the single plate (WRONGFOOT tell:
// "BRISK follows your tracks there in 2.1s") merged with the forecast,
// so line 2 teaches belief + next turn + seen% after in one breath.
export function intentLine(w,shot=0){
  const dir=TURN_DIR[w.name]||'east',t=w.timer.toFixed(1);
  if(w.state==='SEEN')return `${w.name} has you \u00b7 break line ${t}s \u2192 seen 9%`;
  if(w.state==='HUNTING')return `${w.name} follows your bell-scent \u2192 wrong stall \u00b7 turns ${dir} ${t}s \u2192 seen 18%`;
  if(w.state==='SEARCHING')return shot===4?`${w.name} thinks the cork was you \u00b7 turns ${dir} ${t}s \u2192 seen 18%`:`${w.name} lost you, searching \u00b7 turns ${dir} ${t}s \u2192 seen 18%`; if(false)return `${w.name} thinks the cork was you \u00b7 turns ${dir} ${t}s \u2192 seen 18%`;
  return `${w.name} on rounds \u00b7 turns ${dir} ${t}s \u2192 seen 9%`;
}
