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
export const HERO_FRAME={fullWidth:true,rail:false,footer:false,insets:0,rosterTimers:true,labels:'badge+roster-chips',singleLevel:true,distinctPlaces:4,memoryBubbles:'hero-only'}; // r47 four distinct places, toast cut
// r47 FOUR DISTINCT PLACES: each shot is a named district with its
// own floor hue, canal, rugs, rails, prop set and lantern palette
// (SALTRAIN tell), so the sheet reads as four levels, not one level
// in four states. Shot 3 keeps the r39 night-tide identity.
export const PLACES=[null,
 {name:'FOUNDRY CANAL',floor:['#eef7f8','#ddeef2','#cfe4ec'],canal:['#3d8aa0','#2a6d84'],rugs:['rgba(179,32,46,.16)','rgba(31,125,90,.16)'],rail:'rgba(61,44,66,.88)',railTop:'#e8c87e',platform:'#8a6a44',sign:'#175263',propOffset:0,lanterns:['#ffcf6a','#ff8a5c','#7ee7c8','#ffcf6a']},
 {name:'EMBER ALARM YARD',floor:['#f8ead6','#f3d9ba','#eac49c'],canal:['#9a5a34','#6e3b22'],rugs:['rgba(179,32,46,.22)','rgba(232,161,58,.24)'],rail:'rgba(110,43,43,.90)',railTop:'#ffd98a',platform:'#7a4a2c',sign:'#7a1f1f',propOffset:1,lanterns:['#ffb35c','#ff6a4a','#ffd98a','#ff8a5c']},
 {name:'NIGHT TIDE',floor:['#c4dde8','#aecfdd','#9fc3d4'],canal:['#1d4e6e','#102f4a'],rugs:['rgba(29,78,110,.20)','rgba(126,231,200,.16)'],rail:'rgba(44,58,82,.88)',railTop:'#cfe6f2',platform:'#5d6a72',sign:'#123c5c',propOffset:2,lanterns:['#cfe6f2','#7ee7c8','#ffd98a','#a9c6ff']},
 {name:'CORK MARKET DUSK',floor:['#f0e9f8','#dfd2f0','#cbb9e6'],canal:['#4b3a7a','#33245c'],rugs:['rgba(106,64,160,.20)','rgba(232,200,126,.24)'],rail:'rgba(74,53,102,.90)',railTop:'#e8c87e',platform:'#6b4c6e',sign:'#4a2c6e',propOffset:3,lanterns:['#e8c87e','#c97ab8','#7ee7c8','#ffb35c']}];
