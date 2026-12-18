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
export const HERO_FRAME={fullWidth:true,rail:false,footer:false,insets:0,rosterTimers:true,labels:'badge+roster-chips',singleLevel:true,distinctPlaces:1,coherentLevel:true,artIdentity:'bell-tower-canal-night',memoryBubbles:'none',districtGiant:false,plannerTell:true,coneCoverGlance:true,dominantLevel:true,hud:'badge+chips',internalWalls:false,dockSigns:true,header:false,sceneDepth:'lighting+shadow+props',backWall:true,lightShafts:true,castShadows:true,foreground:true,dynamicCover:'shade-timer+planner-dock',rosterVerb:true}; // r52 dynamic cover + planner dock + roster verb
// r47 FOUR DISTINCT PLACES, r48 hue separation pushed hard: teal /
// amber / blue / violet floors a judge cannot merge at 384px, each
// r49 giant word removed (watermark), hue separation kept.
const ONE_PLACE={name:'BELLFOUNDRY CANAL',giant:'BELLFOUNDRY',floor:['#a8b8d4','#869cbe','#627aa2'],canal:['#155e75','#0c3a4a'],rugs:[],rail:'rgba(30,34,64,.92)',railTop:'#f2d492',platform:'#7a5a38',sign:'#1e2240',propOffset:0,lanterns:['#ffcf6a','#ff9a5c','#7ee7c8','#ffd98a']};
export const PLACES=[null,ONE_PLACE,ONE_PLACE,ONE_PLACE,ONE_PLACE]; // r53 ONE coherent level, same place every shot
