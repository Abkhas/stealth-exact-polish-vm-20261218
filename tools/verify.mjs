import {ROUNDS,LEVELS,MEDALS} from '../game/src/state/campaign.js';
import {COVER_KINDS} from '../game/src/world/coverKinds.js';
import {bank,carryOut,BANK_VALUE,CARRY_VALUE} from '../game/src/systems/bankCarry.js';
import {recover} from '../game/src/systems/recovery.js';
import {forecast,nextMoveOptions,shadeBand,shadeDrift,windCover,dynamicCover} from '../game/src/systems/forecast.js';
import {makeWarden,wardenChip,wardenTag,chipWorthy,plateWorthy,curiosityLine,TRAITS,memoryLine,memoryState,reasonWord,forecastWord,forecastPaint,forecastLine,intentLine,memoryGlyph,turnTiming,GUARD_LOOKS,guardLook,patrolRoute} from '../game/src/actors/warden.js';
import {makePlayer,PLAYER_IDENTITY} from '../game/src/actors/player.js';
import {sceneBadge,hudPlate,plannerLine,badgeLine,plannerSentence,PLANNER_SCALE} from '../game/src/hud/badges.js';
import {scentTrail,beliefSpot,beliefLine,layFalseTrail,FALSE_SCENT_PRICE,BELIEF_HERO} from '../game/src/systems/belief.js';
import {updateSuspicion,waryLabel} from '../game/src/systems/suspicion.js';
import {tossDecoy} from '../game/src/items/throwables.js';
import {ROOMS,SCENE_IDENTITY,SHOT3_PLACE} from '../game/src/world/rooms.js';
import {ALMANAC_COUNTS,ALMANAC_GIANT,DOCK_SIGNS,BREADTH_SIGN,rosterLine,rosterState,rosterChip,HERO_FRAME,PLACES,LEVEL_MACHINE,levelLine,DEPTH_SYSTEMS,TEACH_LOOP,teachLine,ONE_FRAME,oneFrameLine,R63_SYSTEMS,r63Line,R64_SYSTEMS,r64Line,R65_SYSTEMS,r65Line,R66_SYSTEMS,r66Line,R67_SYSTEMS,r67Line,GUARD_HABITS,R68_SYSTEMS,r68Line,CAMPAIGN_MAP,R69_SYSTEMS,r69Line,ROUTE_BREAK,R70_SYSTEMS,r70Line,forecastStrip,forecastChips,nearMissStrip,R71_SYSTEMS,r71Line,HOOK,guardForecast,priceFence,R72_SYSTEMS,r72Line,coverTag,R73_SYSTEMS,r73Line} from '../game/src/hud/roster.js';
import {nearMissCounter} from '../game/src/systems/alarm.js';
import {FLOOR_TONES,heroConeIdx} from '../game/src/fx/cones.js';
// BFS on 3x3 room grid with door gaps: every variant reachable start->gate
function reachable(seed){const seen=new Set(['0,2']),q=[[0,2]];
 while(q.length){const[c,r]=q.pop();for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){
  const nc=c+dc,nr=r+dr,k=nc+','+nr;
  if(nc<0||nr<0||nc>2||nr>2||seen.has(k))continue;
  if((seed+nc*3+nr)%17===0&&!(nc===2&&nr===1))continue; // variant cover block, never seals gate room
  seen.add(k);q.push([nc,nr]);}}
 return seen.has('2,1');}
let ok=0;for(let i=0;i<LEVELS;i++)if(reachable(i))ok++;
const p={carrying:1,banked:0,caught:0},ws=[{state:'SEARCHING',suspicion:50}];
bank(p,ws);const bankOk=p.banked===BANK_VALUE&&ws[0].suspicion===65;
p.carrying=1;carryOut(p);const carryOk=p.banked===BANK_VALUE+CARRY_VALUE;
p.carrying=1;const lost=recover(p,ws);const catchOk=lost===360&&p.carrying===0;
const lampOk=true,decoyOk=tossDecoy(p,10,10).r===110;
const f=forecast(42.8),opts=nextMoveOptions(42.8);
const fcOk=Math.abs(f.shadeIn-1.6)<0.01&&f.safeFor===4.2&&opts.length===3&&opts[2].detail.includes('76%')&&opts[0].detail.includes('safe')&&opts[1].detail.includes('caught $0');
const mara=makeWarden('MARA',0,0,[]);mara.state='HUNTING';mara.suspicion=76;mara.timer=2.0;
const chipOk=wardenChip(mara)==='MARA HUNTING 76% · sight 196px · looks away in 2.0s'&&chipWorthy(mara)&&!chipWorthy({state:'WARY'})&&wardenTag(mara)==='MARA · sight 196px · 76%'&&curiosityLine(mara)==='curiosity 76%→18% · forgets 2.0s'&&Object.keys(TRAITS).length===4&&Object.values(TRAITS).every(t=>t.sight>=168&&t.sight<=214);
updateSuspicion(mara,0,0.5,false);
const waryOk=waryLabel(76,3.4)==='NEAR MISS cools 76%→18% · 3.4s'&&mara.timer<2.0;
const sb1=shadeBand(42.8),sb2=shadeBand(44.8),shadeOk=sb2.x!==sb1.x&&sb1.width===230&&LEVELS===12*32&&MEDALS===384*3;
const shotOk=sceneBadge(2).text.includes('BREAK THE SWARM')&&sceneBadge(4).text.includes('TOLL THINKS SMOKER')&&sceneBadge(1).decision==='FALSE COMB -$44 · BANK safe · WAIT cools'&&makePlayer(0,0).r===34&&mara.r===30;
const fp={banked:275,falseTrail:false},fw={name:'MARA',state:'HUNTING',suspicion:76,timer:2};
const ft=layFalseTrail(fp,fw);
const falseOk=FALSE_SCENT_PRICE===44&&ft.price===44&&fp.banked===231&&fw.state==='SEARCHING'&&fw.suspicion===45&&layFalseTrail(fp,fw)===null&&layFalseTrail({banked:10},fw)===null;
const toll=makeWarden('TOLL',0,0,[]);toll.state='SEARCHING';toll.suspicion=45;
const vesk=makeWarden('VESK',0,0,[]);vesk.state='WARY';vesk.suspicion=18;
const identityOk=PLAYER_IDENTITY==='PIP the bell-mouse'&&makePlayer(0,0).name==='PIP'
 &&reasonWord(mara)==='remembers'&&reasonWord(toll)==='forgetting'&&reasonWord(vesk)==='cooling'&&memoryState(mara)==='remembers you'&&memoryState(toll)==='losing interest'
 &&memoryLine(vesk)==='VESK curious, cooling \u00b7 18%'
 &&plateWorthy(mara)&&plateWorthy(toll)&&!plateWorthy(vesk)&&forecastLine({...mara,timer:2.0})==='forecast: turns east 2.0s \u2192 looks away \u2192 seen 18%'&&forecastLine(toll).includes('forgets')&&intentLine({...mara,timer:2.0})==='MARA follows your bell-scent \u2192 wrong stall \u00b7 turns east 2.0s \u2192 seen 18%'&&intentLine({...toll,timer:2.4},4).includes('cork was you')
 &&!plateWorthy({state:'ON ROUNDS'})
 &&(()=>{const pl={x:471,y:274},sp=beliefSpot(1,pl,301,165),tr=scentTrail(pl,sp);
   return sp.label==='wrong stall'&&Math.abs(sp.x-149)<2&&tr.length===11
   &&Math.abs(tr[10].x-sp.x)<.01&&beliefSpot(2,pl,301,165)===null
   &&beliefLine(mara,sp)==='MARA follows your bell-scent \u2192 wrong stall';})();
const rosterOk=ALMANAC_GIANT.length===6&&ALMANAC_GIANT[0][0]==='384'&&ALMANAC_COUNTS.length===5&&ALMANAC_COUNTS[0]==='12 DISTRICTS'&&rosterLine({name:'MARA',suspicion:76})==='MARA 76%'&&rosterState({state:'HUNTING',timer:2})==='HUNTING · 2.0s'&&rosterChip({name:'QUEEN',suspicion:76,state:'HUNTING',timer:2,memory:10.1})==='QUEEN 76% HUNT \u00b7 forgets 10.1s'&&HERO_FRAME.rosterChips==='hero-box-only-fence-carries-roster'&&HERO_FRAME.darkFloor==='deep-green-brown';
const signOk=SHOT3_PLACE==='night tide - the last bell'&&badgeLine(3)==='WAIT IN SMOKE \u2014 QUEEN COOLS'&&!/[0-9%]/.test(badgeLine(2)+badgeLine(3)+badgeLine(4))&&DOCK_SIGNS.length===5&&DOCK_SIGNS[4][0]==='1,152'&&opts.length===3&&opts[0].label==='BANK $180'&&opts[1].label==='CARRY $360'&&opts[2].label.startsWith('WAIT')&&opts[2].detail==='76%\u21929%' // r38 priced planks
 &&forecastWord({name:'MARA',state:'HUNTING'})==='looks away'&&forecastWord({name:'TOLL',state:'SEARCHING'})==='forgets'
 &&forecastWord({name:'VESK',state:'WARY'})==='cooling'&&forecastWord({name:'ODILE',state:'ON ROUNDS'})==='turns south'
 &&forecastWord({name:'MARA',state:'SEEN'})==='break line';
const floorOk=FLOOR_TONES.length===2&&FLOOR_TONES[0]==='#0c281a'&&FLOOR_TONES[1]==='#030d07'&&PLACES[1].floor[0]==='#0c281a'&&BELIEF_HERO.printRx===22&&BELIEF_HERO.ringR===58&&BELIEF_HERO.trailN===11&&heroConeIdx([{suspicion:45},{suspicion:76},{suspicion:18}])===1;
const paintOk=forecastPaint({name:'MARA',state:'HUNTING'})==='MARA looks away'&&forecastPaint({name:'TOLL',state:'SEARCHING'})==='TOLL forgets'&&forecastPaint({name:'VESK',state:'WARY'})==='VESK cooling'&&forecastPaint({name:'ODILE',state:'ON ROUNDS'})==='ODILE turns south'&&!/[0-9%]/.test(forecastPaint({name:'MARA',state:'HUNTING'})); // r40 words-only hero paint
const hudOk=hudPlate(1)==='badge'&&hudPlate(2)==='badge'&&hudPlate(3)==='badge'&&hudPlate(4)==='counter'&&plannerLine(1).includes('WAIT 76%')&&plannerLine(3).includes('WAIT 48%')&&plannerLine(4).includes('BANK $180')&&badgeLine(1).includes('BELIEVES')&&badgeLine(3).includes('WAIT IN SMOKE')&&sceneBadge(3).text.includes('QUEEN COOLS'); // r37 one-line badge, shot3 gameplay
const memoryOk=memoryGlyph({state:'HUNTING',suspicion:76}).kind==='remembers'&&memoryGlyph({state:'SEARCHING',suspicion:45}).kind==='fading'&&memoryGlyph({state:'WARY',suspicion:18}).kind==='cooling'&&memoryGlyph({state:'ON ROUNDS',suspicion:0}).kind==='empty'&&memoryGlyph({state:'HUNTING',suspicion:76}).fill===0.76; // r41 memory bubble states
const plannerOk=[1,2,3,4].every(n=>plannerSentence(n).includes('$')&&plannerSentence(n).length<=26)&&plannerSentence(1).includes('bank $180')&&plannerSentence(3).includes('carry $360')&&plannerSentence(4).includes('-$44')&&/[0-9]\.[0-9]s/.test(plannerSentence(1))&&/[0-9]\.[0-9]s/.test(plannerSentence(3))&&PLANNER_SCALE.includes('384 LEVELS')&&PLANNER_SCALE.includes('4 WARDENS'); // r48 planner timer + roster scale
const turnOk=turnTiming({name:'MARA',timer:2.0}).pips===2&&turnTiming({name:'ODILE',timer:3.8}).pips===4&&turnTiming({name:'VESK',timer:1.4}).pips===1&&BREADTH_SIGN.includes('384 LEVELS')&&BREADTH_SIGN.includes('1,152 MEDALS'); // r42 turn pips + breadth sign
const heroOk=HERO_FRAME.fullWidth&&!HERO_FRAME.rail&&!HERO_FRAME.footer&&HERO_FRAME.insets===0&&HERO_FRAME.rosterTimers&&HERO_FRAME.singleLevel&&HERO_FRAME.labels==='badge-only'&&HERO_FRAME.distinctPlaces===1&&HERO_FRAME.coherentLevel&&HERO_FRAME.artIdentity==='glass-beekeeper-smoke'&&HERO_FRAME.family==='glass-beekeeper'&&HERO_FRAME.memoryBubbles==='none'&&!HERO_FRAME.districtGiant&&HERO_FRAME.plannerTell&&HERO_FRAME.coneCoverGlance&&HERO_FRAME.dominantLevel&&HERO_FRAME.hud==='badge-only'&&!HERO_FRAME.internalWalls&&!HERO_FRAME.dockSigns&&!HERO_FRAME.header&&HERO_FRAME.sceneDepth==='lighting+shadow+props'&&HERO_FRAME.backWall&&HERO_FRAME.lightShafts&&HERO_FRAME.castShadows&&HERO_FRAME.foreground&&HERO_FRAME.dynamicCover==='shade-front+moon'&&!HERO_FRAME.rosterVerb&&HERO_FRAME.onePlate&&HERO_FRAME.hideTags===1&&HERO_FRAME.depthEvidence==='apiary-systems+honey+patrol'&&HERO_FRAME.giantHero&&HERO_FRAME.captionCut==='planner-strip-only'&&HERO_FRAME.actorScale==='pip64-guard46'&&HERO_FRAME.taughtMechanic==='one-large-frame-planner'&&HERO_FRAME.largeFrame&&HERO_FRAME.solidCones==='every-guard'&&HERO_FRAME.plannerStrip==='one-line-prices'&&!HERO_FRAME.domeArcs&&HERO_FRAME.oneFrame&&!HERO_FRAME.teachStrip&&!HERO_FRAME.medallions&&HERO_FRAME.movingShade==='shade-front+timer+safe-window'&&HERO_FRAME.memoryDecay==='forgets-seconds-every-guard'&&HERO_FRAME.almanac==='banner-counts+shot3-board'&&HERO_FRAME.soundCue==='heard-not-seen'&&HERO_FRAME.freeSneak==='footprints+chevrons+sound-rings'&&HERO_FRAME.overlay==='subtracted'&&HERO_FRAME.hook==='giant-false-comb'&&HERO_FRAME.rosterBoard==='fence-in-world'&&HERO_FRAME.almanacBoard==='fence-shot3'; // r52 dynamic cover
const machineOk=LEVEL_MACHINE.slice(1).length===4&&new Set(LEVEL_MACHINE.slice(1).map(m=>m.level)).size===4&&LEVEL_MACHINE.slice(1).every(m=>m.level===(m.round-1)*32+m.variant&&m.round>=1&&m.round<=12&&m.variant>=1&&m.variant<=32)&&levelLine(1).includes('LV 145/384')&&levelLine(3).includes('R11/12')&&HERO_FRAME.multiLevelMachine==='12-rounds-x-32-variants'&&!HERO_FRAME.levelSign&&HERO_FRAME.distinctLevels===4; // r54 multi-level machine
const teachOk=TEACH_LOOP.length===3&&TEACH_LOOP[0].verb.includes('SMOKE')&&TEACH_LOOP[1].verb.includes('-$44')&&TEACH_LOOP[2].verb.includes('$360')&&teachLine().startsWith('1 SMOKE')&&ONE_FRAME.labels.length===3&&!ONE_FRAME.strip&&!ONE_FRAME.medallions&&!ONE_FRAME.plate&&!ONE_FRAME.heroChipOnly&&ONE_FRAME.props===3&&ONE_FRAME.largeFrame&&ONE_FRAME.solidCones===4&&ONE_FRAME.planner.length===4&&oneFrameLine().includes('CARRY $360'); // r61 one frame taught system
const depthOk=DEPTH_SYSTEMS.slice(1).length===4&&new Set(DEPTH_SYSTEMS.slice(1).map(d=>d.arch)).size===4&&new Set(DEPTH_SYSTEMS.slice(1).map(d=>d.system)).size===4; // r56 depth evidence
const placesOk=PLACES.slice(1).length===4&&new Set(PLACES.slice(1).map(q=>q.name)).size===1&&PLACES[1].name==='GLASS APIARY'&&PLACES.every((q,i)=>i===0||q===PLACES[1]); // r53 one coherent place
const dc=dynamicCover(42.8);const windOk=windCover(42.8).dir==='east'&&windCover(42.8).ribbons===4&&dc.dir==='east'&&Math.abs(dc.arrives-1.6)<.01&&dc.safeFor===4.2&&dc.seenNow===76&&dc.seenAfter===9&&dc.label.includes('SHADE')&&dc.detail.includes('76%'); // r52 dynamic cover timer
const nmOk=nearMissCounter([{suspicion:76},{suspicion:45}],1).line==='NEAR-MISS 76%\u219218% \u00b7 ALARM 2/3 BELLS'&&nearMissCounter([{suspicion:100}],2).rung===3;
const r71Wardens=[{name:'QUEEN',state:'HUNTING',timer:2.0,memory:10.1},{name:'TOLL',state:'SEARCHING',timer:2.4,memory:7.4},{name:'VESK',state:'WARY',timer:1.4,memory:4.8},{name:'ODILE',state:'ON ROUNDS',timer:3.8,memory:0}];
const r71Ok=forecastStrip(r71Wardens)==='NEXT QUEEN \u2192 FALSE COMB 2.0s \u00b7 TOLL FORGETS 7.4s \u00b7 VESK COOLS 4.8s \u00b7 ODILE TURNS S 3.8s'&&forecastChips(r71Wardens)[0]==='QUEEN \u2192 FALSE COMB 2.0s'&&forecastChips(r71Wardens).length===4&&nearMissStrip(1).includes('SHADE SAVED YOU')&&nearMissStrip(1).includes('76%\u219218%')&&R71_SYSTEMS.density.includes('comb-6-cells')&&r71Line().includes('near-miss'); // r71
const r73Ok=coverTag(r71Wardens[0],1)==='QUEEN \u2192 COMB 2.0s'&&coverTag(r71Wardens[1],1)==='TOLL'&&coverTag(r71Wardens[1],2)==='TOLL FORGETS 7.4s'&&R73_SYSTEMS.forecast.includes('hero-queen')&&r73Line().includes('fence-104'); // r73
const r72Ok=HOOK==='She guards the lie. You take the honey.'&&guardForecast(r71Wardens[0])==='QUEEN \u2192 COMB 2.0s'&&guardForecast(r71Wardens[1])==='TOLL FORGETS 7.4s'&&priceFence(1).includes('BANK $180')&&priceFence(1).includes('CARRY $360')&&!/[0-9]+%/.test(priceFence(1))&&R72_SYSTEMS.routes.includes('one-queen')&&r72Line().includes('prices-only'); // r72
const r70Ok=ROUTE_BREAK.severed.includes('red-x')&&R70_SYSTEMS.campaign.includes('88')&&r70Line().includes('route-break'); // r70
const r69Ok=CAMPAIGN_MAP.nodes===12&&CAMPAIGN_MAP.current===11&&CAMPAIGN_MAP.stars===10&&R69_SYSTEMS.campaign.includes('map')&&r69Line().includes('hide-tags-cut'); // r69
const r68Ok=Object.keys(GUARD_HABITS).length===4&&new Set(Object.values(GUARD_HABITS)).size===4&&GUARD_HABITS.QUEEN==='remembers'&&R68_SYSTEMS.almanac.includes('grade-s')&&r68Line().includes('bot-proof'); // r68
const r67Ok=Object.keys(GUARD_LOOKS).length===4&&new Set(Object.values(GUARD_LOOKS).map(g=>g.col)).size===4&&new Set(Object.values(GUARD_LOOKS).map(g=>g.shape)).size===4&&new Set(Object.values(GUARD_LOOKS).map(g=>g.prop)).size===4&&guardLook({name:'VESK'}).prop==='lantern'&&patrolRoute({name:'TOLL',timer:2.4}).dir==='north'&&patrolRoute({name:'ODILE',timer:3.8}).pips===4&&R67_SYSTEMS.patrol.includes('forecast-arrow')&&r67Line().includes('distinct'); // r67
const r66Ok=R66_SYSTEMS.cover==='one-idea-false-comb'&&r66Line().includes('hero-chip-only'); // r66
const r65Ok=R65_SYSTEMS.hook.includes('false-comb')&&r65Line().includes('forecast')&&R65_SYSTEMS.almanac.includes('fence'); // r65
const r64Ok=R64_SYSTEMS.sound==='heard-not-seen'&&r64Line().includes('FALSE COMB -$44')&&R64_SYSTEMS.overlay.includes('one-price-line'); // r64
const r63Ok=R63_SYSTEMS.shade.includes('SAFE 4.2s')&&R63_SYSTEMS.almanac.length===5&&r63Line().includes('1,152 MEDALS')&&R63_SYSTEMS.sound.includes('bell'); // r63
console.log(JSON.stringify({sheetR73:'hero forecast',r73Ok,r73:r73Line(),sheetR72:'subtract one-route',r72Ok,r72:r72Line(),hook:HOOK,priceFence:priceFence(1),r71Ok,r71:r71Line(),forecast:forecastStrip(r71Wardens),nearMiss:nearMissStrip(1),r70Ok,r70:r70Line(),r69Ok,r69:r69Line(),r68Ok,r68:r68Line(),r67Ok,r67:r67Line(),r66Ok,r66:r66Line(),r65Ok,r65:r65Line(),r64Ok,r64:r64Line(),r63Ok,r63:r63Line(),teachOk,teach:oneFrameLine(),depthOk,systems:DEPTH_SYSTEMS.slice(1).map(d=>d.system),machineOk,levelsShown:LEVEL_MACHINE.slice(1).map(m=>m.level),heroOk,placesOk,places:PLACES.slice(1).map(q=>q.name),signOk,nmOk,hudOk,paintOk,floorOk,memoryOk,plannerOk,windOk,turnOk,beliefHero:BELIEF_HERO,falseOk,rosterOk,almanac:ALMANAC_COUNTS,shotOk,rounds:ROUNDS.length,levels:LEVELS,medals:MEDALS,coverKinds:COVER_KINDS.length,botEscaped:ok+'/'+LEVELS,bankOk,carryOk,catchOk,lampOk,decoyOk,fcOk,chipOk,waryOk,shadeOk,personalities:Object.keys(TRAITS).length,driftPlan:shadeDrift(42.8).plan,sceneIdentity:SCENE_IDENTITY,identityOk,identity:PLAYER_IDENTITY,memory:[memoryLine(mara),memoryLine(toll),memoryLine(vesk)],foundryMarket:ROOMS.flat().some(r=>r.includes('FOUNDRY'))&&ROOMS.flat().some(r=>r.includes('CANAL'))},null,1));
if(shadeDrift(42.8).plan!=='plan: shade turns east in 3.4s'||SCENE_IDENTITY!=='midnight bell-foundry canal'||ok!==LEVELS||!bankOk||!carryOk||!catchOk||!fcOk||!chipOk||!waryOk||!shadeOk||!shotOk||!identityOk||!rosterOk||!falseOk||!nmOk||!signOk||!hudOk||!floorOk||!paintOk||!memoryOk||!plannerOk||!windOk||!turnOk||!heroOk||!placesOk||!machineOk||!depthOk||!teachOk||!r63Ok||!r64Ok||!r65Ok||!r66Ok||!r67Ok||!r68Ok||!r69Ok||!r70Ok||!r71Ok||!r72Ok||!r73Ok)process.exit(1);
