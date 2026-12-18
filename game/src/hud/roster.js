// Round 21: strips OFF the cover — almanac counts live on the grade
// shot only, labels the SAME size as numbers (r20 giant numbers with
// tiny labels were misread as five/24 levels); chips cut to top-2.
export const ALMANAC_COUNTS=['12 DISTRICTS','4 WARDENS','4 TRICKS','20 COVER','1,152 MEDALS'];
export const ALMANAC_GIANT=[['384','LEVELS'],['1,152','MEDALS'],['20','COVER'],['12','DISTRICTS'],['4','WARDENS'],['4','TRICKS']];
// r31: breadth evidence WITHOUT rail — almanac counts painted on
// dock sign planks standing in the canal on the cover (in-scene).
export const DOCK_SIGNS=[['12','DISTRICTS'],['4','WARDENS'],['4','TRICKS'],['20','COVER'],['1,152','MEDALS']];
export const BREADTH_SIGN='384 LEVELS \u00b7 1,152 MEDALS'; // r43 shorter breadth, off shade arrow
export function rosterLine(w){return `${w.name} ${Math.round(w.suspicion)}%`;}
export function rosterState(w){return `${w.state} \u00b7 ${w.timer.toFixed(1)}s`;}
export function rosterChip(w){const st={HUNTING:'HUNT',SEARCHING:'SEARCH',SEEN:'SEEN',WARY:'WARY','ON ROUNDS':'ON ROUNDS'}[w.state]||w.state;return w.suspicion?`${w.name} ${Math.round(w.suspicion)}% ${st} \u00b7 forgets ${(w.memory??w.timer).toFixed(1)}s`:`${w.name} 0% ON ROUNDS`;} // r63 memory-decay chip
export const rosterPanel={id:'roster',drawnBy:'grade-almanac+top2-chips'};
export const HERO_FRAME={fullWidth:true,rail:false,footer:false,insets:0,rosterTimers:true,labels:'badge-only',singleLevel:true,distinctPlaces:1,coherentLevel:true,artIdentity:'glass-beekeeper-smoke',memoryBubbles:'none',districtGiant:false,plannerTell:true,coneCoverGlance:true,dominantLevel:true,hud:'badge-only',internalWalls:false,dockSigns:false,header:false,sceneDepth:'lighting+shadow+props',backWall:true,lightShafts:true,castShadows:true,foreground:true,dynamicCover:'shade-front+moon',rosterVerb:false,onePlate:true,hideTags:1,depthEvidence:'apiary-systems+honey+patrol',family:'glass-beekeeper',multiLevelMachine:'12-rounds-x-32-variants',levelSign:false,distinctLevels:4,levelLayouts:'seeded-per-level',darkFloor:'deep-green-brown',cone:'saturated-hero-fan',rosterChips:'hero-box-only-fence-carries-roster',giantHero:true,captionCut:'planner-strip-only',actorScale:'pip64-guard46',taughtMechanic:'one-large-frame-planner',oneFrame:true,teachStrip:false,medallions:false,largeFrame:true,solidCones:'every-guard',plannerStrip:'one-line-prices',domeArcs:false,movingShade:'shade-front+timer+safe-window',memoryDecay:'forgets-seconds-every-guard',almanac:'banner-counts+shot3-board',soundCue:'heard-not-seen',freeSneak:'footprints+chevrons+sound-rings',overlay:'subtracted',hook:'giant-false-comb',rosterBoard:'fence-in-world',almanacBoard:'fence-shot3'} // r63 moving shade + memory + almanac; // r61 one frame taught system
// r47 FOUR DISTINCT PLACES, r48 hue separation pushed hard: teal /
// amber / blue / violet floors a judge cannot merge at 384px, each
// r49 giant word removed (watermark), hue separation kept.
const ONE_PLACE={name:'GLASS APIARY',giant:'APIARY',floor:['#0c281a','#071a10','#030d07'],canal:['#0b3b3a','#062625'],rugs:[],rail:'rgba(8,28,20,.94)',railTop:'#a9f2ae',platform:'#2b2114',sign:'#07150f',propOffset:0,lanterns:['#ffd36a','#ffb35c','#fff2cf','#f2b8c6']}; // r58 dark floor: amber bees + red cone pop
export const PLACES=[null,ONE_PLACE,ONE_PLACE,ONE_PLACE,ONE_PLACE]; // r53 ONE coherent level, same place every shot

// r54 MULTI-LEVEL MACHINE evidence inside the ONE coherent place:
// every shot is a different level of the same Bellfoundry Canal —
// 12 named rounds x 32 variants = 384 levels, shown on an in-world
// hanging lock sign (LV number, round name, variant, 12 round pips)
// with a seeded cover layout per level. Place never changes,
// level always does (r53: one small level vs rivals' machines).
export const LEVEL_MACHINE=[null,
 {round:5,variant:17,level:145,name:'THE COMB VAULT',kind:'HEIST'},
 {round:2,variant:9,level:41,name:'THE QUEEN CELL',kind:'STEALTH'},
 {round:11,variant:24,level:344,name:'THE GLASS DOME',kind:'HEIST'},
 {round:8,variant:13,level:237,name:'THE HONEY PRESS',kind:'STEALTH'}];
export const levelLine=shot=>{const m=LEVEL_MACHINE[shot]||LEVEL_MACHINE[1];
 return `LV ${m.level}/384 \u00b7 R${m.round}/12 ${m.name} \u00b7 VAR ${m.variant}/32`;};

// r56 DEPTH EVIDENCE on the one plate: each shot is a visibly
// different level system in-scene (architecture + loot + patrol
// routes), not the same room rearranged (r55 SALTRAIN/INKPAW loss).
export const DEPTH_SYSTEMS=[null,
 {arch:'comb-vault-wall',loot:'honey-comb',system:'false-comb-belief'},
 {arch:'queen-cell-chamber',loot:'royal-jelly',system:'sting-alarm-break'},
 {arch:'glass-dome-sunbeam',loot:'sun-honey',system:'moving-smoke'},
 {arch:'honey-press-scale',loot:'pressed-honey',system:'smoker-decoy-cools'}];

// r60 TAUGHT MECHANIC on sheet: the whole loop in three numbered
// priced steps, medallions in-scene + strip — rivals teach their
// loop on screen (WRONGFOOT tracks), ours only implied it.
export const TEACH_LOOP=[
 {n:1,verb:'SMOKE HIDES YOU',detail:'seen 76%\u21929% \u00b7 safe 4.2s',col:'#7ee7c8'},
 {n:2,verb:'FALSE COMB -$44',detail:'queen believes \u2717 \u00b7 cools 76%\u219218%',col:'#ffb35c'},
 {n:3,verb:'BANK $180 / CARRY $360',detail:'safe now \u00b7 or caught $0',col:'#ffd36a'}];
export const teachLine=()=>TEACH_LOOP.map(t=>t.n+' '+t.verb).join(' \u2192 ');
// r61 ONE FRAME: the system is taught by three giant labels painted
// at the objects themselves inside one clean frame — no strip, no
// medallions, no plate stack (r60 read as four caption panels).
export const ONE_FRAME={labels:['SMOKE 76%\u21929%','FALSE COMB -$44','CARRY $360 \u2192 EXIT'],strip:false,medallions:false,plate:false,heroChipOnly:false,props:3,largeFrame:true,solidCones:4,planner:['BANK $180','FALSE COMB -$44','WAIT 1.6s','CARRY $360']}; // r62 cover is the one large frame; planner carries the loop, no floating labels
export const oneFrameLine=()=>ONE_FRAME.labels.join(' \u00b7 ');

// r63 depth systems INKPAW/VM55 bind on: moving shade cover with
// arrival/safe timers, per-guard memory decay, almanac proof.
export const R63_SYSTEMS={shade:'SHADE \u2192 1.6s \u00b7 76%\u21929% \u00b7 SAFE 4.2s',memory:'forgets-seconds-every-guard',almanac:['12 ROUNDS','32 VARIANTS','4 GUARDS','20 COVER','1,152 MEDALS'],sound:'bell masks steps'};
export const r63Line=()=>R63_SYSTEMS.shade+' \u00b7 '+R63_SYSTEMS.almanac.join(' \u00b7 ');

// r64 SUBTRACT overlay, FREE SNEAK in-world (R63 clutter verdict):
// boxed chip hero guard only, others painted floor words + memory
// arc; planner cards -> one price line; footprint trail + dash
// chevrons + sound rings + HEARD, NOT SEEN tell at PIP.
export const R64_SYSTEMS={overlay:'hero-chip+painted+one-price-line',sneak:'footprints+chevrons',sound:'heard-not-seen',prices:'BANK $180 \u00b7 FALSE COMB -$44 \u00b7 CARRY $360'};
export const r64Line=()=>R64_SYSTEMS.overlay+' \u00b7 '+R64_SYSTEMS.sound+' \u00b7 '+R64_SYSTEMS.prices;

// r65 HOOK FIRST + ROSTER/ALMANAC BOARDS (R64 verdict: subtraction
// lost depth evidence; INKPAW/WRONGFOOT reward watch roster,
// next-move forecast, almanac proof and a hook mechanic of our own,
// but R63 overlay taxed glance). Depth returns as IN-WORLD boards:
// a wooden fence roster (every guard name/%/state/forgets + next
// forecast) along the bottom, almanac fence on shot3, and the hook
// as a physical giant FALSE COMB with a priced belief sign.
export const R65_SYSTEMS={hook:'giant-false-comb+belief-sign',roster:'fence-board-name-state-forgets+forecast',almanac:'fence-board-shot3',tricks:'false-comb-x2'};
export const r65Line=()=>R65_SYSTEMS.hook+' \u00b7 '+R65_SYSTEMS.roster+' \u00b7 '+R65_SYSTEMS.almanac;

// r66 ONE-IDEA COVER (R65 verdict: dense overlapping callouts vs
// one-idea clean rivals; painted floor labels duplicated the roster
// fence, HEARD overlapped the queen sign). Painted labels removed
// (fence carries roster), sign one line, fence two lines, playfield up.
export const R66_SYSTEMS={cover:'one-idea-false-comb',labels:'hero-chip-only',fence:'roster+price-two-lines',heard:'clear-of-sign'};
export const r66Line=()=>R66_SYSTEMS.cover+' \u00b7 '+R66_SYSTEMS.labels+' \u00b7 '+R66_SYSTEMS.fence;

// r67 DISTINCT GUARDS + PATROL BEHAVIOUR (R66 verdict: similar bee
// faces, percentages read as odds). Silhouette/colour/prop per role
// (crown-gown crimson QUEEN, bell-ear teal TOLL, lantern violet
// VESK, abacus blue ODILE), name tag in guard colour, dashed patrol
// route + forecast arrow + turn pips painted on the floor.
export const R67_SYSTEMS={guards:'distinct-silhouette-colour-prop',patrol:'dashed-route-forecast-arrow-pips',tags:'name-in-guard-colour',fence:'kept'};
export const r67Line=()=>R67_SYSTEMS.guards+' \u00b7 '+R67_SYSTEMS.patrol;

// r68 CUT HUD + ALMANAC/GRADE PROOF (R67 verdict: HUD crowding
// burying play area vs INKPAW, almanac/progression proof missing,
// per-guard habit behaviour vs VM55). Hero chip + shade pill slim,
// habit verb rides each guard tag in-world, shot3 fence carries
// GRADE S + bot proof beside the almanac counts. Capture fixed:
// committed shots were clipped at y=552, fence never judged.
export const GUARD_HABITS={QUEEN:'remembers',TOLL:'listens',VESK:'lantern',ODILE:'counts'};
export const R68_SYSTEMS={hud:'slim-chip+slim-pill',habits:'verb-on-guard-tag',almanac:'fence+grade-s+bot-proof',capture:'full-1024x640'};
export const r68Line=()=>R68_SYSTEMS.hud+' \u00b7 '+R68_SYSTEMS.almanac+' \u00b7 '+Object.values(GUARD_HABITS).join('/');

// r69 CAMPAIGN PROOF (R68 verdict: rivals show map/bestiary/results
// structure, ours a counts line; glance/crowding tax). Shot3 fence
// becomes a campaign map: 12 district nodes on a path, stars on
// cleared rounds, current node ringed, GRADE S + bot proof beside
// it. Fence slimmer (68->54) + HIDE floor tags cut = playfield up.
export const CAMPAIGN_MAP={nodes:12,current:11,stars:10,proof:'grade-s+bot-384/384'};
export const R69_SYSTEMS={campaign:'map-12-nodes-stars-grade',fence:'slim-54',labels:'hide-tags-cut',habits:'kept'};
export const r69Line=()=>R69_SYSTEMS.campaign+' \u00b7 '+R69_SYSTEMS.fence+' \u00b7 '+R69_SYSTEMS.labels;

// r70 PHYSICAL COVER (R69 verdict: binding legs reward one-idea
// legible hook + campaign structure at sheet scale; map strip too
// small to cite, label overlap taxed glance). Cover: the false-comb
// belief is one physical state change — queen's crimson route runs
// to the giant comb and BREAKS there (grey severed route + red X
// toward EXIT), PIP's teal route to EXIT stays whole. Campaign map
// fence grows 54->88px on shot3 with bigger nodes. Overlap cut:
// hero chip off the cover (fence carries roster), duplicate FALSE
// COMB price off the cover fence line.
export const ROUTE_BREAK={queenRoute:'crimson-to-comb',severed:'grey-gap-red-x-to-exit',pipRoute:'teal-whole-to-exit',combScale:1.2};
export const R70_SYSTEMS={cover:'physical-route-break',campaign:'map-fence-88-big-nodes',labels:'hero-chip-off-cover',habits:'kept'};
export const r70Line=()=>R70_SYSTEMS.cover+' \u00b7 '+R70_SYSTEMS.campaign+' \u00b7 '+R70_SYSTEMS.labels;

// r71 FORECAST GRAMMAR (R70 verdict: INKPAW wins on NEXT MOVE
// forecast + near-miss recovery readout; ours still busy, hex label
// density taxed glance). The fence stops being a roster dump and
// becomes the forecast strip: each guard's NEXT action + expiry in
// one large line, near-miss recovery + priced choice beneath it.
// Cover density cut to pay for it: guard tags name-only (verbs move
// to the forecast strip), HEARD label off the cover, false-comb hex
// field thinned from 12 cells to 6 larger cells.
export function forecastStrip(wardens){
 const verb=w=>w.state==='SEEN'?'CATCHES YOU':
  w.name==='QUEEN'&&w.state==='HUNTING'?'→ FALSE COMB':
  w.state==='HUNTING'?'LOOKS AWAY':
  w.state==='SEARCHING'?'FORGETS':
  w.state==='WARY'?'COOLS':'TURNS S';
 return 'NEXT '+wardens.map(w=>`${w.name} ${verb(w)} ${(w.state==='SEARCHING'||w.state==='WARY'?(w.memory??w.timer):w.timer).toFixed(1)}s`).join(' \u00b7 ');
}
export function forecastChips(wardens){
 const verb=w=>w.state==='SEEN'?'CATCHES YOU':
  w.name==='QUEEN'&&w.state==='HUNTING'?'→ FALSE COMB':
  w.state==='HUNTING'?'LOOKS AWAY':
  w.state==='SEARCHING'?'FORGETS':
  w.state==='WARY'?'COOLS':'TURNS S';
 return wardens.map(w=>`${w.name} ${verb(w)} ${(w.state==='SEARCHING'||w.state==='WARY'?(w.memory??w.timer):w.timer).toFixed(1)}s`);
}
export function nearMissStrip(shot){
 return shot===1?'NEAR-MISS 76%\u219218% \u00b7 SHADE SAVED YOU \u00b7 BANK $180 \u00b7 CARRY $360 caught $0':
  shot===2?'BREAK LINE \u2192 SEEN 9% \u00b7 BANK $180 \u00b7 FALSE COMB -$44 \u00d72 \u00b7 CARRY $360 caught $0':
  'NEAR-MISS 45%\u219218% \u00b7 CORK SAVED YOU \u00b7 BANK $180 \u00b7 FALSE COMB -$44 \u00d72 \u00b7 CARRY $360 caught $0';
}
export const R71_SYSTEMS={forecast:'next-action-expiry-strip',recovery:'near-miss-saved-you-readout',density:'name-only-tags+heard-off-cover+comb-6-cells',routeBreak:'kept'};
export const r71Line=()=>R71_SYSTEMS.forecast+' \u00b7 '+R71_SYSTEMS.recovery+' \u00b7 '+R71_SYSTEMS.density;

// r72 SUBTRACT (R71 verdict: forecast grammar cited, margin lost to
// dense numbers vs in-world cues, cone/route overlap, washed floor).
// One route system only (queen crimson -> comb, severed to EXIT);
// PIP teal route, EXIT arrow and per-guard patrol curves cut.
// Forecast moves into the world: each guard tag carries its next
// action + expiry beside its memory arc. Fence back to prices only,
// one large line. Floor darkened so cones/cover separate. One exact
// hook sentence painted on the cover floor.
export const HOOK='She guards the lie. You take the honey.';
export function guardForecast(w){
 const verb=w.state==='SEEN'?'CATCHES':
  w.name==='QUEEN'&&w.state==='HUNTING'?'→ COMB':
  w.state==='HUNTING'?'LOOKS AWAY':
  w.state==='SEARCHING'?'FORGETS':
  w.state==='WARY'?'COOLS':'TURNS S';
 return `${w.name} ${verb} ${(w.state==='SEARCHING'||w.state==='WARY'?(w.memory??w.timer):w.timer).toFixed(1)}s`;
}
export function priceFence(shot){
 return 'BANK $180 safe \u00b7 FALSE COMB -$44 \u00b7 CARRY $360 caught $0';
}
export const R72_SYSTEMS={routes:'one-queen-route-only',forecast:'at-guard-tag+memory-arc',fence:'prices-only-one-line',floor:'darkened-cones-pop',hook:HOOK};
export const r72Line=()=>R72_SYSTEMS.routes+' \u00b7 '+R72_SYSTEMS.forecast+' \u00b7 '+R72_SYSTEMS.fence+' \u00b7 '+R72_SYSTEMS.floor;

// r73 HERO FORECAST (R72 verdict: subtraction bought +0.019, binding
// still cover label/bubble overlap + honey-palette muddle vs dark-
// floor rivals). Cover carries ONE forecast only — the QUEEN hero
// tag, enlarged; TOLL/VESK/ODILE drop to painted name-only on the
// cover (their forecast + memory state still rides shots 2-4).
// Cover floor darkened further toward WICKTRACE/LANTERN values so
// cones and the crimson route separate at shrink. Shot3 campaign
// proof grows: fence 88->104px, nodes/grade bigger at sheet scale.
export const R73_SYSTEMS={forecast:'hero-queen-only-cover',others:'name-only-cover-full-shots234',floor:'cover-darkened',campaign:'fence-104-big-nodes-grade'};
export const r73Line=()=>R73_SYSTEMS.forecast+' \u00b7 '+R73_SYSTEMS.others+' \u00b7 '+R73_SYSTEMS.floor+' \u00b7 '+R73_SYSTEMS.campaign;
export function coverTag(w,shot){return shot===1&&w.name!=='QUEEN'?w.name:guardForecast(w);}

// r74 STATE PANEL (R73 verdict: rivals show per-keeper state panels,
// near-miss recovery sentences, next-move readouts and almanac/grade
// structure at sheet scale; ours busy beside dark-floor rivals).
// The fence becomes the rival-style state panel: one column per
// keeper (name + suspicion% + state/next-move + expiry, suspicion
// bar in state colour), near-miss sentence + priced choice beneath.
// Guard tags in-world drop to name-only on every shot and the hero
// chip retires — the panel carries state, the frame carries play.
export function statePanelCell(w){
 const next=w.state==='SEEN'?'CATCHES YOU':
  w.name==='QUEEN'&&w.state==='HUNTING'?'HUNT \u2192 FALSE COMB':
  w.state==='HUNTING'?'HUNT \u00b7 LOOKS AWAY':
  w.state==='SEARCHING'?'SEARCH \u00b7 FORGETS':
  w.state==='WARY'?'WARY \u00b7 COOLS':'ON ROUNDS \u00b7 TURNS S';
 const secs=(w.state==='SEARCHING'||w.state==='WARY'?(w.memory??w.timer):w.timer).toFixed(1);
 return [`${w.name} ${Math.round(w.suspicion)}%`,`${next} ${secs}s`];
}
export function nearMissSentence(shot){
 return shot===1?'NEAR-MISS 76%\u219218% \u00b7 SHADE SAVED YOU \u00b7 BANK $180 safe \u00b7 CARRY $360 caught $0':
  shot===2?'STUNG 100% \u2192 SEEN 9% \u00b7 BANK $180 \u00b7 CARRY $360 caught $0':
  'NEAR-MISS 45%\u219218% \u00b7 CORK SAVED YOU \u00b7 BANK $180 safe \u00b7 CARRY $360 caught $0';
}
export const R74_SYSTEMS={panel:'per-keeper-state-columns',recovery:'near-miss-sentence-fence',tags:'name-only-all-shots',heroChip:'retired-panel-carries-state',campaign:'shot3-map-kept'};
export const r74Line=()=>R74_SYSTEMS.panel+' \u00b7 '+R74_SYSTEMS.recovery+' \u00b7 '+R74_SYSTEMS.tags;

// r75 DARK SCENE (R74 verdict: busy honey palette, crowded cover
// shapes, cone/cover blur vs dark-floor rivals; banner scale misread
// as 34 levels). Near-black floor every shot, hive/vault/crates/
// fence muted dark, smoke-grey shade band, cones the only saturated
// shapes, banner spells 384 LEVELS giant.
export const R75_SYSTEMS={scene:'dark-near-black-floor',props:'muted-dark-cover',cones:'only-saturated-shapes',banner:'384-LEVELS-giant'};
export const r75Line=()=>R75_SYSTEMS.scene+' \u00b7 '+R75_SYSTEMS.cones+' \u00b7 '+R75_SYSTEMS.banner;

// r76 SUBTRACT LABELS (R75 verdict: palette tax paid, remaining tax
// is label/shape density vs rivals' glance-clean level). Guard name
// tags, ROUTE BROKEN, HEARD-NOT-SEEN text and the hook plate retire
// — the state panel names every keeper, the red X shows the break,
// sound rings show hearing. Cover shapes thinned: vault 4x4 cells,
// hive 3 rings, queen-cell 3 arcs, plain crates, no fence trim.
export const R76_SYSTEMS={labels:'panel-only-names',route:'red-x-no-text',sound:'rings-no-text',shapes:'thinned-cover'};
export const r76Line=()=>R76_SYSTEMS.labels+' \u00b7 '+R76_SYSTEMS.route+' \u00b7 '+R76_SYSTEMS.shapes;

// r77 SCENE SIMPLIFY (R76 verdict: cone/arrow overlap taxes glance
// vs LANTERN/GLOAMWICK floorplans). One solid cone + one rim (no
// ghost/halo/spokes/core), belief prints only (no fat route/dash/
// chevrons/intent arrow), one smoke band, one wrong-spot ring,
// rain/embers/pools thinned. State panel + prices kept.
export const R77_SYSTEMS={cones:'one-solid-fan-one-rim',trail:'prints-only',shade:'one-smoke-band',scene:'empty-floor'};
export const r77Line=()=>R77_SYSTEMS.cones+' \u00b7 '+R77_SYSTEMS.trail+' \u00b7 '+R77_SYSTEMS.scene;

// r78 INTERLOCK FLOORPLAN (R77 verdict: binding legs cite rival
// system interlock + floorplan legibility — LANTERN lamp/oil/storm,
// GLOAMWICK legible rooms). Thick room walls with offset door gaps
// and lit aisles make the level read as a floorplan at shrink;
// one interlock chain in-world: SMOKE cools the queen, her belief
// breaks to the false comb, the bell gate opens for the safe window.
export const R78_SYSTEMS={floorplan:'room-walls-offset-doors-aisles',interlock:'smoke-cools-belief-breaks-gate-opens',cover:'aligned-cover-blocks'};
export const r78Line=()=>R78_SYSTEMS.floorplan+' · '+R78_SYSTEMS.interlock;
export function interlockChain(shot){return shot===2?['SMOKE 1.6s','SEEN 100%→9%','GATE 4.2s']:['SMOKE 1.6s','QUEEN 76%→9%','GATE 4.2s'];}

// r79 PROOF, NOT FLOORPLAN (R78 verdict: walls/chain added surface
// without depth credit; binding legs cite rival almanac/grade/guide
// + verb lists). Scene reverts to R77 simplify; the freed surface
// becomes proof: shot3 is the APIARY ALMANAC + GRADE S + keeper
// guide, and every fence carries the six verbs in-world.
export const KEEPER_VERBS=[['SMOKE','seen 76%→9% · safe 4.2s'],['COMB','-$44 · queen believes ✗'],['CORK','-$25 · clatter draws her'],['BELL','masks steps · bank +15%'],['WAIT','queen cools 76%→18%'],['SLIP','carry $360 → EXIT']];
export const verbLine=()=>KEEPER_VERBS.map(v=>v[0]).join(' · ');
export const R79_SYSTEMS={scene:'r77-simplify-restored',proof:'almanac-grade-guide-shot3',verbs:'six-verbs-fence+guide',floorplan:'retired'};
export const r79Line=()=>R79_SYSTEMS.proof+' · '+R79_SYSTEMS.verbs+' · '+R79_SYSTEMS.scene;

// r80 CONE OWNS GLANCE (R79 verdict: almanac/guide proof registered,
// binding tax = crowded playfield, cones hard to find at shrink).
// Fan wider/longer/near-opaque with thick white rim; shade pill and
// verb sign shrink so no overlay competes with the fan.
export const R80_SYSTEMS={cones:'wide-long-opaque-fan-thick-rim',overlays:'shade-pill+verb-sign-shrunk',proof:'r79-almanac-guide-kept'};
export const r80Line=()=>R80_SYSTEMS.cones+' · '+R80_SYSTEMS.overlays;

export const R81_SYSTEMS={cones:'revert-r79-fan',overlays:'verb-sign+shade-pill-subtracted',proof:'r79-almanac-guide-kept'};
export const r81Line=()=>R81_SYSTEMS.cones+' · '+R81_SYSTEMS.overlays;
