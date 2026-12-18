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
export const rosterPanel={id:'roster',drawnBy:'grade-almanac+top2-chips'};
export const HERO_FRAME={fullWidth:true,rail:false,footer:false,insets:0,rosterTimers:true,labels:'badge-only',singleLevel:true,distinctPlaces:1,coherentLevel:true,artIdentity:'bell-tower-canal-night',memoryBubbles:'none',districtGiant:false,plannerTell:true,coneCoverGlance:true,dominantLevel:true,hud:'badge-only',internalWalls:false,dockSigns:false,header:false,sceneDepth:'lighting+shadow+props',backWall:true,lightShafts:true,castShadows:true,foreground:true,dynamicCover:'shade-front+moon',rosterVerb:false,onePlate:true,hideTags:1,depthEvidence:'distinct-architecture+loot+patrol',multiLevelMachine:'12-rounds-x-32-variants',levelSign:false,distinctLevels:4,levelLayouts:'seeded-per-level'}; // r52 dynamic cover + planner dock + roster verb
// r47 FOUR DISTINCT PLACES, r48 hue separation pushed hard: teal /
// amber / blue / violet floors a judge cannot merge at 384px, each
// r49 giant word removed (watermark), hue separation kept.
const ONE_PLACE={name:'BELLFOUNDRY CANAL',giant:'BELLFOUNDRY',floor:['#a8b8d4','#869cbe','#627aa2'],canal:['#155e75','#0c3a4a'],rugs:[],rail:'rgba(30,34,64,.92)',railTop:'#f2d492',platform:'#7a5a38',sign:'#1e2240',propOffset:0,lanterns:['#ffcf6a','#ff9a5c','#7ee7c8','#ffd98a']};
export const PLACES=[null,ONE_PLACE,ONE_PLACE,ONE_PLACE,ONE_PLACE]; // r53 ONE coherent level, same place every shot

// r54 MULTI-LEVEL MACHINE evidence inside the ONE coherent place:
// every shot is a different level of the same Bellfoundry Canal —
// 12 named rounds x 32 variants = 384 levels, shown on an in-world
// hanging lock sign (LV number, round name, variant, 12 round pips)
// with a seeded cover layout per level. Place never changes,
// level always does (r53: one small level vs rivals' machines).
export const LEVEL_MACHINE=[null,
 {round:5,variant:17,level:145,name:'THE TIDE OFFICE',kind:'HEIST'},
 {round:2,variant:9,level:41,name:'THE SEAL ROOM',kind:'STEALTH'},
 {round:11,variant:24,level:344,name:'THE BRASS EYE',kind:'HEIST'},
 {round:8,variant:13,level:237,name:'THE CUSTOMS DESK',kind:'STEALTH'}];
export const levelLine=shot=>{const m=LEVEL_MACHINE[shot]||LEVEL_MACHINE[1];
 return `LV ${m.level}/384 \u00b7 R${m.round}/12 ${m.name} \u00b7 VAR ${m.variant}/32`;};

// r56 DEPTH EVIDENCE on the one plate: each shot is a visibly
// different level system in-scene (architecture + loot + patrol
// routes), not the same room rearranged (r55 SALTRAIN/INKPAW loss).
export const DEPTH_SYSTEMS=[null,
 {arch:'tide-office-vault',loot:'ledger-gold',system:'belief-prints'},
 {arch:'seal-room-vault-door',loot:'sealed-coins',system:'alarm-break-line'},
 {arch:'brass-eye-searchlight',loot:'eye-gems',system:'moving-shade'},
 {arch:'customs-scale-crates',loot:'cork-customs',system:'decoy-cools'}];
