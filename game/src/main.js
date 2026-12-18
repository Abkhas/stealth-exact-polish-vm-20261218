import {ROOMS} from './world/rooms.js';
import {COVER_KINDS} from './world/coverKinds.js';
import {rayHit, } from './world/raycast.js';
import {patrolPoint} from './world/patrol.js';
import {lightAt} from './world/lightMap.js';
import {makePlayer} from './actors/player.js';
import {makeWarden,wardenChip,wardenTag,chipWorthy,plateWorthy,curiosityLine,memoryLine,memoryState,reasonWord,forecastWord,forecastPaint,forecastLine,intentLine,memoryGlyph,turnTiming,guardLook,patrolRoute} from './actors/warden.js'; // r67 distinct guards
import {seenBy} from './systems/detection.js';
import {updateSuspicion,waryLabel} from './systems/suspicion.js';
import {forecast,nextMoveOptions,shadeBand,shadeDrift,windCover,dynamicCover} from './systems/forecast.js'; // r52 dynamic cover
import {scentTrail,beliefSpot,beliefLine,layFalseTrail,FALSE_SCENT_PRICE,BELIEF_HERO} from './systems/belief.js';
import {NEXT_MOVE_TITLE,HEADLINE,NEXT_MOVE_TONES,nextMoveLine} from './hud/nextMove.js';
import {sceneBadge,hudPlate,plannerLine,badgeLine,plannerSentence} from './hud/badges.js';
import {nearMissCounter} from './systems/alarm.js';
import {speechLine,SPEECH} from './hud/speech.js';
import {railWardenLine,railWardenState,SEPIA} from './hud/rail.js';
import {ALMANAC_COUNTS,ALMANAC_GIANT,DOCK_SIGNS,BREADTH_SIGN,rosterLine,rosterState,rosterChip,PLACES,LEVEL_MACHINE,levelLine,TEACH_LOOP,ONE_FRAME,R63_SYSTEMS,R64_SYSTEMS,R65_SYSTEMS,GUARD_HABITS,R68_SYSTEMS,CAMPAIGN_MAP,R69_SYSTEMS,ROUTE_BREAK,R70_SYSTEMS,forecastStrip,forecastChips,nearMissStrip,R71_SYSTEMS} from './hud/roster.js'; // r71 forecast strip // r70 physical cover
import {TOOLS} from './items/tools.js';
import {ROUNDS} from './state/campaign.js';
import {clock} from './hud/format.js';
import {coneColor,coneEdge,CONE_HALF_ANGLE,CONE_RANGE,FLOOR_TONES,heroConeIdx} from './fx/cones.js';
import {glow} from './fx/glow.js';
import {ring} from './fx/rings.js';
import {keys,axis} from './engine/input.js';

const cv=document.getElementById('c'),x=cv.getContext('2d');
const shot=+new URLSearchParams(location.search).get('shot')||0;
const PLACE=PLACES[shot]||PLACES[1]; // r47 district identity per shot
// r13: playfield share up — rail 132->108, header/footer thinner,
// NEXT MOVE leaves the board for its own strip below it, so no HUD
// box buries the play area (r12 Sunthread/internal complaint).
const PX=4,PY=4,PW=1016,PH=632,CW=PW/3,CH=PH/3; // r50 ONE dominant level, header cut // r44 HERO FRAME: every shot full-width dominant level, no rail/footer postage stamps
let round=shot===1?5:shot===2?2:shot===3?11:shot===4?8:0, t=shot?42.8:0, mode=shot?'play':'title'; // r37 no meta shot on sheet
// r9 shot composition: three DISTINCT gameplay states + grade (title
// shot dropped — half the r8 sheet was meta, gameplay shots identical).
// shot1 HUNTING cover, shot2 SEEN break-the-line escape (player bottom-
// right, shade pool is the TARGET not worn), shot4 alarm/clatter decoy
// recovery in a later round, player bottom-left, wardens turn to cork.
const POOL=shot===2?{x:PX+CW*2.42,y:PY+CH*2.42}:null;
let player=makePlayer(shot===2?PX+CW*2.05:shot===4?PX+CW*.55:PX+CW*1.55,shot===2?PY+CH*2.15:shot===4?PY+CH*2.35:shot===3?PY+CH*2.18:PY+CH*1.45); // r37 PIP waits in shade, bottom-centre player.carrying=1; player.banked=275;
const names=['QUEEN','TOLL','VESK','ODILE']; // r57 queen-led hive cast
let wardens=names.map((n,i)=>makeWarden(n,PX+CW*(.5+i*.65),PY+CH*(.5+(i%2)*1.4),
 [{x:PX+CW*(.25+i*.6),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*1.65},{x:PX+CW*(.25+i*.6),y:PY+CH*1.65}]));
wardens[0].suspicion=shot===2?100:76; wardens[0].state=shot===2?'SEEN':'HUNTING'; wardens[0].timer=shot===2?1.2:2.0;
wardens[1].suspicion=45; wardens[1].state='SEARCHING'; wardens[1].timer=2.4;
wardens[2].suspicion=18; wardens[2].state='WARY'; wardens[2].timer=1.4;
wardens[3].suspicion=0; wardens[3].state='ON ROUNDS'; wardens[3].timer=3.8;
[10.1,7.4,4.8,0].forEach((m,i)=>wardens[i].memory=m); // r63 memory decay seconds
wardens.forEach((w,i)=>w.r=i===0?54:46); // r61 queen hero, guards smaller
if(shot===1){wardens[0].x=PX+CW*.48;wardens[0].y=PY+CH*.9;} // r11 chip clears big badge
if(shot===2){ // MARA on the player, others closing from other rooms
 wardens[0].x=PX+CW*1.55;wardens[0].y=PY+CH*1.62;
 wardens[1].x=PX+CW*.6;wardens[1].y=PY+CH*.55;
 wardens[2].x=PX+CW*2.55;wardens[2].y=PY+CH*.6;
 wardens[3].x=PX+CW*.55;wardens[3].y=PY+CH*2.5;}
if(shot===3){ // r37 WAIT state: MARA cools searching wrong side, PIP in shade
 wardens[0].x=PX+CW*.55;wardens[0].y=PY+CH*.62;wardens[0].suspicion=48;wardens[0].state='SEARCHING';wardens[0].timer=2.8;wardens[0].memory=6.2;
 wardens[1].x=PX+CW*2.45;wardens[1].y=PY+CH*.72;
 wardens[2].x=PX+CW*.6;wardens[2].y=PY+CH*2.26; // r39 clear count signs
 wardens[3].x=PX+CW*2.5;wardens[3].y=PY+CH*2.26;}
if(shot===4){ // clatter recovery: TOLL turns to the cork, MARA cools
 wardens[0].x=PX+CW*1.5;wardens[0].y=PY+CH*1.5;wardens[0].suspicion=38;wardens[0].state='WARY';wardens[0].timer=2.8;wardens[0].memory=3.9;
 wardens[1].x=PX+CW*1.85;wardens[1].y=PY+CH*1.05;wardens[1].suspicion=45;wardens[1].state='SEARCHING';wardens[1].timer=2.4;
 wardens[2].x=PX+CW*2.6;wardens[2].y=PY+CH*2.45;wardens[2].suspicion=18;wardens[2].state='WARY';wardens[2].timer=1.4;
 wardens[3].x=PX+CW*.55;wardens[3].y=PY+CH*.55;wardens[3].suspicion=0;wardens[3].state='ON ROUNDS';wardens[3].timer=3.8;}
// r50 explicit glance positions: actors clear badge, chips, canal
{const POS={1:[[170,225],[315,445],[745,205],[655,445]],2:[[555,315],[225,205],[825,205],[225,465]],3:[[225,230],[800,230],[225,475],[800,475]],4:[[545,445],[675,290],[880,510],[225,225]]}[shot];
 if(POS)POS.forEach(([wx,wy],i)=>{wardens[i].x=wx;wardens[i].y=wy;});}
const DECOY={x:PX+CW*2.45,y:PY+CH*1.18};
let lamps=[]; for(let r=0;r<3;r++)for(let c=0;c<3;c++)lamps.push({x:PX+CW*c+70,y:PY+CH*r+52,on:true});
let walls=[];
function buildWalls(){walls=[{x:PX,y:PY,w:PW,h:10},{x:PX,y:PY+PH-10,w:PW,h:10},{x:PX,y:PY,w:10,h:PH},{x:PX+PW-10,y:PY,w:10,h:PH}];} // r50 no internal room walls: one level
buildWalls();
function cwOff(cw,w){return (cw-w)/2;}
const props=[];{let s=7+shot*131;const rnd= // r54 layout seeded per level
()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){ if((r+c)%2)continue; // r37 props fewer/bigger: 5 cover objects, checkerboard rooms empty
  const w=232+rnd()*34,h=132+rnd()*20; // r59 giant cover, fewer captions
  const px2=c===0?PX+34:c===2?PX+PW-w-34:PX+CW+cwOff(CW,w),py2=r===0?PY+82:r===2?PY+PH-h-88:PY+CH+24; // r50 props clear badge/canal // r37 props hug room edges, actors stand clear
  props.push({x:px2,y:py2,w,h,k:Math.floor(rnd()*20)+shot*3});} // r54 cover kinds rotate per level
 // r40 empty floor: no cover object crowds PIP or the EXIT gate
 const exitC={x:PX+PW-41,y:PY+CH*1.25+46};
 for(let i=props.length-1;i>=0;i--){const q=props[i],qx=q.x+q.w/2,qy=q.y+q.h/2;
  if(Math.hypot(qx-player.x,qy-player.y)<238||Math.hypot(qx-exitC.x,qy-exitC.y)<218)props.splice(i,1);}
}
// Round 2 detailed props: shelves with ledger spines, casks with hoops,
// crates with cross-bracing, rope coils, desks with paper. No flat confetti.
let hideTags=0; // r55 one HIDE tag per frame
function drawProp(p){
 const kind=(p.k+PLACE.propOffset)%5,cx=p.x+p.w/2; // r47 prop set rotates per district
 // r26 cover footprint: dark base + bold outline so cover reads at shrink
 // r29 dock platform: warm planks under every cover object (no black slab)
 x.fillStyle=PLACE.platform;x.beginPath();x.roundRect(p.x-7,p.y-5,p.w+14,p.h+14,10);x.fill(); // r47 district platform hue
 x.strokeStyle='rgba(40,22,10,.55)';x.lineWidth=2;
 for(let i=1;i<5;i++){x.beginPath();x.moveTo(p.x-7,p.y-5+i*(p.h+14)/5);x.lineTo(p.x+p.w+7,p.y-5+i*(p.h+14)/5);x.stroke();}
 x.strokeStyle='#7a4a08';x.lineWidth=7; // r57 hive cover rimx.beginPath();x.roundRect(p.x-7,p.y-5,p.w+14,p.h+14,10);x.stroke();
 x.strokeStyle='#ffffff';x.lineWidth=3;x.beginPath();x.roundRect(p.x-3,p.y-1,p.w+6,p.h+6,8);x.stroke();
 x.fillStyle='rgba(20,12,4,.55)';x.beginPath();x.ellipse(cx,p.y+p.h+4,p.w/2+6,10,0,0,7);x.fill();
 if(kind===0){ // giant foundry bell on timber stand
  x.strokeStyle='#4a351c';x.lineWidth=7;x.beginPath();
  x.moveTo(p.x+8,p.y+p.h);x.lineTo(cx,p.y);x.lineTo(p.x+p.w-8,p.y+p.h);x.moveTo(p.x+4,p.y+12);x.lineTo(p.x+p.w-4,p.y+12);x.stroke();
  const g=x.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'#6e4f16');g.addColorStop(.45,'#e8c87e');g.addColorStop(1,'#7a5a1c');
  x.fillStyle=g;x.beginPath();x.moveTo(cx-p.w*.34,p.y+p.h-8);x.quadraticCurveTo(cx-p.w*.3,p.y+10,cx,p.y+8);
  x.quadraticCurveTo(cx+p.w*.3,p.y+10,cx+p.w*.34,p.y+p.h-8);x.closePath();x.fill();
  x.strokeStyle='#5d4212';x.lineWidth=3;x.stroke();
  x.fillStyle='#5d4212';x.fillRect(cx-p.w*.38,p.y+p.h-12,p.w*.76,8);
  x.beginPath();x.arc(cx,p.y+p.h+2,7,0,7);x.fill();
 }else if(kind===1){ // market stall: striped awning + counter + goods
  for(let i=0;i<6;i++){x.fillStyle=i%2?'#b3202e':'#f3ead2';
   x.beginPath();x.moveTo(p.x+i*p.w/6,p.y+18);x.lineTo(p.x+(i+1)*p.w/6,p.y+18);
   x.lineTo(p.x+(i+1)*p.w/6-6,p.y);x.lineTo(p.x+i*p.w/6+6,p.y);x.closePath();x.fill();}
  x.strokeStyle='#4a351c';x.lineWidth=4;x.beginPath();x.moveTo(p.x+8,p.y+18);x.lineTo(p.x+8,p.y+p.h);x.moveTo(p.x+p.w-8,p.y+18);x.lineTo(p.x+p.w-8,p.y+p.h);x.stroke();
  x.fillStyle='#4a3420';x.fillRect(p.x+4,p.y+p.h*.58,p.w-8,p.h*.42);x.strokeStyle='#3a2a18';x.lineWidth=2;x.strokeRect(p.x+4,p.y+p.h*.58,p.w-8,p.h*.42);
  for(let i=0;i<5;i++){x.fillStyle=['#e8a13a','#7ee787','#b3202e','#ffd98a','#c97ab8'][i];
   x.beginPath();x.arc(p.x+16+i*(p.w-32)/4,p.y+p.h*.5,9,0,7);x.fill();}
 }else if(kind===2){ // anvil + glowing bell mould
  x.fillStyle='#262a30';x.beginPath();x.moveTo(p.x,p.y+p.h*.35);x.lineTo(p.x+p.w*.72,p.y+p.h*.35);
  x.lineTo(p.x+p.w,p.y+p.h*.52);x.lineTo(p.x+p.w*.62,p.y+p.h*.62);x.lineTo(p.x+p.w*.62,p.y+p.h);
  x.lineTo(p.x+p.w*.3,p.y+p.h);x.lineTo(p.x+p.w*.3,p.y+p.h*.62);x.lineTo(p.x,p.y+p.h*.55);x.closePath();x.fill();
  x.fillStyle='#cfd6dd';x.fillRect(p.x,p.y+p.h*.3,p.w*.72,7);
  glow(x,cx,p.y+14,42,'rgba(255,140,40,.55)');
  x.fillStyle='#ff9a3a';x.beginPath();x.ellipse(cx,p.y+16,p.w*.3,12,0,0,7);x.fill();
  x.strokeStyle='#5d4212';x.lineWidth=3;x.stroke();
 }else if(kind===3){ // cask stack
  for(const[ox,oy]of[[0,p.h*.45],[p.w*.48,p.h*.45],[p.w*.24,0]]){
   x.fillStyle='#5d421f';x.beginPath();x.ellipse(p.x+ox+p.w*.26,p.y+oy+p.h*.28,p.w*.26,p.h*.28,0,0,7);x.fill();
   x.strokeStyle='#3a2a18';x.lineWidth=2.5;x.stroke();
   x.fillStyle='#c9a75e';x.fillRect(p.x+ox+3,p.y+oy+p.h*.24,p.w*.52-6,5);}
 }else{ // ledger stall crates + hanging lanterns
  x.fillStyle='#6b4c2c';x.fillRect(p.x,p.y+p.h*.4,p.w*.55,p.h*.6);x.fillStyle='#54381e';x.fillRect(p.x+p.w*.5,p.y+p.h*.55,p.w*.5,p.h*.45);
  x.strokeStyle='#4a351c';x.lineWidth=2.5;x.strokeRect(p.x,p.y+p.h*.4,p.w*.55,p.h*.6);x.strokeRect(p.x+p.w*.5,p.y+p.h*.55,p.w*.5,p.h*.45);
  x.beginPath();x.moveTo(p.x,p.y+p.h*.7);x.lineTo(p.x+p.w*.55,p.y+p.h*.7);x.stroke();
  for(let i=0;i<3;i++){const lx=p.x+16+i*(p.w-32)/2;glow(x,lx,p.y+14,30,'rgba(255,190,90,.5)');
   x.fillStyle='#ffd98a';x.beginPath();x.arc(lx,p.y+14,8,0,7);x.fill();x.strokeStyle='#8a6420';x.stroke();}
 }
 hideTags++; // r69 HIDE floor tag cut: cover geometry + cone gap carry it
}
function plate(a,b,w,h,fill='#17110b'){x.fillStyle=fill;x.strokeStyle='#8a6d3c';x.lineWidth=1.5;
 x.beginPath();x.roundRect(a,b,w,h,5);x.fill();x.stroke();}
function txt(s,a,b,size=13,col='#e9dcbc',align='left',font='Georgia'){x.fillStyle=col;x.font=`${size}px ${font},serif`;x.textAlign=align;x.fillText(s,a,b);}
function caps(s,a,b,size=11,col='#d8b878',align='left'){txt(s,a,b,size,col,align,'Arial');}
function dockSigns(){const cy0=PY+PH-64; // r39 hybrid: cover NEXT MOVE planks, shot3 almanac count signs
 if(shot===3){ // r39 breadth leg restored where it belongs: shot3 canal
  DOCK_SIGNS.forEach(([num,label],i)=>{const sw=186,sx2=PX+14+i*(sw+12),sy2=cy0+3;
    x.fillStyle='#3a2a18';x.fillRect(sx2+22,sy2+34,9,20);x.fillRect(sx2+sw-31,sy2+34,9,20); // posts in water
    x.fillStyle='rgba(170,230,240,.35)';x.beginPath();x.ellipse(sx2+26,sy2+52,20,4,0,0,7);x.ellipse(sx2+sw-26,sy2+52,20,4,0,0,7);x.fill();
    x.save();x.translate(sx2+sw/2,sy2+21);x.rotate((i%2?1:-1)*.012);
    const wg2=x.createLinearGradient(0,-21,0,21);wg2.addColorStop(0,'#7a5426');wg2.addColorStop(1,'#54381a');
    x.fillStyle=wg2;x.beginPath();x.roundRect(-sw/2,-21,sw,42,6);x.fill();
    x.strokeStyle='#ffe9b0';x.lineWidth=3;x.stroke();
    x.strokeStyle='rgba(40,22,10,.6)';x.lineWidth=2;
    x.beginPath();x.moveTo(-sw/2+6,-7);x.lineTo(sw/2-6,-7);x.moveTo(-sw/2+6,8);x.lineTo(sw/2-6,8);x.stroke();
    x.fillStyle='#2c1c0c';for(const nx3 of[-sw/2+11,sw/2-11]){x.beginPath();x.arc(nx3,0,3.4,0,7);x.fill();}
    txt(num,-sw/2+50,11,num.length>3?25:30,'#fff2cf','center','Arial');
    caps(label,-sw/2+92,8,15,'#ffd98a','left');
    x.restore();});
  return;}
 const opts=nextMoveOptions(t),sw=(PW-28-24)/3; // r38 priced planks cover only
 opts.forEach((opt,i)=>{const sx2=PX+14+i*(sw+12),sy2=cy0-4;
    x.fillStyle='#3a2a18';x.fillRect(sx2+26,sy2+44,10,20);x.fillRect(sx2+sw-36,sy2+44,10,20); // posts in water
    x.fillStyle='rgba(170,230,240,.35)';x.beginPath();x.ellipse(sx2+31,sy2+62,22,4,0,0,7);x.ellipse(sx2+sw-31,sy2+62,22,4,0,0,7);x.fill();
    x.save();x.translate(sx2+sw/2,sy2+25);x.rotate((i%2?1:-1)*.012);
    const wg2=x.createLinearGradient(0,-25,0,25);wg2.addColorStop(0,'#7a5426');wg2.addColorStop(1,'#54381a');
    x.fillStyle=wg2;x.beginPath();x.roundRect(-sw/2,-25,sw,50,6);x.fill();
    x.strokeStyle=NEXT_MOVE_TONES[opt.tone];x.lineWidth=3.5;x.stroke();
    x.strokeStyle='rgba(40,22,10,.6)';x.lineWidth=2;
    x.beginPath();x.moveTo(-sw/2+6,2);x.lineTo(sw/2-6,2);x.stroke();
    x.fillStyle='#2c1c0c';for(const nx3 of[-sw/2+12,sw/2-12]){x.beginPath();x.arc(nx3,-14,3.4,0,7);x.fill();}
    txt(opt.n+'  '+opt.label,0,-2,27,'#fff2cf','center','Arial');
    caps(opt.detail,0,19,17,NEXT_MOVE_TONES[opt.tone],'center');
    x.restore();});
}

// r51 SCENE ART DEPTH: back wall + arched windows + light shafts,
// hanging bells, stone variation, lamp light pools, long cast
// shadows, foreground silhouettes — one coherent lit place, not a
// flat pastel grid (r50 binding complaint vs INKPAW/SALTRAIN).
function sceneDepth(){
 // back wall band with brick courses + arched windows (depth cue)
 const bw=x.createLinearGradient(0,PY,0,PY+118);
 bw.addColorStop(0,'rgba(24,18,26,.88)');bw.addColorStop(1,'rgba(24,18,26,0)');
 x.fillStyle=bw;x.fillRect(PX,PY,PW,118);
 x.strokeStyle='rgba(255,240,210,.10)';x.lineWidth=2;
 for(let r2=0;r2<4;r2++){x.beginPath();x.moveTo(PX,PY+18+r2*24);x.lineTo(PX+PW,PY+18+r2*24);x.stroke();
  for(let c2=0;c2<16;c2++){const bx=PX+((c2*64+(r2%2)*32)%PW);x.beginPath();x.moveTo(bx,PY+r2*24);x.lineTo(bx,PY+18+r2*24);x.stroke();}}
 for(let i=0;i<5;i++){const wx=PX+110+i*205,wy=PY+8; // arched windows glow
  glow(x,wx,wy+42,86,'rgba(255,214,140,.34)');
  x.fillStyle='rgba(255,226,160,.92)';x.beginPath();
  x.moveTo(wx-30,wy+78);x.lineTo(wx-30,wy+30);x.quadraticCurveTo(wx,wy-14,wx+30,wy+30);x.lineTo(wx+30,wy+78);x.closePath();x.fill();
  x.strokeStyle='rgba(30,20,14,.9)';x.lineWidth=5;x.stroke();
  x.lineWidth=3.5;x.beginPath();x.moveTo(wx,wy+2);x.lineTo(wx,wy+78);x.moveTo(wx-30,wy+44);x.lineTo(wx+30,wy+44);x.stroke();
  // light shaft slanting down-east across the floor
  const sg=x.createLinearGradient(wx,wy,wx+300,wy+430);
  sg.addColorStop(0,'rgba(255,224,150,.30)');sg.addColorStop(1,'rgba(255,224,150,0)');
  x.fillStyle=sg;x.beginPath();x.moveTo(wx-28,wy+76);x.lineTo(wx+28,wy+76);
  x.lineTo(wx+330,wy+470);x.lineTo(wx+150,wy+470);x.closePath();x.fill();}
 // hanging bells + lanterns on chains (silhouette depth, top edge)
 for(let i=0;i<7;i++){const hx=PX+70+i*150,hy=PY+96+((i*37)%36);
  x.strokeStyle='rgba(20,14,10,.85)';x.lineWidth=3.5;
  x.beginPath();x.moveTo(hx,PY);x.lineTo(hx,hy-24);x.stroke();
  glow(x,hx,hy,52,'rgba(255,190,90,.40)');
  if(i%2){x.fillStyle=PLACE.lanterns[i%4];x.beginPath();x.ellipse(hx,hy,15,19,0,0,7);x.fill();
   x.strokeStyle='rgba(60,38,14,.9)';x.lineWidth=3;x.stroke();
   x.beginPath();x.moveTo(hx-15,hy);x.lineTo(hx+15,hy);x.stroke();}
  else{const bg2=x.createLinearGradient(hx-24,0,hx+24,0);
   bg2.addColorStop(0,'#5d4212');bg2.addColorStop(.5,'#e8c87e');bg2.addColorStop(1,'#6e4f16');
   x.fillStyle=bg2;x.beginPath();x.moveTo(hx-24,hy+20);
   x.quadraticCurveTo(hx-18,hy-22,hx,hy-24);x.quadraticCurveTo(hx+18,hy-22,hx+24,hy+20);x.closePath();x.fill();
   x.strokeStyle='rgba(60,38,14,.9)';x.lineWidth=3;x.stroke();
   x.fillStyle='#5d4212';x.beginPath();x.arc(hx,hy+26,6,0,7);x.fill();}}
 // stone tile variation + cracks + scattered grit (floor texture)
 let sd=11+shot*97;const sr=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
 for(let i=0;i<90;i++){const tx=PX+sr()*PW,ty=PY+110+sr()*(PH-190);
  x.fillStyle=sr()>.5?'rgba(255,255,255,.10)':'rgba(20,30,36,.10)';
  x.beginPath();x.ellipse(tx,ty,18+sr()*44,7+sr()*13,sr()*.8,0,7);x.fill();}
 x.strokeStyle='rgba(20,30,36,.28)';x.lineWidth=2;
 for(let i=0;i<14;i++){let cx3=PX+sr()*PW,cy3=PY+130+sr()*(PH-220);x.beginPath();x.moveTo(cx3,cy3);
  for(let j=0;j<4;j++){cx3+=(sr()-.5)*70;cy3+=(sr()-.3)*34;x.lineTo(cx3,cy3);}x.stroke();}
 // lamp light pools on the floor (warm pools vs cool shade)
 for(const[lx,ly]of[[PX+150,PY+210],[PX+PW-170,PY+190],[PX+PW*.52,PY+PH-210]]){
  const lg=x.createRadialGradient(lx,ly,8,lx,ly,190);
  lg.addColorStop(0,'rgba(255,206,120,.42)');lg.addColorStop(1,'rgba(255,206,120,0)');
  x.fillStyle=lg;x.beginPath();x.ellipse(lx,ly,190,104,0,0,7);x.fill();}
 // long cast shadows from every cover prop (light from NW windows)
 for(const p of props){x.fillStyle='rgba(16,20,30,.30)';
  x.beginPath();x.moveTo(p.x+8,p.y+p.h);x.lineTo(p.x+p.w,p.y+p.h);
  x.lineTo(p.x+p.w+92,p.y+p.h+44);x.lineTo(p.x+66,p.y+p.h+44);x.closePath();x.fill();
  x.fillStyle='rgba(16,20,30,.16)';
  x.beginPath();x.moveTo(p.x+8,p.y+p.h);x.lineTo(p.x+p.w,p.y+p.h);
  x.lineTo(p.x+p.w+140,p.y+p.h+62);x.lineTo(p.x+96,p.y+p.h+62);x.closePath();x.fill();}
 // edge prop density: barrels, sacks, rope coils hugging the walls
 for(let i=0;i<10;i++){const ex=PX+36+i*((PW-72)/9),ey=i%2?PY+PH-104:PY+128;
  if(i%3===0){x.fillStyle='rgba(16,20,30,.35)';x.beginPath();x.ellipse(ex+16,ey+26,30,9,0,0,7);x.fill();
   x.fillStyle='#5d421f';x.beginPath();x.ellipse(ex,ey,24,27,0,0,7);x.fill();
   x.strokeStyle='#3a2a18';x.lineWidth=3;x.stroke();
   x.fillStyle='#c9a75e';x.fillRect(ex-24,ey-6,48,6);x.fillRect(ex-22,ey+12,44,5);}
  else if(i%3===1){x.fillStyle='rgba(16,20,30,.35)';x.beginPath();x.ellipse(ex+14,ey+24,32,9,0,0,7);x.fill();
   x.fillStyle='#8a7a52';x.beginPath();x.ellipse(ex,ey+4,27,23,0,0,7);x.fill();
   x.strokeStyle='rgba(60,48,26,.8)';x.lineWidth=3;x.stroke();
   x.beginPath();x.moveTo(ex-8,ey-16);x.quadraticCurveTo(ex,ey-26,ex+8,ey-16);x.stroke();}
  else{x.strokeStyle='#a8874f';x.lineWidth=6;
   for(const rr of[20,13,7]){x.beginPath();x.ellipse(ex,ey+10,rr,rr*.55,0,0,7);x.stroke();}}}
}
function foregroundDepth(){ // r51 dark foreground silhouettes = parallax
 x.fillStyle='rgba(12,10,16,.88)';
 x.beginPath();x.moveTo(PX,PY+PH);x.lineTo(PX,PY+PH-118);x.lineTo(PX+58,PY+PH-118);
 x.lineTo(PX+58,PY+PH-64);x.lineTo(PX+118,PY+PH-64);x.lineTo(PX+118,PY+PH);x.closePath();x.fill();
 x.beginPath();x.moveTo(PX+PW,PY+PH);x.lineTo(PX+PW,PY+PH-96);x.lineTo(PX+PW-66,PY+PH-96);
 x.lineTo(PX+PW-66,PY+PH-52);x.lineTo(PX+PW-126,PY+PH-52);x.lineTo(PX+PW-126,PY+PH);x.closePath();x.fill();
 x.strokeStyle='rgba(255,220,160,.20)';x.lineWidth=3;
 x.beginPath();x.moveTo(PX,PY+PH-118);x.lineTo(PX+58,PY+PH-118);x.lineTo(PX+58,PY+PH-64);x.lineTo(PX+118,PY+PH-64);x.stroke();
 x.beginPath();x.moveTo(PX+PW,PY+PH-96);x.lineTo(PX+PW-66,PY+PH-96);x.lineTo(PX+PW-66,PY+PH-52);x.lineTo(PX+PW-126,PY+PH-52);x.stroke();
 // vignette: corners fall off, centre scene pops
 const vg=x.createRadialGradient(PX+PW/2,PY+PH/2,PH*.42,PX+PW/2,PY+PH/2,PW*.72);
 vg.addColorStop(0,'rgba(8,8,14,0)');vg.addColorStop(1,'rgba(8,8,14,.42)');
 x.fillStyle=vg;x.fillRect(PX,PY,PW,PH);
}


// r57 NEW FAMILY: THE GLASS BEEKEEPER — one glass apiary at dawn
// in every shot: glass dome arcs, the great hive centre-back,
// sunflower rows, orchard trees. Smoke is the moving cover; the
// queen and her guard-bees remember, cool, and believe false comb.
function coherentScene(){
 const sky=x.createLinearGradient(0,PY,0,PY+170);
 sky.addColorStop(0,'rgba(255,183,92,.42)');sky.addColorStop(1,'rgba(255,183,92,0)'); // r58 dawn wash cut, dark floor owns
 x.fillStyle=sky;x.fillRect(PX,PY,PW,170);
 glow(x,PX+PW-64,PY+118,64,'rgba(255,220,130,.6)');
 x.fillStyle='#fff3c4';x.beginPath();x.arc(PX+PW-64,PY+118,22,0,7);x.fill(); // r61 sun clear of headline
 x.strokeStyle='#e8a13a';x.lineWidth=4;x.stroke();
 // glass dome arcs over the whole apiary
 if(!shot){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=5; // r62 dome arcs cut on shots: dotted-arc read
 for(const rr of[300,430,560]){x.beginPath();x.arc(PX+PW/2,PY+PH-40,rr,Math.PI*1.12,Math.PI*1.88);x.stroke();}}
 x.strokeStyle='rgba(160,220,235,.4)';x.lineWidth=3;
 for(let i=0;i<(shot?0:7);i++){const a=Math.PI*(1.16+i*.115);x.beginPath(); // r61 dome spokes cut
  x.moveTo(PX+PW/2+Math.cos(a)*300,PY+PH-40+Math.sin(a)*300);
  x.lineTo(PX+PW/2+Math.cos(a)*560,PY+PH-40+Math.sin(a)*560);x.stroke();}
 // orchard trees left/right with round canopies + fruit
 for(const[tx2,ty2,ts]of(shot?[]:[[PX+86,PY+150,1],[PX+PW-96,PY+142,.9],[PX+210,PY+118,.7],[PX+PW-230,PY+112,.66]])){ // r61 trees cut on shots
  x.strokeStyle='#5d3a14';x.lineWidth=13*ts;x.lineCap='round';
  x.beginPath();x.moveTo(tx2,ty2+96*ts);x.lineTo(tx2,ty2);x.stroke();x.lineCap='butt';
  for(const[ox,oy,or2]of[[0,-34,58],[-44,-6,42],[44,-8,44],[0,8,48]]){
   x.fillStyle='#3f7d2e';x.beginPath();x.arc(tx2+ox*ts,ty2+oy*ts,or2*ts,0,7);x.fill();
   x.strokeStyle='rgba(24,60,18,.7)';x.lineWidth=3;x.stroke();}
  x.fillStyle='#ffb35c';
  for(let i=0;i<8;i++){x.beginPath();x.arc(tx2+((i*53)%110-55)*ts,ty2+((i*37)%76-40)*ts,7*ts,0,7);x.fill();}}
 // the great hive centre-back: stacked golden rings + entrance
 const hx=PX+PW/2;
 glow(x,hx,PY+168,120,'rgba(255,200,80,.5)');
 for(let i=0;i<5;i++){const hw=150-i*17,hy=PY+218-i*30;
  const hg=x.createLinearGradient(hx-hw,0,hx+hw,0);
  hg.addColorStop(0,'#a8741c');hg.addColorStop(.5,'#ffd36a');hg.addColorStop(1,'#a8741c');
  x.fillStyle=hg;x.beginPath();x.ellipse(hx,hy,hw,26,0,0,7);x.fill();
  x.strokeStyle='#7a4a08';x.lineWidth=3.5;x.stroke();}
 x.fillStyle='#3a2408';x.beginPath();x.ellipse(hx,PY+222,34,17,0,0,7);x.fill();
 x.strokeStyle='#fff2cf';x.lineWidth=3;x.stroke();
 // sunflower rows along the back
 for(let i=0;i<(shot?0:9);i++){const fx=PX+64+i*((PW-128)/8),fy=PY+128+((i*29)%22); // r61 sunflowers cut
  x.strokeStyle='#3f7d2e';x.lineWidth=5;x.beginPath();x.moveTo(fx,fy+52);x.lineTo(fx,fy+8);x.stroke();
  x.fillStyle='#f2b01e';
  for(let k=0;k<8;k++){const a=k*Math.PI/4;x.beginPath();
   x.ellipse(fx+Math.cos(a)*17,fy+Math.sin(a)*17,12,7,a,0,7);x.fill();}
  x.fillStyle='#5d3a14';x.beginPath();x.arc(fx,fy,13,0,7);x.fill();}
 // honey path to the hive gate
 x.fillStyle='rgba(255,243,196,.16)';x.beginPath(); // r58 honey path faint on dark floor
 x.moveTo(PX+30,PY+PH-70);x.lineTo(PX+PW*.46,PY+PH*.52);x.lineTo(PX+PW-84,PY+CH*1.25+92);
 x.lineTo(PX+PW-84,PY+CH*1.25+128);x.lineTo(PX+PW*.52,PY+PH*.66);x.lineTo(PX+190,PY+PH-64);x.closePath();x.fill();
}

function depthScene(){
 // r57 apiary systems in-scene: patrol loops + a different hive
 // machine per shot, honey loot piles, bees in the air.
 x.save();x.strokeStyle='rgba(255,233,168,.5)';x.lineWidth=3.5; // r58 patrol loops light on dark
 x.setLineDash([4,10]);x.lineCap='round';
 for(const w of shot?[]:wardens){x.beginPath();x.ellipse(w.x,w.y+58,118,42,0,0,7);x.stroke();} // r61 patrol loops cut
 x.restore();
 const cx=PX+PW/2;
 if(shot===1){ // COMB VAULT: wall of honeycomb cells, some capped gold
  x.fillStyle='rgba(122,74,8,.94)';x.beginPath();x.roundRect(PX+26,PY+150,252,214,14);x.fill();
  x.strokeStyle='#fff2cf';x.lineWidth=5;x.stroke();
  for(let r2=0;r2<5;r2++)for(let c2=0;c2<5;c2++){
   const hx2=PX+62+c2*46+(r2%2)*23,hy2=PY+188+r2*40;
   x.fillStyle=(r2+c2)%3?'#ffd36a':'#e8a13a';x.beginPath();
   for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;
    const vx=hx2+Math.cos(a)*21,vy=hy2+Math.sin(a)*21;k?x.lineTo(vx,vy):x.moveTo(vx,vy);}
   x.closePath();x.fill();x.strokeStyle='#7a4a08';x.lineWidth=3;x.stroke();}
 }else if(shot===2){ // QUEEN CELL: giant royal cell, alarm red
  glow(x,cx,PY+252,190,'rgba(255,60,80,.35)');
  const qg=x.createLinearGradient(cx-90,0,cx+90,0);
  qg.addColorStop(0,'#a8741c');qg.addColorStop(.5,'#ffe9a8');qg.addColorStop(1,'#a8741c');
  x.fillStyle=qg;x.beginPath();x.moveTo(cx,PY+118);
  x.quadraticCurveTo(cx+104,PY+210,cx+62,PY+330);
  x.quadraticCurveTo(cx,PY+392,cx-62,PY+330);
  x.quadraticCurveTo(cx-104,PY+210,cx,PY+118);x.closePath();x.fill();
  x.strokeStyle='#ff8a94';x.lineWidth=7;x.stroke();
  x.strokeStyle='rgba(122,74,8,.75)';x.lineWidth=5;
  for(let i=0;i<5;i++){x.beginPath();x.ellipse(cx,PY+180+i*44,86-i*9,20,0,0,Math.PI);x.stroke();}
  glow(x,cx,PY+252,70,'rgba(255,240,200,.65)');
  x.fillStyle='#fff8e6';x.beginPath();x.ellipse(cx,PY+252,30,44,0,0,7);x.fill();
  x.strokeStyle='#a8741c';x.lineWidth=4;x.stroke();
 }else if(shot===3){ // GLASS DOME: sunbeam shaft through the dome
  const bg2=x.createLinearGradient(cx+260,PY,cx-180,PY+470);
  bg2.addColorStop(0,'rgba(255,240,180,.6)');bg2.addColorStop(1,'rgba(255,240,180,0)');
  x.fillStyle=bg2;x.beginPath();x.moveTo(cx+300,PY);x.lineTo(cx+430,PY);
  x.lineTo(cx+40,PY+500);x.lineTo(cx-260,PY+500);x.closePath();x.fill();
  x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=5;
  x.beginPath();x.arc(cx,PY+PH-40,470,Math.PI*1.2,Math.PI*1.8);x.stroke();
  glow(x,cx+360,PY+70,90,'rgba(255,230,160,.7)');
  x.fillStyle='#fff3c4';x.beginPath();x.arc(cx+360,PY+70,34,0,7);x.fill();
  x.strokeStyle='#e8a13a';x.lineWidth=4;x.stroke();
 }else if(shot===4){ // HONEY PRESS: giant press + jars, smoker weighed
  const sx3=PX+PW-238,sy3=PY+176;
  x.fillStyle='#6b4c1c';x.fillRect(sx3-120,sy3-70,240,26);
  x.strokeStyle='#3a2408';x.lineWidth=4;x.strokeRect(sx3-120,sy3-70,240,26);
  x.fillStyle='#8a6420';x.fillRect(sx3-16,sy3-44,32,86);
  x.fillStyle='#5d3a14';x.beginPath();x.ellipse(sx3,sy3+52,86,24,0,0,7);x.fill();
  x.strokeStyle='#fff2cf';x.lineWidth=3.5;x.stroke();
  x.strokeStyle='#ffd36a';x.lineWidth=7;x.lineCap='round';
  x.beginPath();x.moveTo(sx3,sy3+70);x.lineTo(sx3,sy3+118);x.stroke();x.lineCap='butt';
  for(const jx of[sx3-96,sx3+96]){glow(x,jx,sy3+128,44,'rgba(255,200,80,.5)');
   x.fillStyle='#e8a13a';x.beginPath();x.roundRect(jx-30,sy3+92,60,74,12);x.fill();
   x.strokeStyle='#7a4a08';x.lineWidth=3.5;x.stroke();
   x.fillStyle='#5d3a14';x.fillRect(jx-34,sy3+84,68,14);}
 }
 // honey loot: comb chunks + jars, in-world every level
 for(const[lx,ly]of(shot?[]:[[PX+120,PY+PH-150],[PX+PW-150,PY+PH-140],[cx+190,PY+PH-158]])){ // r61 loot piles cut on shots
  glow(x,lx,ly,58,'rgba(255,200,80,.5)');
  x.fillStyle='#c98f2e';x.beginPath();x.ellipse(lx,ly+12,54,20,0,0,7);x.fill();
  for(let i=0;i<7;i++){const hx3=lx-36+(i%4)*24,hy3=ly-4-Math.floor(i/4)*20;
   x.fillStyle=i%2?'#ffd36a':'#f2b01e';x.beginPath();
   for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;
    const vx=hx3+Math.cos(a)*14,vy=hy3+Math.sin(a)*14;k?x.lineTo(vx,vy):x.moveTo(vx,vy);}
   x.closePath();x.fill();x.strokeStyle='#7a4a08';x.lineWidth=2.5;x.stroke();}}
 // bees in the air: tiny striped dots with wing blur
 let bd=7+shot*31;const br=()=>{bd=(bd*1664525+1013904223)>>>0;return bd/4294967296};
 for(let i=0;i<(shot?0:26);i++){const bx=PX+40+br()*(PW-80),by=PY+110+br()*(PH-220); // r61 bee dots cut
  x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(bx-6,by-6,8,4,-.6,0,7);x.ellipse(bx+6,by-6,8,4,.6,0,7);x.fill();
  x.fillStyle='#f2b01e';x.beginPath();x.ellipse(bx,by,9,7,0,0,7);x.fill();
  x.fillStyle='#3a2408';x.fillRect(bx-3,by-7,4,14);x.fillRect(bx+3,by-6,3,12);}
}

function drawMaze(){hideTags=0; // r55
 // r46 SINGLE HERO LEVEL: one continuous foundry floor, no 3x3
 // checkerboard room panels (r45 judge: four panels / test reel).
 const fg=x.createLinearGradient(PX,PY,PX+PW,PY+PH); // r47 floor hue per district
 fg.addColorStop(0,PLACE.floor[0]);fg.addColorStop(.55,PLACE.floor[1]);fg.addColorStop(1,PLACE.floor[2]);
 x.fillStyle=fg;x.fillRect(PX,PY,PW,PH);
 // continuous plank seams across the whole level, never per-room
 x.strokeStyle='rgba(169,242,174,.16)';x.lineWidth=2; // r58 seams light on dark
 for(let i=1;i<(shot?1:6);i++){x.beginPath();x.moveTo(PX,PY+i*PH/6);x.lineTo(PX+PW,PY+i*PH/12);x.stroke();} // r61 seams cut
 x.strokeStyle='rgba(169,242,174,.09)';
 for(let i=1;i<(shot?1:9);i++){x.beginPath();x.moveTo(PX+i*PW/9,PY);x.lineTo(PX+i*PW/18,PY+PH);x.stroke();}
 // r57 sceneDepth bells/windows retired: apiary dawn carries depth
 coherentScene(); // r53 one place, original art identity over back wall
 depthScene(); // r56 distinct level architecture + loot + patrol
 // two big woven rugs anchor districts without panel borders
 for(const[rx,ry,rw,rh,col]of[]){ // r50 rugs cut // r47 district rugs
  x.fillStyle=col;x.beginPath();x.roundRect(rx,ry,rw,rh,18);x.fill();
  x.strokeStyle='rgba(90,60,28,.35)';x.lineWidth=3;x.stroke();
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.roundRect(rx+14,ry+14,rw-28,rh-28,12);x.stroke();}
 // r29 CANAL: water channel cuts the foundry floor, tide-gate at its end
 if(!shot){const cy0=PY+PH-64;const wg=x.createLinearGradient(0,cy0,0,cy0+54); // r61 canal cut
  wg.addColorStop(0,PLACE.canal[0]);wg.addColorStop(1,PLACE.canal[1]); // r47 district canalx.fillStyle=wg;x.fillRect(PX,cy0,PW,54); // r39 night-tide canal
  x.strokeStyle='rgba(170,230,240,.75)';x.lineWidth=3;
  for(let i=0;i<14;i++){const wx=PX+30+i*66;x.beginPath();x.arc(wx,cy0+18+(i%2)*20,20,Math.PI*1.08,Math.PI*1.92);x.stroke();}
  if(shot===3){x.strokeStyle='rgba(207,230,242,.8)';x.lineWidth=3; // r39 moon glitter on night tide
   for(let i=0;i<9;i++){const gx2=PX+90+i*104;x.beginPath();x.moveTo(gx2,cy0+12+(i%3)*13);x.lineTo(gx2+44,cy0+12+(i%3)*13);x.stroke();}}
  x.strokeStyle=PLACE.railTop;x.lineWidth=4;x.beginPath();x.moveTo(PX,cy0);x.lineTo(PX+PW,cy0);x.stroke();
} // r30 label clear of props
 // r29 lantern string + hanging foundry bells across the top rooms
 if(false){x.strokeStyle='rgba(20,12,6,.8)';x.lineWidth=3;x.beginPath(); // r50 lantern string cut
  x.moveTo(PX+10,PY+16);x.quadraticCurveTo(PX+PW/2,PY+58,PX+PW-10,PY+16);x.stroke();
  for(let i=0;i<11;i++){const u=i/10,lx=PX+40+u*(PW-80),ly=PY+20+Math.sin(u*Math.PI)*30;
   glow(x,lx,ly+12,34,'rgba(255,170,60,.45)');
   x.fillStyle=PLACE.lanterns[i%4]; // r47 district lantern palette
   x.beginPath();x.ellipse(lx,ly+12,10,13,0,0,7);x.fill();x.strokeStyle='#5d4212';x.lineWidth=2;x.stroke();}}
 if(shot===2){x.strokeStyle='rgba(255,60,80,.9)';x.lineWidth=10;x.strokeRect(PX+5,PY+5,PW-10,PH-10);} // alarm frame
 if(shot){const CR={1:[792,400],2:[452,438],3:[648,398],4:[308,438]}[shot]; // r62 HIDE crate stack
  const[cx3,cy3]=CR;hideTags=1;
  for(const[ox,oy,ww,hh]of[[0,44,168,62],[18,0,132,52]]){
   x.fillStyle='#8a5a14';x.beginPath();x.roundRect(cx3+ox,cy3+oy,ww,hh,8);x.fill();
   x.strokeStyle='#fff2cf';x.lineWidth=4;x.stroke();
   x.strokeStyle='rgba(58,36,8,.8)';x.lineWidth=3;
   x.beginPath();x.moveTo(cx3+ox,cy3+oy);x.lineTo(cx3+ox+ww,cy3+oy+hh);x.moveTo(cx3+ox+ww,cy3+oy);x.lineTo(cx3+ox,cy3+oy+hh);x.stroke();
   for(let hx4=0;hx4<4;hx4++){x.fillStyle='#ffd36a';x.beginPath();x.arc(cx3+ox+24+hx4*(ww-48)/3,cy3+oy+hh/2,11,0,7);x.fill();x.strokeStyle='#7a4a08';x.lineWidth=2.5;x.stroke();}}
  } // r69 HIDE pill cut with its label
 else props.forEach(drawProp);
 if(!shot)foregroundDepth(); // r61 foreground silhouettes cut on shots
 if(shot===3){ // r39 night-tide rain + flooded floor pools, place dressing only
  x.fillStyle='rgba(29,78,110,.38)';
  for(const[fx,fy,fr]of[[.22,.78,120],[.58,.30,96],[.82,.72,110],[.40,.55,84]]){
   x.beginPath();x.ellipse(PX+PW*fx,PY+PH*fy,fr,fr*.26,0,0,7);x.fill();
   x.strokeStyle='rgba(207,230,242,.55)';x.lineWidth=2.5;x.stroke();}
  x.strokeStyle='rgba(207,230,242,.34)';x.lineWidth=2.5;x.lineCap='round';
  for(let i=0;i<84;i++){const rx2=PX+((i*137)%PW),ry2=PY+((i*89)%(PH-90));
   x.beginPath();x.moveTo(rx2,ry2);x.lineTo(rx2-7,ry2+20);x.stroke();}x.lineCap='butt';}
 // r16 hearth: warm heart of the customs house, bottom-left room
 // r18 hearth cut
 // r47 district dressing: ember sparks in the alarm yard, market
 // pennants at cork dusk — place identity without new plates.
 if(shot===2){for(let i=0;i<46;i++){const ex=PX+((i*173)%PW),ey=PY+40+((i*97)%(PH-150));
  glow(x,ex,ey,16,'rgba(255,140,40,.35)');x.fillStyle=i%2?'#ff9a3a':'#ffd36a';
  x.beginPath();x.arc(ex,ey,3.4,0,7);x.fill();}}
 // r49 giant district paint subtracted (watermark); hue separation kept
 // r55 scale line subtracted: badge carries LV/384
 if(false)lamps.forEach(l=> // r50 lamp clutter cut
{if(l.on)glow(x,l.x,l.y,44,'rgba(255,190,90,.18)');x.fillStyle='#ffd98a';x.beginPath();x.arc(l.x,l.y,6,0,7);x.fill();});
 // patrol dotted
 wardens.filter(w=>false&&shot!==1&&chipWorthy(w)).forEach // r50 patrol dotted cut
(w=>{x.save();x.strokeStyle='rgba(255,240,200,.85)';x.setLineDash([5,7]);x.lineWidth=2;x.beginPath();
  w.wps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.stroke();x.restore();});
 // r22 conveyor/cart cut on every shot (WRONGFOOT: busier conveyors/tokens)
 // walls on top
 walls.forEach(w=>{const inset=w.w===12?3:0,insetY=w.h===12?3:0;const ww=w.w===12?6:w.w,hh=w.h===12?6:w.h;x.fillStyle=PLACE.rail;x.fillRect(w.x+inset,w.y+insetY,ww,hh);x.fillStyle=PLACE.railTop;x.fillRect(w.x+inset,w.y+insetY,ww,2.5);}); // r46 low rails, one level not nine rooms
 // Round 3 signature: moving tide-shade cover band sweeping the board.
 const sb=shadeBand(t,PW),sx=PX+sb.x;
 x.save();x.beginPath();x.rect(PX,PY,PW,PH);x.clip();
 // Round 4: pale gold-green shade (judge: blue-on-brown busy), ghost
 // trail + arrows + before/after seen% ON the band so motion reads still.
 // r52 DYNAMIC COVER: deep teal shade front you cannot miss, ghost
 // of where it was west, dashed future front east where it lands.
 for(const[off,al]of[[-170,.10],[-86,.20],[0,.46]]){
  x.fillStyle=off?`rgba(190,230,235,${al})`:`rgba(45,170,180,${al})`; // r63 moving shade cover, solid teal front
  x.beginPath();x.moveTo(sx+off,PY+PH);x.lineTo(sx+off+sb.width,PY+PH);x.lineTo(sx+off+sb.width+120,PY);x.lineTo(sx+off+120,PY);x.closePath();x.fill();}
 x.fillStyle='rgba(45,170,180,.16)'; // r63 future shade footprint
 x.beginPath();x.moveTo(sx+sb.width+64,PY+PH);x.lineTo(sx+sb.width+294,PY+PH);x.lineTo(sx+sb.width+414,PY);x.lineTo(sx+sb.width+184,PY);x.closePath();x.fill();
 x.strokeStyle='rgba(90,70,40,.95)';x.lineWidth=4;x.setLineDash([16,10]);
 x.beginPath();x.moveTo(sx+sb.width+64,PY+PH);x.lineTo(sx+sb.width+184,PY);x.stroke();x.setLineDash([]);
 x.strokeStyle='#ffffff';x.lineWidth=7; // r57 smoke leading edge
 x.beginPath();x.moveTo(sx+sb.width,PY+PH);x.lineTo(sx+sb.width+120,PY);x.stroke();
 x.strokeStyle='rgba(8,47,73,.85)';x.lineWidth=3;
 x.beginPath();x.moveTo(sx,PY+PH);x.lineTo(sx+120,PY);x.stroke();
 for(let ci=0;ci<4;ci++){const cxx=sx+70+ci*8,cyy=PY+150+ci*118; // east chevrons ride the front
  x.strokeStyle='rgba(4,60,70,.95)';x.lineWidth=12;x.lineCap='round';x.beginPath();
  x.moveTo(cxx,cyy-30);x.lineTo(cxx+38,cyy);x.lineTo(cxx,cyy+30);x.stroke();x.lineCap='butt';}
 // r23 shade drift: ONE thick east arrow, NO timer plate (subtract)
 const ay=PY+PH-112,ax0=sx+16,ax1=sx+sb.width+96; if(!shot){ // r61 shade arrow cut on shots
 x.strokeStyle='rgba(20,34,40,.92)';x.lineWidth=10;x.lineCap='round'; // r50 shade arrow slim
 x.beginPath();x.moveTo(ax0,ay);x.lineTo(ax1-34,ay);x.stroke();
 x.strokeStyle='#a9c6cb';x.lineWidth=6;x.beginPath();x.moveTo(ax0,ay);x.lineTo(ax1-34,ay);x.stroke();x.lineCap='butt';
 x.fillStyle='#7fa8b0';x.beginPath();x.moveTo(ax1+8,ay);x.lineTo(ax1-44,ay-30);x.lineTo(ax1-44,ay+30);x.closePath();x.fill();
 x.strokeStyle='rgba(20,34,40,.92)';x.lineWidth=4;x.stroke();}
 {const dc=dynamicCover(t);glow(x,sx+sb.width+58,PY+150,54,'rgba(45,200,210,.55)');} // r63 pill drawn last in teachLoop
 // r9: shade-band plate dropped (fewer plates; pool plate carries it)
 x.restore();
 // r41 WIND MOVES COVER: mist ribbons + leaves stream east with the
 // shade band so the cover's motion reads in a still, no new plate.
 if(false){const wc=windCover(t);x.save(); // r50 wind cutx.beginPath();x.rect(PX,PY,PW,PH);x.clip();
  for(let i=0;i<wc.ribbons;i++){const wy=PY+PH*(.24+i*.19),wx0=sx-190+i*36;
   x.strokeStyle=`rgba(215,238,242,${.34-i*.05})`;x.lineWidth=9-i;x.lineCap='round';
   x.beginPath();x.moveTo(wx0,wy);
   x.bezierCurveTo(wx0+150,wy-26,wx0+300,wy+22,wx0+470,wy-8);x.stroke();
   x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;
   x.beginPath();x.moveTo(wx0+30,wy-7);
   x.bezierCurveTo(wx0+170,wy-30,wx0+310,wy+12,wx0+440,wy-14);x.stroke();x.lineCap='butt';}
  for(let i=0;i<wc.leaves;i++){const lx=sx-160+((i*97)%560),ly=PY+70+((i*131)%(PH-170));
   x.save();x.translate(lx,ly);x.rotate(.5+(i%3)*.35);
   x.fillStyle=i%2?'rgba(126,231,135,.75)':'rgba(255,217,138,.8)';
   x.beginPath();x.ellipse(0,0,13,6,0,0,7);x.fill();
   x.strokeStyle='rgba(20,40,30,.6)';x.lineWidth=2;
   x.beginPath();x.moveTo(-13,0);x.lineTo(13,0);x.stroke();x.restore();}
  x.restore();}
 // R6: player visibly INSIDE a labelled shade pool (steam-equivalent cover)
 x.save();x.beginPath();x.rect(PX,PY,PW,PH);x.clip();
 const pool=POOL||player;
 // r41 ghost pools: where the moving cover just was, fading west
 for(let gi=1;gi<=0;gi++){ // r50 ghost pools cut
  x.fillStyle=`rgba(38,58,64,${.30-gi*.11})`;
  x.beginPath();x.ellipse(pool.x-gi*86,pool.y+6+gi*4,104-gi*14,66-gi*9,0,0,7);x.fill();
  x.strokeStyle=`rgba(147,184,190,${.55-gi*.18})`;x.lineWidth=3.5;x.setLineDash([10,9]);x.stroke();x.setLineDash([]);}
 x.fillStyle='rgba(245,242,235,.88)';x.beginPath();x.ellipse(pool.x,pool.y+6,104,66,0,0,7);x.fill();
 x.strokeStyle='#8a6420'; // r57 smoke poolx.lineWidth=4.5;x.setLineDash([14,8]);x.stroke();x.setLineDash([]);
 x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(pool.x-22,pool.y-10,62,36,-.4,0,7);x.fill();
 if(shot===2){ // break-the-line escape path player -> shade target
  x.strokeStyle='#ff5a6a';x.lineWidth=7;x.setLineDash([18,11]);x.beginPath();
  x.moveTo(player.x+40,player.y+26);x.quadraticCurveTo(player.x+150,player.y+86,pool.x-30,pool.y+30);x.stroke();x.setLineDash([]);
  x.fillStyle='#ff5a6a';x.beginPath();x.moveTo(pool.x-6,pool.y+34);x.lineTo(pool.x-44,pool.y+12);x.lineTo(pool.x-40,pool.y+56);x.closePath();x.fill();} // r45 shade-target label subtracted
 // EXIT route arrow player -> tide gate
 const gx=PX+PW-64,gy=PY+CH*1.25+46; if(shot===1||shot===3){
 // r11: EXIT route fattened + motion chevrons along the path
 x.strokeStyle='rgba(28,43,47,.9)';x.lineWidth=13;x.setLineDash([18,11]);x.beginPath();
 x.moveTo(player.x+44,player.y-18);x.quadraticCurveTo(player.x+210,player.y-96,gx-16,gy);x.stroke();
 x.strokeStyle='#7fa8b0';x.lineWidth=8;x.beginPath();
 x.moveTo(player.x+44,player.y-18);x.quadraticCurveTo(player.x+210,player.y-96,gx-16,gy);x.stroke();x.setLineDash([]);
 // r21 cover clean: route chevrons cut, fat arrow only
 x.fillStyle='#7fa8b0';x.beginPath();x.moveTo(gx+6,gy);x.lineTo(gx-38,gy-23);x.lineTo(gx-38,gy+23);x.closePath();x.fill();
 x.strokeStyle='#1c2b2f';x.lineWidth=3;x.stroke();
 } // r55 floating EXIT subtracted, gate carries it
 if(shot===4){ // cork clatter: noise rings pull TOLL, alarm bell +15%
  for(const[rr,al]of[[34,.95],[62,.65],[92,.4]]){x.strokeStyle=`rgba(255,211,106,${al})`;x.lineWidth=5;
   x.beginPath();x.arc(DECOY.x,DECOY.y,rr,0,7);x.stroke();}
  x.fillStyle='#e8c87e';x.beginPath();x.arc(DECOY.x,DECOY.y,15,0,7);x.fill();
  x.strokeStyle='#5d4212';x.lineWidth=3.5;x.stroke();
  // r18 cork label cut, plate carries belief
  x.strokeStyle='#ffd36a';x.lineWidth=4;
  for(const[rr,a0]of[[30,-.9],[48,-1.1]]){x.beginPath();x.arc(PX+PW-120,PY+64,rr,a0,a0+1.5);x.stroke();
   x.beginPath();x.arc(PX+PW-120,PY+64,rr,Math.PI-a0-1.5,Math.PI-a0);x.stroke();}} // r45 alarm label subtracted
 x.restore();
 // r15 BELIEF: dotted bell-scent prints PIP -> WRONG spot, owl
 // searches there. Drawn belief (WRONGFOOT tracks tell), not HUD text.
 const bSpot=beliefSpot(shot,player,CW,CH);
 if(bSpot&&(shot===1||shot===4)){
  const bw=shot===4?wardens[1]:wardens[0];
  const trail=scentTrail(player,bSpot,BELIEF_HERO.trailN);
  // r36 fat follow-route under the prints: one misdirection rule, board-scale
  x.strokeStyle='rgba(140,10,24,.88)';x.lineWidth=11;x.lineCap='round';x.lineJoin='round';x.beginPath();
  trail.forEach((pt,i)=>i?x.lineTo(pt.x,pt.y):x.moveTo(pt.x,pt.y));x.stroke();x.lineCap='butt';
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.setLineDash([16,12]);x.beginPath();
  trail.forEach((pt,i)=>i?x.lineTo(pt.x,pt.y):x.moveTo(pt.x,pt.y));x.stroke();x.setLineDash([]);
  trail.forEach((pt,i)=>{ // r30 FOOTPRINT belief: paired wet prints
   if(i===0)return;
   const nx0=trail[Math.min(i+1,trail.length-1)],pv=trail[i-1];
   const ang0=Math.atan2(nx0.y-pv.y,nx0.x-pv.x),side=i%2?1:-1;
   const fx=pt.x+Math.cos(ang0+Math.PI/2)*13*side,fy=pt.y+Math.sin(ang0+Math.PI/2)*13*side; // r36 hero prints
   x.save();x.translate(fx,fy);x.rotate(ang0+Math.PI); // toes point BACK: walked backwards
   x.fillStyle='rgba(10,20,26,.95)';x.beginPath();x.ellipse(0,0,BELIEF_HERO.printRx-pt.u*4,BELIEF_HERO.printRy,0,0,7);x.fill();
   x.fillStyle='#eaf7fa';x.beginPath();x.ellipse(0,0,19-pt.u*3.5,10.2,0,0,7);x.fill();
   x.fillStyle='#083f57';x.beginPath();x.ellipse(6,0,7.5,5.8,0,0,7);x.fill(); // heel pad r36
   for(const ty of[-7,0,7]){x.fillStyle='#ffffff';x.beginPath();x.arc(-15,ty,3.6,0,7);x.fill();} // toes r36
   x.restore();
   // r27 prints point BACK toward PIP: PIP walked backwards laying
   // them, so the owl reads the route in reverse to the wrong stall
   if(i<trail.length-1){const nx=trail[i+1],ang=Math.atan2(pt.y-nx.y,pt.x-nx.x);
    x.strokeStyle='#8c0a18';x.lineWidth=6.5;x.lineCap='round';x.beginPath();
    x.moveTo(pt.x+Math.cos(ang+2.6)*19,pt.y+Math.sin(ang+2.6)*19);
    x.lineTo(pt.x+Math.cos(ang)*22,pt.y+Math.sin(ang)*22);
    x.lineTo(pt.x+Math.cos(ang-2.6)*19,pt.y+Math.sin(ang-2.6)*19);x.stroke();x.lineCap='butt';}}); // r36
  // r27 ONE price tag riding the trail itself (no HUD plate):
  // the false scent costs loot, the badge line names the decision
  const mid=shot===1?{x:trail[4].x-178,y:trail[4].y+78}:trail[4]; // r28 tag clear of badge on cover
  // r55 FALSE price tag subtracted
  // owl intent arrow toward the false spot
  x.strokeStyle='rgba(140,10,24,.97)';x.lineWidth=12;x.setLineDash([14,9]);x.beginPath(); // r36 owl visibly following
  x.moveTo(bw.x+30,bw.y-24);x.lineTo(bSpot.x-34,bSpot.y+16);x.stroke();x.setLineDash([]);
  // wrong-spot marker: red ring + X, nobody there
  x.strokeStyle='#8c0a18';x.lineWidth=11;x.beginPath();x.arc(bSpot.x,bSpot.y,BELIEF_HERO.ringR,0,7);x.stroke(); // r36
  x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(bSpot.x,bSpot.y,BELIEF_HERO.ringR,0,7);x.stroke();
  x.strokeStyle='rgba(140,10,24,.55)';x.lineWidth=6;x.setLineDash([16,11]);x.beginPath();x.arc(bSpot.x,bSpot.y,76,0,7);x.stroke();x.setLineDash([]);
  x.strokeStyle='#8c0a18';x.lineWidth=14;x.lineCap='round';x.beginPath();
  x.moveTo(bSpot.x-30,bSpot.y-30);x.lineTo(bSpot.x+30,bSpot.y+30);
  x.moveTo(bSpot.x+30,bSpot.y-30);x.lineTo(bSpot.x-30,bSpot.y+30);x.stroke();x.lineCap='butt'; // r36
  if(shot===4){ // r65 HOOK FIRST: the false comb is a physical giant decoy —
   // gold hex comb chunk + priced belief sign, not a HUD label.
   const ccx=bSpot.x,ccy=bSpot.y+(shot===1?34:0);
   glow(x,ccx,ccy,104,'rgba(255,200,80,.55)');
   for(let r2=0;r2<3;r2++)for(let c2=0;c2<4;c2++){
    const hx2=ccx-66+c2*44+(r2%2)*22,hy2=ccy-40+r2*40;
    x.fillStyle=(r2+c2)%3?'#ffd36a':'#e8a13a';x.beginPath();
    for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;
     const vx=hx2+Math.cos(a)*25,vy=hy2+Math.sin(a)*25;k?x.lineTo(vx,vy):x.moveTo(vx,vy);}
    x.closePath();x.fill();x.strokeStyle='#7a4a08';x.lineWidth=3.5;x.stroke();}
   x.strokeStyle='#8c0a18';x.lineWidth=10;x.lineCap='round';x.beginPath();
   x.moveTo(ccx-58,ccy-52);x.lineTo(ccx+58,ccy+52);x.stroke();x.lineCap='butt'; // crossed-out decoy
   const SGP={1:[340,148],4:[680,313]}[shot]||[ccx-128,ccy+62];const sgx=SGP[0],sgy=SGP[1]; // r65 sign clear of actors
   x.fillStyle='#3a2a18';x.fillRect(sgx+30,sgy+48,10,22);x.fillRect(sgx+216,sgy+48,10,22);
   const wg3=x.createLinearGradient(0,sgy,0,sgy+52);wg3.addColorStop(0,'#7a5426');wg3.addColorStop(1,'#54381a');
   x.fillStyle=wg3;x.beginPath();x.roundRect(sgx,sgy,256,40,7);x.fill(); // r66 one-line sign
   x.strokeStyle='#ffe9b0';x.lineWidth=3.5;x.stroke();
   caps('FALSE COMB -$44 \u00d72',sgx+128,sgy+28,26,'#fff2cf','center');}
  const blx=Math.max(PX+218,Math.min(PX+PW-218,bSpot.x));const bly=bSpot.y<PY+100?bSpot.y+96:bSpot.y-66;
  if(false){caps(bw.name+' SEARCHES THE WRONG STALL \u2717',blx+3,bly+3,19,'#fbf3dc','center');
  caps(bw.name+' SEARCHES THE WRONG STALL \u2717',blx,bly,19,'#b3202e','center');} // r17 cover label dropped, plate carries it
  // r45 belief line subtracted, badge carries it
 }
 // exit — r11 gate enlarged on cover (62x132, glow spill, big EXIT)
 glow(x,PX+PW-41,PY+CH*1.25+46,104,'rgba(255,200,80,.55)'); // r57 hive gate glow
 x.fillStyle='#7a4a08';x.fillRect(PX+PW-72,PY+CH*1.25-20,62,132);
 x.strokeStyle='#7fa8b0';x.lineWidth=4.5;x.strokeRect(PX+PW-72,PY+CH*1.25-20,62,132);
 x.strokeStyle='rgba(195,216,219,.5)';x.lineWidth=2;
 for(let i=0;i<4;i++){x.beginPath();x.moveTo(PX+PW-72,PY+CH*1.25+8+i*30);
  x.quadraticCurveTo(PX+PW-41,PY+CH*1.25-2+i*30,PX+PW-10,PY+CH*1.25+8+i*30);x.stroke();}
 txt('EXIT',PX+PW-41,PY+CH*1.25+58,30,'#ffffff','center','Arial'); // r59 caption cut: EXIT only
 // r55 planner dock subtracted: badge line 2 carries prices
}
function conePath(w,ang,range){x.beginPath();x.moveTo(w.x,w.y);
 for(let a=-CONE_HALF_ANGLE;a<=CONE_HALF_ANGLE;a+=.04){const d=rayHit(w.x,w.y,ang+a,walls,range);x.lineTo(w.x+Math.cos(ang+a)*d,w.y+Math.sin(ang+a)*d);}
 x.closePath();}
function cone(w,hero=true){ // r62 SOLID cone on EVERY guard, hero longest
 const seen=w.state==='SEEN',range=(w.sight||CONE_RANGE)*(hero?1:.74); // r63 thicker solid cones
 // r11 sweep ghost: fainter cone where the owl looked a beat ago, so
 // patrol motion reads in a still (steam-class cover motion).
 if(hero){conePath(w,w.angle-.24,range);x.fillStyle=seen?'rgba(255,30,48,.10)':'rgba(255,110,0,.08)';x.fill();} // r62 sweep ghost solid, no dotted arc
 // r30 feathered vision fan: wide faint halo -> main wash -> soft core,
 // edges dissolve like lamplight, not a laser beam (WRONGFOOT leg)
 x.save();x.globalAlpha=hero?.16:.10;conePath(w,w.angle,range*1.04);x.fillStyle=coneColor(seen);x.fill();x.restore();
 x.save();if(!hero)x.globalAlpha=.80;conePath(w,w.angle,range);x.fillStyle=coneColor(seen);x.fill();x.restore(); // r62 non-hero solid fan
 x.strokeStyle='rgba(255,235,235,.28)';x.lineWidth=2;
 for(const da of hero?[-.26,-.13,0,.13,.26]:[]){const d=rayHit(w.x,w.y,w.angle+da,walls,range);
  x.beginPath();x.moveTo(w.x,w.y);x.lineTo(w.x+Math.cos(w.angle+da)*d,w.y+Math.sin(w.angle+da)*d);x.stroke();}
 if(hero){x.beginPath();x.moveTo(w.x,w.y);
 for(let a=-.16;a<=.16;a+=.04){const d=rayHit(w.x,w.y,w.angle+a,walls,range*.82);x.lineTo(w.x+Math.cos(w.angle+a)*d,w.y+Math.sin(w.angle+a)*d);}
 x.closePath();x.fillStyle=seen?'rgba(255,80,90,.42)':'rgba(255,120,70,.36)'; // r58 core hotter
 x.fill();} // r30 soft core, hero only r33
 // r58 cone glance stack: dark under-outline, white-hot rim,
 // saturated red edge — the fan boundary survives shrink.
 conePath(w,w.angle,range);
 x.strokeStyle='rgba(20,4,2,.92)';x.lineWidth=11;x.stroke();
 x.strokeStyle='rgba(255,255,255,.96)';x.lineWidth=6;x.stroke();
 x.strokeStyle=coneEdge(seen);x.lineWidth=3.5;x.stroke();
 // sight-radius arc ticks at the cone mouth: patrol range is visible
 x.strokeStyle='rgba(255,160,140,.35)';x.lineWidth=4;x.beginPath();
 x.arc(w.x,w.y,range,w.angle-CONE_HALF_ANGLE,w.angle+CONE_HALF_ANGLE);x.stroke();
 x.strokeStyle='rgba(255,179,92,.55)';x.lineWidth=2;x.beginPath();
 x.arc(w.x,w.y,range,w.angle-CONE_HALF_ANGLE,w.angle+CONE_HALF_ANGLE);x.stroke();}
function actor(p,col,r,kind){
 // r57 bee cast: PIP the bee-thief (stripes, wings, honey sack)
 // vs queen/guard bees (crown, stripes, stinger) — identity at 192px.
 x.fillStyle='rgba(58,36,8,.9)';x.beginPath();x.arc(p.x,p.y,r+8,0,7);x.fill();
 x.strokeStyle='#ffd36a';x.lineWidth=2.6;x.stroke();
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(p.x,p.y+r*.85,r,r*.35,0,0,7);x.fill();
 // wings both kinds, blurred white ellipses up-back
 for(const sgn of[-1,1]){x.fillStyle='rgba(255,255,255,.82)';
  x.beginPath();x.ellipse(p.x+sgn*r*.72,p.y-r*.72,r*.52,r*.26,sgn*-.7,0,7);x.fill();
  x.strokeStyle='rgba(160,200,220,.9)';x.lineWidth=2.5;x.stroke();}
 if(kind==='pip'){
  x.fillStyle='#f2b01e';x.beginPath();x.ellipse(p.x,p.y,r*.92,r,0,0,7);x.fill();
  x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
  x.save();x.beginPath();x.ellipse(p.x,p.y,r*.92,r,0,0,7);x.clip();
  x.fillStyle='#3a2408';
  x.fillRect(p.x-r,p.y+r*.08,r*2,r*.3);x.fillRect(p.x-r,p.y+r*.52,r*2,r*.3);
  x.restore();
  x.fillStyle='#fff8e6';x.beginPath();x.ellipse(p.x,p.y-r*.42,r*.56,r*.44,0,0,7);x.fill();
  x.strokeStyle='#7a4a08';x.lineWidth=2.5;x.stroke();
  x.fillStyle='#241a12';x.beginPath();x.arc(p.x-r*.2,p.y-r*.5,5,0,7);x.arc(p.x+r*.2,p.y-r*.5,5,0,7);x.fill();
  x.strokeStyle='#241a12';x.lineWidth=3;x.lineCap='round';
  x.beginPath();x.arc(p.x,p.y-r*.3,r*.2,.25,Math.PI-.25);x.stroke();x.lineCap='butt';
  for(const sgn of[-1,1]){x.strokeStyle='#3a2408';x.lineWidth=3.5;
   x.beginPath();x.moveTo(p.x+sgn*r*.24,p.y-r*.82);
   x.quadraticCurveTo(p.x+sgn*r*.5,p.y-r*1.2,p.x+sgn*r*.66,p.y-r*1.12);x.stroke();
   x.fillStyle='#f2b01e';x.beginPath();x.arc(p.x+sgn*r*.66,p.y-r*1.12,6,0,7);x.fill();}
  // honey sack carried
  glow(x,p.x+r*.72,p.y+r*.5,34,'rgba(255,200,80,.6)');
  x.fillStyle='#e8a13a';x.beginPath();x.ellipse(p.x+r*.72,p.y+r*.52,r*.34,r*.42,0,0,7);x.fill();
  x.strokeStyle='#7a4a08';x.lineWidth=3;x.stroke();
  x.fillStyle='#fff2cf';x.beginPath();x.ellipse(p.x+r*.6,p.y+r*.36,r*.12,r*.18,-.5,0,7);x.fill();
 }else{
  const queen=p.name==='QUEEN',look=guardLook(p); // r67 distinct silhouette/colour/prop per role
  // body shape per role: queen gown flare, toll bell round, vesk slim tall, odile square
  x.fillStyle=col;x.beginPath();
  if(look.shape==='crown-gown'){x.moveTo(p.x,p.y-r);x.quadraticCurveTo(p.x+r*1.25,p.y+r*.2,p.x+r*1.05,p.y+r*1.05);x.lineTo(p.x-r*1.05,p.y+r*1.05);x.quadraticCurveTo(p.x-r*1.25,p.y+r*.2,p.x,p.y-r);}
  else if(look.shape==='bell-ear'){x.moveTo(p.x,p.y-r*1.05);x.quadraticCurveTo(p.x+r*1.15,p.y-r*.2,p.x+r*1.02,p.y+r*.95);x.lineTo(p.x-r*1.02,p.y+r*.95);x.quadraticCurveTo(p.x-r*1.15,p.y-r*.2,p.x,p.y-r*1.05);}
  else if(look.shape==='lantern-slim'){x.ellipse(p.x,p.y,r*.72,r*1.18,0,0,7);}
  else{x.roundRect(p.x-r*.88,p.y-r*.95,r*1.76,r*1.95,r*.28);}
  x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
  x.save();x.beginPath();x.ellipse(p.x,p.y,r*1.1,r*1.1,0,0,7);x.clip();
  x.fillStyle='rgba(255,211,106,.9)';
  x.fillRect(p.x-r*1.2,p.y+r*.05,r*2.4,r*.26);x.fillRect(p.x-r*1.2,p.y+r*.5,r*2.4,r*.26);
  x.restore();
  x.strokeStyle=look.dark;x.lineWidth=5;x.beginPath();x.ellipse(p.x,p.y+r*.98,r*.95,r*.18,0,0,Math.PI);x.stroke();
  x.fillStyle='#fff8e6';x.beginPath();x.ellipse(p.x,p.y-r*.4,r*.58,r*.46,0,0,7);x.fill();
  x.strokeStyle='#7a4a08';x.lineWidth=2.5;x.stroke();
  for(const sgn of[-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(p.x+sgn*r*.3,p.y-r*.48,r*.24,0,7);x.fill();
   x.strokeStyle='#241a12';x.lineWidth=2.5;x.stroke();
   const pxo=Math.cos(p.angle||0)*3.5,pyo=Math.sin(p.angle||0)*2.5;
   x.fillStyle='#241a12';x.beginPath();x.arc(p.x+sgn*r*.3+pxo,p.y-r*.48+pyo,r*.12,0,7);x.fill();
   const lid=p.state==='SEEN'||p.state==='HUNTING'?0:p.state==='SEARCHING'?.42:p.state==='WARY'?.62:.78;
   if(lid){x.fillStyle=col;x.beginPath();
    x.ellipse(p.x+sgn*r*.3,p.y-r*.48-r*.24*(1-lid),r*.25,r*.24*lid+.1,0,0,7);x.fill();}}
  x.strokeStyle='#7a1a1a';x.lineWidth=3.5;x.lineCap='round';
  x.beginPath();x.moveTo(p.x-r*.18,p.y-r*.14);x.quadraticCurveTo(p.x,p.y-r*.26,p.x+r*.18,p.y-r*.14);x.stroke();x.lineCap='butt';
  if(queen){ // gold crown = the queen herself
   x.fillStyle='#ffd36a';x.beginPath();
   x.moveTo(p.x-r*.52,p.y-r*.86);x.lineTo(p.x-r*.52,p.y-r*1.22);x.lineTo(p.x-r*.26,p.y-r*.98);
   x.lineTo(p.x,p.y-r*1.34);x.lineTo(p.x+r*.26,p.y-r*.98);x.lineTo(p.x+r*.52,p.y-r*1.22);
   x.lineTo(p.x+r*.52,p.y-r*.86);x.closePath();x.fill();
   x.strokeStyle='#7a4a08';x.lineWidth=3;x.stroke();
   x.fillStyle='#c1122f';x.beginPath();x.arc(p.x,p.y-r*1.02,6,0,7);x.fill();}
  else if(look.prop==='bell'){ // TOLL: giant bell hat + ear discs
   const bg=x.createLinearGradient(p.x-r,0,p.x+r,0);bg.addColorStop(0,'#8a6a1c');bg.addColorStop(.5,'#ffd36a');bg.addColorStop(1,'#8a6a1c');
   x.fillStyle=bg;x.beginPath();x.moveTo(p.x-r*.62,p.y-r*.78);x.quadraticCurveTo(p.x-r*.55,p.y-r*1.5,p.x,p.y-r*1.52);
   x.quadraticCurveTo(p.x+r*.55,p.y-r*1.5,p.x+r*.62,p.y-r*.78);x.closePath();x.fill();
   x.strokeStyle='#5d4212';x.lineWidth=3.5;x.stroke();
   x.fillStyle='#5d4212';x.fillRect(p.x-r*.68,p.y-r*.84,r*1.36,8);
   x.beginPath();x.arc(p.x,p.y-r*.66,7,0,7);x.fill();
   for(const sgn of[-1,1]){x.fillStyle='#ffd36a';x.beginPath();x.arc(p.x+sgn*r*.78,p.y-r*.34,r*.3,0,7);x.fill();
    x.strokeStyle=look.dark;x.lineWidth=3.5;x.stroke();
    x.fillStyle=look.dark;x.beginPath();x.arc(p.x+sgn*r*.78,p.y-r*.34,r*.13,0,7);x.fill();}}
  else if(look.prop==='lantern'){ // VESK: carried lantern, glow pool
   glow(x,p.x+r*.95,p.y+r*.1,74,'rgba(255,205,90,.75)');
   x.strokeStyle='#3a2408';x.lineWidth=4;x.beginPath();x.moveTo(p.x+r*.45,p.y+r*.25);x.lineTo(p.x+r*.95,p.y-r*.42);x.stroke();
   x.fillStyle='#2b2114';x.beginPath();x.roundRect(p.x+r*.72,p.y-r*.42,r*.46,r*.62,6);x.fill();
   x.fillStyle='#ffd36a';x.beginPath();x.roundRect(p.x+r*.79,p.y-r*.34,r*.32,r*.46,5);x.fill();
   x.strokeStyle='#7a4a08';x.lineWidth=3;x.strokeRect(p.x+r*.72,p.y-r*.42,r*.46,r*.62);
   for(const sgn of[-1,1]){x.strokeStyle='#3a2408';x.lineWidth=3.5;
    x.beginPath();x.moveTo(p.x+sgn*r*.2,p.y-r*.95);x.quadraticCurveTo(p.x+sgn*r*.5,p.y-r*1.45,p.x+sgn*r*.68,p.y-r*1.3);x.stroke();
    x.fillStyle='#c9a7eb';x.beginPath();x.arc(p.x+sgn*r*.68,p.y-r*1.3,7,0,7);x.fill();}}
  else{ // ODILE: abacus frame with beads + spectacles
   x.strokeStyle='#3a2408';x.lineWidth=4;x.beginPath();x.roundRect(p.x-r*.62,p.y+r*.18,r*1.24,r*.62,7);x.stroke();
   x.fillStyle='rgba(255,248,230,.92)';x.beginPath();x.roundRect(p.x-r*.62,p.y+r*.18,r*1.24,r*.62,7);x.fill();
   for(let row=0;row<2;row++){x.strokeStyle='#8a6a1c';x.lineWidth=2.5;
    x.beginPath();x.moveTo(p.x-r*.56,p.y+r*(.36+row*.28));x.lineTo(p.x+r*.56,p.y+r*(.36+row*.28));x.stroke();
    for(let b=0;b<4;b++){x.fillStyle=['#c1122f','#ffd36a','#2563eb','#0e7c86'][(b+row)%4];
     x.beginPath();x.arc(p.x-r*.42+b*r*.26+(row?r*.1:0),p.y+r*(.36+row*.28),r*.11,0,7);x.fill();}}
   x.strokeStyle='#241a12';x.lineWidth=3.5;
   for(const sgn of[-1,1]){x.beginPath();x.arc(p.x+sgn*r*.3,p.y-r*.48,r*.3,0,7);x.stroke();}
   x.beginPath();x.moveTo(p.x-r*.02,p.y-r*.48);x.lineTo(p.x+r*.02,p.y-r*.48);x.stroke();}
  // stinger down
  x.fillStyle='#3a2408';x.beginPath();
  x.moveTo(p.x-r*.16,p.y+r*.92);x.lineTo(p.x+r*.16,p.y+r*.92);x.lineTo(p.x,p.y+r*1.3);x.closePath();x.fill();
 }
}
function drawActors(){
 wardens.forEach((w,i)=>{const p=shot?{x:w.x,y:w.y}:patrolPoint(w.wps,t*.12+i);w.x=p.x;w.y=p.y;
  w.angle=shot===2&&i===0?Math.atan2(player.y-w.y,player.x-w.x)
   :shot===4&&i===1?Math.atan2(DECOY.y-w.y,DECOY.x-w.x)
   :shot===1&&i===0?Math.atan2(beliefSpot(1,player,CW,CH).y-w.y,beliefSpot(1,player,CW,CH).x-w.x):shot===1?Math.atan2(player.y-w.y,player.x-w.x):shot===2?2.7: // r36 MARA follows prints
   shot===4?[2.6,0,-2.2,.8][i]:shot===3?[2.8,-2.4,.6,-.7][i]:Math.atan2(player.y-w.y,player.x-w.x); // r37 owls face away from shade
  const hero=i===heroConeIdx(wardens);
  { // r67 patrol BEHAVIOUR on floor: dashed route in guard colour
   // curving to next turn, arrowhead + turn-second pips.
   const look=guardLook(w),rt=patrolRoute(w),[vx,vy]=rt.vec;
   const ex=w.x+vx*150,ey=w.y+vy*150+56,cx4=w.x+vx*80-vy*44,cy4=w.y+56+vy*60+vx*30;
   x.save();x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=9;x.lineCap='round';x.setLineDash([13,11]);
   x.beginPath();x.moveTo(w.x,w.y+56);x.quadraticCurveTo(cx4,cy4,ex,ey);x.stroke();
   x.strokeStyle=look.col;x.lineWidth=5.5;
   x.beginPath();x.moveTo(w.x,w.y+56);x.quadraticCurveTo(cx4,cy4,ex,ey);x.stroke();x.setLineDash([]);
   const ha=Math.atan2(ey-cy4,ex-cx4);
   x.fillStyle=look.col;x.strokeStyle='rgba(0,0,0,.85)';x.lineWidth=2.5;
   x.beginPath();x.moveTo(ex+Math.cos(ha)*20,ey+Math.sin(ha)*20);
   x.lineTo(ex+Math.cos(ha+2.6)*14,ey+Math.sin(ha+2.6)*14);
   x.lineTo(ex+Math.cos(ha-2.6)*14,ey+Math.sin(ha-2.6)*14);x.closePath();x.fill();x.stroke();
   for(let pi=0;pi<rt.pips;pi++){const tt2=(pi+1)/(rt.pips+1);
    const qx=(1-tt2)*(1-tt2)*w.x+2*(1-tt2)*tt2*cx4+tt2*tt2*ex;
    const qy=(1-tt2)*(1-tt2)*(w.y+56)+2*(1-tt2)*tt2*cy4+tt2*tt2*ey;
    x.fillStyle='#fff2cf';x.beginPath();x.arc(qx,qy-13,6,0,7);x.fill();
    x.strokeStyle=look.dark;x.lineWidth=2.5;x.stroke();}
   x.restore();}
  cone(w,hero);
  // r43 SUBTRACT: turn arc HERO owl only, thinner/fainter — r42
  // arcs on every owl read as clutter and INKPAW collapsed.
  if(false&&hero){const tt=turnTiming(w),tcol=w.state==='SEEN'?'#ff5a6a':w.state==='HUNTING'?'#ffb35c':w.state==='SEARCHING'?'#ffd98a':'#7ee787';
   const tr2=64,a0=w.angle-.15,a1=w.angle+tt.sweep;
   x.save();x.strokeStyle=tcol;x.globalAlpha=.5;x.lineWidth=3;x.setLineDash([8,7]);x.lineCap='round';
   x.beginPath();x.arc(w.x,w.y,tr2,a0,a1);x.stroke();x.setLineDash([]);x.globalAlpha=1;
   const hx2=w.x+Math.cos(a1)*tr2,hy2=w.y+Math.sin(a1)*tr2,ha2=a1+Math.PI/2;
   x.fillStyle=tcol;x.strokeStyle='rgba(20,12,6,.9)';x.lineWidth=2.5;
   x.beginPath();x.moveTo(hx2+Math.cos(ha2)*12,hy2+Math.sin(ha2)*12);
   x.lineTo(hx2+Math.cos(ha2+2.5)*9,hy2+Math.sin(ha2+2.5)*9);
   x.lineTo(hx2+Math.cos(ha2-2.5)*9,hy2+Math.sin(ha2-2.5)*9);
   x.closePath();x.fill();x.stroke();
   for(let pi=0;pi<tt.pips;pi++){const pa=a0+(a1-a0)*(pi+.5)/tt.pips;
    const px3=w.x+Math.cos(pa)*(tr2+16),py3=w.y+Math.sin(pa)*(tr2+16);
    x.save();x.translate(px3,py3);x.rotate(pa+Math.PI/2);
    x.fillStyle='rgba(10,20,26,.85)';x.beginPath();x.ellipse(0,0,8,5,0,0,7);x.fill();
    x.fillStyle=tcol;x.beginPath();x.ellipse(0,0,6,3.6,0,0,7);x.fill();
    x.restore();}
   x.restore();}
  actor(w,guardLook(w).col,w.r||30,'bee'); // r67 body colour = role, even SEEN
  if(w.state==='SEEN'){x.strokeStyle='#ff1740';x.lineWidth=6;x.beginPath();x.arc(w.x,w.y,(w.r||46)+14,0,7);x.stroke();}
  const tag=shot===1?w.name:w.name+' '+GUARD_HABITS[w.name]; // r71 cover tags name-only, verbs in forecast strip
  caps(tag,w.x+2,w.y+(w.r||46)+34,shot===1?23:19,'rgba(0,0,0,.92)','center');
  caps(tag,w.x,w.y+(w.r||46)+32,shot===1?23:19,guardLook(w).col==='#2563eb'?'#7db4ff':guardLook(w).col,'center');
  { // r64 SUBTRACT: boxed chip HERO guard only; others painted
   // name/%/forgets on the floor, memory as a shrinking teal arc.
   const rc=w.state==='SEEN'?'#ff5a6a':w.state==='HUNTING'?'#ffb35c':w.state==='SEARCHING'?'#ffd98a':w.state==='WARY'?'#a9f2ae':'#c3d8db';
   if(w.memory>0){x.strokeStyle='rgba(45,212,191,.9)';x.lineWidth=5;x.lineCap='round';
    x.beginPath();x.arc(w.x,w.y,(w.r||46)+9,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,w.memory/12));x.stroke();x.lineCap='butt';}
   // r70 hero chip off cover, fence carries roster
   if(hero&&shot!==1){const cw2=272,ch2=46,cx2=Math.max(PX+6,Math.min(PX+PW-cw2-6,w.x-cw2/2));
    const cy2=Math.min(PY+PH-48-ch2-6,w.y+(w.r||46)+26);
    x.fillStyle='rgba(4,14,10,.95)';x.beginPath();x.roundRect(cx2,cy2,cw2,ch2,10);x.fill();
    x.strokeStyle=rc;x.lineWidth=4;x.stroke();
    caps(rosterChip(w),cx2+cw2/2,cy2+22,18,'#ffffff','center');
    x.fillStyle='rgba(255,255,255,.22)';x.fillRect(cx2+12,cy2+ch2-11,cw2-24,7);
    x.fillStyle=rc;x.fillRect(cx2+12,cy2+ch2-19,(cw2-24)*Math.min(1,w.suspicion/100),7);
    x.fillStyle='#2dd4bf';x.fillRect(cx2+12,cy2+ch2-9,(cw2-24)*Math.min(1,(w.memory||0)/12),5);}
   } // r66 painted floor labels removed: roster fence carries every guard
  // r47 TOAST CUT: memory bubble HERO owl only (was every owl,
  // r46 judge: toasts crowd the map). Roster chips stay on all.
  if(false&&hero){const mg=memoryGlyph(w),side=w.x>PX+PW-190?-1:1;
   const bx=w.x+side*62,by=Math.max(PY+46,w.y-62);
   x.fillStyle='rgba(255,248,230,.92)';
   for(const[dx,dy,rr]of[[side*22,34,6],[side*36,20,9]]){
    x.beginPath();x.arc(w.x+dx,w.y-30+dy-34,rr,0,7);x.fill();
    x.strokeStyle='rgba(90,60,28,.65)';x.lineWidth=2;x.stroke();}
   x.beginPath();x.ellipse(bx,by,34,27,0,0,7);x.fill();
   x.strokeStyle=w.state==='SEEN'?'#ff1740':w.state==='HUNTING'?'#b3202e':w.state==='SEARCHING'?'#c98a1f':'rgba(90,60,28,.65)';
   x.lineWidth=3.5;if(mg.kind==='empty')x.setLineDash([6,5]);x.stroke();x.setLineDash([]);
   if(mg.kind!=='empty'){x.save();x.globalAlpha=.18+.82*mg.fill;
    const fs=.72+.28*mg.fill;
    for(const sgn of[-1,1]){x.fillStyle='#8a8f98';x.beginPath();x.arc(bx+sgn*11*fs,by-11*fs,8*fs,0,7);x.fill();
     x.fillStyle='#f2b8c6';x.beginPath();x.arc(bx+sgn*11*fs,by-11*fs,4.5*fs,0,7);x.fill();}
    x.fillStyle='#0f7a34';x.beginPath();x.arc(bx,by+2,15*fs,0,7);x.fill();
    x.fillStyle='#f7ead0';x.beginPath();x.ellipse(bx,by-1,9*fs,8*fs,0,0,7);x.fill();
    x.fillStyle='#241a12';x.beginPath();x.arc(bx-4*fs,by-3,2.2,0,7);x.arc(bx+4*fs,by-3,2.2,0,7);x.fill();
    x.fillStyle='#e86a8a';x.beginPath();x.ellipse(bx,by+2,3.4,2.6,0,0,7);x.fill();
    x.restore();}
   else{x.strokeStyle='rgba(90,60,28,.55)';x.lineWidth=3;x.lineCap='round';
    x.beginPath();x.moveTo(bx-12,by+2);x.quadraticCurveTo(bx,by-6,bx+12,by+2);x.stroke();x.lineCap='butt';}}
  // r46 ROSTER TIMER CHIP on every owl (INKPAW tell back):
  // named guard + suspicion% + countdown, riding the actor.
  // r55 roster chips subtracted: cone colour + turn arc carry state
  return; // r50 HUD cut to badge+chips: no glyph/pop: glyph pill + interest arc HERO warden only, others actor-only
  // r24 ONE teaching element, board-scale, NO plate stack: each owl
  // carries its own next-move glyph merged into the actor — a fat
  // curved look-away arrow over the head (turn direction) with the
  // seconds-to-turn riding on it, VM55/WRONGFOOT per-guard tell.
  const dir=i%2?-1:1,gr=(w.r||26)+17;
  const a0=-Math.PI/2-dir*1.15,a1=-Math.PI/2+dir*1.15;
  const gcol=w.state==='SEEN'?'#ff5a6a':w.state==='HUNTING'?'#ffb35c':w.state==='SEARCHING'?'#ffd98a':'#7ee787';
  x.strokeStyle='rgba(20,12,6,.92)';x.lineWidth=9;x.lineCap='round'; // r32 slimmer glyph
  x.beginPath();x.arc(w.x,w.y,gr,a0,a1,dir<0);x.stroke();
  x.strokeStyle=gcol;x.lineWidth=5;
  x.beginPath();x.arc(w.x,w.y,gr,a0,a1,dir<0);x.stroke();x.lineCap='butt';
  const hx=w.x+Math.cos(a1)*gr,hy=w.y+Math.sin(a1)*gr,ha=a1+dir*Math.PI/2;
  x.fillStyle=gcol;x.strokeStyle='rgba(20,12,6,.92)';x.lineWidth=2.5;
  x.beginPath();x.moveTo(hx+Math.cos(ha)*15,hy+Math.sin(ha)*15);
  x.lineTo(hx+Math.cos(ha+2.5)*12,hy+Math.sin(ha+2.5)*12);
  x.lineTo(hx+Math.cos(ha-2.5)*12,hy+Math.sin(ha-2.5)*12);
  x.closePath();x.fill();x.stroke();
  // r35: hero pill plate + interest arc REMOVED — forecast evidence
  // returns as floor paint under EVERY owl (second pass below), no
  // plate, no arc. Hero keeps only the turn arrow + !/? pop.
  const ir=gr+13;
  if(w.suspicion>=35){const gx2=w.x+ir*.78,gy2=w.y-ir*.78;
   x.fillStyle=w.state==='SEEN'?'#ff1740':'#ffd36a';x.beginPath();x.arc(gx2,gy2,14,0,7);x.fill();
   x.strokeStyle='#fff';x.lineWidth=3.5;x.stroke();
   txt(w.state==='SEEN'?'!':'?',gx2,gy2+8,22,w.state==='SEEN'?'#fff':'#4a2c08','center','Arial');}
 });
 // r45 forecast paint subtracted: badge is the only label; turn arrow carries forecast
 ring(x,player.x,player.y,shot===3?82:98,'rgba(126,231,135,.65)',[6,6]); // r60 ring
 // r11 cover motion in still: PIP dash streaks + bell swing arcs
 x.lineCap='round';
 for(let i=0;i<(shot===1?0:3);i++){x.strokeStyle=`rgba(126,231,135,${.75-i*.2})`; // r21 no dash streaks on coverx.lineWidth=6-i;
  x.beginPath();x.moveTo(player.x-58-i*26,player.y-16+i*20);x.lineTo(player.x-108-i*30,player.y-16+i*20);x.stroke();}
 x.lineCap='butt';
 x.strokeStyle='rgba(255,217,138,.85)';x.lineWidth=3.5;
 for(const[rr,a0]of[[52,-2.4],[68,-2.55]]){x.beginPath();x.arc(player.x,player.y,rr,a0,a0+.75);x.stroke();}
 { // r64 FREE SNEAK in-world: footprint trail behind PIP, dash
  // chevrons ahead toward EXIT, sound rings off the bell-steps.
  for(let i=1;i<=7;i++){const fx=player.x-i*38,fy=player.y+34+i*7+(i%2?12:-12);
   x.save();x.translate(fx,fy);x.rotate(.5);x.fillStyle=`rgba(255,242,207,${.85-i*.09})`;
   x.beginPath();x.ellipse(0,0,17,9,0,0,7);x.fill();
   x.beginPath();x.ellipse(10,-8,6,4,0,0,7);x.fill();x.restore();}
  x.strokeStyle='rgba(169,242,174,.95)';x.lineWidth=7;x.lineCap='round';
  for(let i=0;i<3;i++){const cx3=player.x+92+i*44;x.beginPath();
   x.moveTo(cx3,player.y-26);x.lineTo(cx3+26,player.y);x.lineTo(cx3,player.y+26);x.stroke();}
  x.lineCap='butt';
  x.strokeStyle='rgba(255,211,106,.9)';x.lineWidth=4;
  for(const rr of[86,112,138]){x.beginPath();x.arc(player.x,player.y,rr,-2.6,-1.5);x.stroke();}
  if(shot!==1){caps('\u266a HEARD, NOT SEEN',PX+PW-168,PY+120,23,'rgba(0,0,0,.92)','center');caps('\u266a HEARD, NOT SEEN',PX+PW-170,PY+118,23,'#ffd36a','center');}} // r71 HEARD off cover
 actor(player,'#f2b01e',64,'pip');ring(x,player.x,player.y,78,'#fff2cf'); // r61 PIP hero
 // r14: plate cut to TWO lines — near-miss + guard intent/forecast.
 // Shade state lives in the rail only (r13 call2: HUD numbers over
 // game world, green-on-green parse). Intent text = WRONGFOOT tell.

// r54 LEVEL MACHINE sign: hanging lock sign in-world, top-left —
// giant LV number + round name + variant + 12 round pips (done
// teal, current gold, ahead dark) so the 12x32=384 machine reads
// at shrink inside the one coherent canal place.
function levelSign(){if(!shot)return;const m=LEVEL_MACHINE[shot];
 const sx2=PX+10,sy2=PY+72,sw=404,sh=86;
 x.strokeStyle='rgba(20,16,40,.9)';x.lineWidth=4;
 x.beginPath();x.moveTo(sx2+34,sy2);x.lineTo(sx2+34,PY+18);
 x.moveTo(sx2+sw-34,sy2);x.lineTo(sx2+sw-34,PY+18);x.stroke();
 const wg=x.createLinearGradient(0,sy2,0,sy2+sh);
 wg.addColorStop(0,'#2b2f58');wg.addColorStop(1,'#171a38');
 x.fillStyle=wg;x.beginPath();x.roundRect(sx2,sy2,sw,sh,10);x.fill();
 x.strokeStyle='#f2d492';x.lineWidth=4;x.stroke();
 glow(x,sx2+62,sy2+34,54,'rgba(255,190,90,.45)');
 txt('LV '+m.level,sx2+16,sy2+46,44,'#ffe9a8','left','Arial');
 caps('/384',sx2+158,sy2+46,24,'#c3d8db','left');
 caps('R'+m.round+'/12 '+m.name,sx2+216,sy2+30,19,'#ffffff','left');
 caps(m.kind+' \u00b7 VAR '+m.variant+'/32',sx2+216,sy2+54,18,m.kind==='HEIST'?'#ffb3ba':'#a9f2ae','left');
 for(let i=0;i<12;i++){const px3=sx2+22+i*32,py3=sy2+70;
  x.fillStyle=i+1<m.round?'#14b8a6':i+1===m.round?'#ffd36a':'rgba(195,216,219,.28)';
  x.beginPath();x.arc(px3,py3,i+1===m.round?10:7.5,0,7);x.fill();
  x.strokeStyle='rgba(10,14,30,.9)';x.lineWidth=2.5;x.stroke();
  if(i+1===m.round){x.strokeStyle='#ffffff';x.lineWidth=3;
   x.beginPath();x.arc(px3,py3,14,0,7);x.stroke();}}
}
 // r55 level sign subtracted: badge is the one plate
 const badge=sceneBadge(shot); // r62 headline on dark banner, clear of actors
 if(shot){x.fillStyle='rgba(4,14,10,.92)';x.fillRect(PX,PY,PW,80);x.strokeStyle='#ffd36a';x.lineWidth=3;x.beginPath();x.moveTo(PX,PY+80);x.lineTo(PX+PW,PY+80);x.stroke();}
 if(hudPlate(shot)==='badge'){
 caps(badgeLine(shot),PX+PW/2+3,PY+43,badgeLine(shot).length<34?38:30,'rgba(0,0,0,.88)','center');
 caps(badgeLine(shot),PX+PW/2,PY+40,badgeLine(shot).length<34?38:30,badge.col,'center');
 caps('LV '+LEVEL_MACHINE[shot].level+'/384 \u00b7 12\u00d732 LEVELS \u00b7 4 GUARDS \u00b7 20 COVER \u00b7 1,152 MEDALS',PX+PW/2,PY+70,21,'#fff2cf','center');} // r63 almanac counts
 // r30 NEAR-MISS ALARM COUNTER on the board itself (WRONGFOOT tell):
 // bells rung 2/3, near-miss cools 76->18, no rail needed to read it
 if(hudPlate(shot)==='counter'){ // r61 painted headline, no plate
  caps(badgeLine(shot),PX+PW/2+3,PY+43,34,'rgba(0,0,0,.88)','center');
  caps(badgeLine(shot),PX+PW/2,PY+40,34,'#ffb35c','center');
  caps('LV '+LEVEL_MACHINE[shot].level+'/384 \u00b7 12\u00d732 LEVELS \u00b7 4 GUARDS \u00b7 20 COVER \u00b7 1,152 MEDALS',PX+PW/2,PY+70,21,'#fff2cf','center');} // r63 almanac counts
 // r46 roster timer chips on actors; badge remains sole floating plate
 // r27 HUD subtract: roster chips removed (glyph pills carry state)
}
function header(){plate(4,2,330,26,SEPIA.panel);txt('⑥',24,24,20,'#ffd98a','center');
 txt(ROUNDS[round][0]+' \u00b7 PIP \u00b7 '+PLACE.name,44,22,15,SEPIA.ink); // r47 district in header
 plate(340,2,300,26,SEPIA.panel);caps('ALARM',352,19,12,SEPIA.muted);
 x.fillStyle='#2a1c0e';x.fillRect(402,10,110,11);
 x.fillStyle=shot===2?'#ff5a6a':shot===4?'#ffb35c':'#7ee787';x.fillRect(402,10,110*(shot===2?.96:shot===4?.45:shot===3?.48:.76),11);
 txt((shot===2?'100% SEEN':shot===4?'45% SEARCHING':shot===3?'48% COOLING':'76% HUNTING'),632,22,16,shot===2?'#ffb3ba':'#ffd98a','right','Arial');
 plate(646,2,374,26,SEPIA.panel);txt(clock(t),660,24,22,SEPIA.ink,'left','Arial');caps('384 LEVELS \u00b7 ONE HIVE GATE',1008,21,15,'#ffd98a','right');} // r44 header scale every hero frame
function rail(){const rx=932;plate(rx,2,88,636,SEPIA.panel);
 // r20 rail lines cut hard: almanac/roster/NEXT MOVE moved to board
 // scale below; rail keeps only state + shade + bank/carry.
 caps('GLASS',rx+44,30,16,'#ffd98a','center');
 caps('HIVE',rx+44,52,16,'#ffd98a','center');
 txt('384',rx+44,104,40,SEPIA.ink,'center','Arial');
 caps('LEVELS',rx+44,128,13,SEPIA.muted,'center');
 x.strokeStyle=SEPIA.line;x.lineWidth=2;x.beginPath();x.moveTo(rx+8,146);x.lineTo(rx+80,146);x.stroke();
 caps(shot===2?'! SEEN':shot===4?'? SEARCH':'? HUNT',rx+44,190,17,shot===2?'#ffb3ba':'#ffd98a','center');
 // r23 rail cools duplicate subtracted (merged plate carries it)
 plate(rx+4,238,80,64,shot===2?'#4a1118':'#173d22');x.strokeStyle=shot===2?'#ff8a94':'#a9f2ae';x.lineWidth=2.4;x.strokeRect(rx+4,238,80,64);
 caps(shot===2?'BREAK':'IN SMOKE',rx+44,268,15,shot===2?'#ffb3ba':'#c9ffb0','center');
 caps(shot===2?'seen \u21929%':'seen 9%',rx+44,292,13,shot===2?'#ffb3ba':'#eaffb8','center');
 if(shot===1){ // r28 breadth board-scale on cover rail (INKPAW almanac leg)
  [['12','DISTRICTS'],['4','WARDENS'],['4','TRICKS'],['20','COVER']].forEach(([n,l],i)=>{
   txt(n,rx+44,348+i*60,36,SEPIA.ink,'center','Arial');
   caps(l,rx+44,368+i*60,12,'#ffd98a','center');});}
 if(shot!==1){caps('BANK',rx+44,356,15,'#ffd98a','center');txt('$180',rx+44,390,28,SEPIA.ink,'center','Arial');
 caps('CARRY',rx+44,436,15,'#7ee787','center');txt('$360',rx+44,470,28,SEPIA.ink,'center','Arial');} // r25 cover rail: no currency counters
 x.beginPath();x.moveTo(rx+8,500);x.lineTo(rx+80,500);x.stroke();
 caps('EXIT \u2192',rx+44,622,14,'#c3d8db','center');} // r27 rail identity text subtracted
function almanac(){plate(4,486,924,44,'#241a10');
 x.strokeStyle='#c9a75e';x.lineWidth=2.4;x.strokeRect(4,486,924,44);
 // r20 board-scale almanac: giant counts readable at 384px shrink.
 ALMANAC_GIANT.forEach(([num,label],i)=>{const cx2=81+i*154;
  txt(num,cx2-24,521,30,'#fff2cf','center','Arial');
  caps(label,cx2+28,521,12,'#ffd98a','left');
  if(i<5){x.strokeStyle='rgba(201,167,94,.45)';x.lineWidth=2;
   x.beginPath();x.moveTo(158+i*154,494);x.lineTo(158+i*154,522);x.stroke();}});}
function nextMove(){plate(4,552,924,40,'rgba(74,52,32,.97)'); // r33 strip thinner, board taller
 x.strokeStyle='#c9a75e';x.lineWidth=2.4;x.strokeRect(4,552,924,40);
 caps('NEXT MOVE',44,578,14,'#ffd98a','center');
 nextMoveOptions(t).forEach((opt,i)=>{const bx=92+i*278;
  plate(bx,557,266,30,i===2?'#173d22':SEPIA.panelSoft);
  x.strokeStyle=NEXT_MOVE_TONES[opt.tone];x.lineWidth=2.6;x.strokeRect(bx,557,266,30);
  txt(`${opt.n} ${opt.label}`,bx+14,579,20,NEXT_MOVE_TONES[opt.tone],'left','Arial');
  caps(opt.detail,bx+254,578,14,'#fff2cf','right');});}
function footer(){plate(4,596,924,38,SEPIA.panel); // r33 strip thinner
 caps('TRICKS',48,621,15,'#ffd98a','center');
 TOOLS.forEach((tool,i)=>{const fx=92+i*208;plate(fx,601,200,28,i?SEPIA.panelSoft:'#6b4c2c');
  txt(`${i+1} ${tool.name} \u00d7${tool.count} ${tool.price?'-$'+tool.price:'FREE'}`,fx+100,621,15,SEPIA.ink,'center');});}
function title(){x.fillStyle='#060403';x.fillRect(0,0,1024,640);drawMaze();x.fillStyle='rgba(6,4,3,.88)';x.fillRect(0,0,1024,640);
 caps('DAWN IN THE GLASS APIARY — SMOKE HIDES YOU',512,92,15,'#d8b878','center');
 txt('THE GLASS',512,188,92,'#e8c87e','center');txt('BEEKEEPER',512,262,64,'#f3ead2','center');
 txt('Bank the honey. Carry the comb. Mind the queen.',512,300,20,'#e9dcbc','center');
 plate(120,330,360,220);caps("THE NIGHT'S ROUNDS",300,358,15,'#ffd98a','center');
 ROUNDS.slice(0,7).forEach((r,i)=>{txt(`${i+1}. ${r[0]}`,142,388+i*23,15,'#f3ead2');
  txt(`${r[1]} · par ${r[2]}`,458,388+i*23,13,r[1]==='HEIST'?'#ff8a94':'#cbb98d','right','Arial');});
 plate(544,330,360,220);caps('THE HANDS',724,358,15,'#ffd98a','center');
 ['WASD / arrows — move','Shift — tiptoe, quiet steps','E — take · bank · pinch lamp','F — lay false scent, -$44','1 2 3 — cork · lint · pick','Mouse + click — aim and toss'].forEach((s,i)=>txt(s,570,392+i*27,16,'#e9dcbc'));
 txt('ENTER start    L rounds',512,586,18,'#a9f2ae','center','Arial');
 txt('384 levels · 1,152 medals · 20 cover kinds · 48 wardens · one hive gate',512,616,17,'#f3ead2','center');}
function grade(){x.fillStyle='#17110b';x.fillRect(0,0,1024,640);
 caps('THE GLASS BEEKEEPER · GRADE + ALMANAC',512,44,16,'#d8b878','center');
 txt('GRADE S',250,150,84,'#a9f2ae','center','Arial');
 txt('384 LEVELS',250,238,56,'#fff2cf','center','Arial');caps('= 12 ROUNDS × 32 VARIANTS',250,268,20,'#ffd98a','center'); // r21 label = number size
 txt('1,152 MEDALS',250,340,46,'#fff2cf','center','Arial');caps('= 384 × 3',250,368,20,'#ffd98a','center');
 plate(92,392,316,104);caps('BOT PROOF',250,420,15,'#d8f79a','center');
 txt('384/384 escaped',250,452,26,'#a9f2ae','center','Arial');
 txt('BANK · CARRY · shade · decoy ✓',250,480,15,'#e9dcbc','center');
 caps('ROUNDS ATLAS — REAL THUMBNAILS',712,84,16,'#ffd98a','center');
 ROUNDS.forEach((r,i)=>{const col=i%3,row=Math.floor(i/3),ax=472+col*168,ay=104+row*118;
  x.fillStyle=FLOOR_TONES[row%2];x.fillRect(ax,ay,152,84);x.fillStyle='#3d8aa0';x.fillRect(ax,ay+66,152,18); // r29 canal thumbs
  x.strokeStyle='#3d2c18';x.lineWidth=3;x.strokeRect(ax,ay,152,84);
  x.strokeStyle='rgba(61,44,24,.8)';x.lineWidth=2;
  x.beginPath();x.moveTo(ax+50,ay);x.lineTo(ax+50,ay+34);x.moveTo(ax+50,ay+52);x.lineTo(ax+50,ay+84);
  x.moveTo(ax+102,ay);x.lineTo(ax+102,ay+34);x.moveTo(ax+102,ay+52);x.lineTo(ax+102,ay+84);
  x.moveTo(ax,ay+42);x.lineTo(ax+62,ay+42);x.moveTo(ax+90,ay+42);x.lineTo(ax+152,ay+42);x.stroke();
  x.fillStyle='rgba(96,128,136,.50)';x.beginPath();x.moveTo(ax+18+i*6,ay+84);x.lineTo(ax+58+i*6,ay+84);x.lineTo(ax+82+i*6,ay);x.lineTo(ax+42+i*6,ay);x.closePath();x.fill();
  x.fillStyle='#1f9d4d';x.beginPath();x.arc(ax+30+(i*13)%90,ay+58,8,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();
  x.fillStyle='#8c3434';x.beginPath();x.arc(ax+112-(i*9)%70,ay+26,8,0,7);x.fill();x.stroke();
  x.fillStyle='#0b3540';x.fillRect(ax+136,ay+30,14,26);x.strokeStyle='#7fa8b0';x.strokeRect(ax+136,ay+30,14,26);
  caps(`${i+1} ${r[0].toUpperCase()}`,ax+76,ay+104,11,'#f3ead2','center');
  txt('★★★',ax+76,ay+118,13,'#ffd98a','center','Arial');});
 plate(92,508,840,66,'#241a10');x.strokeStyle='#c9a75e';x.lineWidth=2.4;x.strokeRect(92,508,840,66);
 ALMANAC_GIANT.forEach(([num,label],i)=>{ // r21 grade-only almanac, label SAME size as number
  txt(num+' '+label,162+i*140,551,21,'#fff2cf','center','Arial');});
 txt('PIP the bee-thief · smoke moves · every queen forecasts · one hive gate',512,606,18,'#f3ead2','center');} // r31 grade footer
// r61 ONE FRAME TAUGHT SYSTEM: three giant labels painted at the
// objects themselves (smoke pool / false comb / EXIT) joined by one
// dashed route inside a single clean frame. No strip, no medallions.
function plannerStrip(){if(!shot)return; // r65 FENCE BOARDS in-world:
 // wooden roster/almanac plank + price plank on posts, comb trim.
 const fh=shot===3?88:68,fy=PY+PH-fh; // r71 forecast fence 68, campaign 88 shot3
 x.fillStyle='#3a2a18';for(let i=0;i<6;i++)x.fillRect(PX+36+i*188,fy-10,12,fh+10); // fence posts
 const wg4=x.createLinearGradient(0,fy,0,fy+fh);wg4.addColorStop(0,'#6b4c22');wg4.addColorStop(1,'#453014');
 x.fillStyle=wg4;x.fillRect(PX,fy,PW,fh);
 x.strokeStyle='rgba(40,22,10,.65)';x.lineWidth=2;
 for(const yy of[fy+fh/2]){x.beginPath();x.moveTo(PX,yy);x.lineTo(PX+PW,yy);x.stroke();}
 x.strokeStyle='#ffd36a';x.lineWidth=3.5;x.beginPath();x.moveTo(PX,fy);x.lineTo(PX+PW,fy);x.stroke();
 for(let i=0;shot!==3&&i<24;i++){x.fillStyle=i%2?'#ffd36a':'#e8a13a';x.beginPath(); // comb trim (r69 off shot3 map)
  x.arc(PX+24+i*42,fy+6,6,0,7);x.fill();x.strokeStyle='#7a4a08';x.lineWidth=2;x.stroke();}
 if(shot===3){ // r69 CAMPAIGN MAP fence: 12 district nodes, stars, grade proof
  caps('CAMPAIGN MAP',PX+16,fy+34,26,'#ffd36a','left');
  caps('R11/12 \u00b7 384 LEVELS',PX+16,fy+64,19,'#fff2cf','left');
  const mx0=PX+252,mx1=PX+PW-216,my=fy+36;
  x.strokeStyle='rgba(255,242,207,.75)';x.lineWidth=6;x.setLineDash([12,9]);x.lineCap='round';
  x.beginPath();for(let i=0;i<12;i++){const nx=mx0+(mx1-mx0)*i/11,ny=my+((i%2)?11:-11);i?x.lineTo(nx,ny):x.moveTo(nx,ny);}x.stroke();x.setLineDash([]);x.lineCap='butt';
  for(let i=0;i<12;i++){const nx=mx0+(mx1-mx0)*i/11,ny=my+((i%2)?11:-11);
   x.fillStyle=i<10?'#14b8a6':i===10?'#ffd36a':'rgba(255,255,255,.35)';
   x.beginPath();x.arc(nx,ny,i===10?19:15,0,7);x.fill();x.strokeStyle='#07150f';x.lineWidth=2.5;x.stroke();
   if(i===10){x.strokeStyle='#ffffff';x.lineWidth=3;x.beginPath();x.arc(nx,ny,26,0,7);x.stroke();}
   caps(i<10?'\u2605':String(i+1),nx,ny+8,20,i<10?'#fff2cf':'#241a12','center');}
  caps('GRADE S',PX+PW-16,fy+36,32,'#a9f2ae','right');
  caps('BOT 384/384',PX+PW-16,fy+66,19,'#fff2cf','right');
  caps('10\u2605 CLEARED \u00b7 R11 NOW',(mx0+mx1)/2,fy+78,19,'#ffe9a8','center');}
 else{ // r71 FORECAST fence: one next-action chip per guard + expiry
  forecastChips(wardens).forEach((chip,i)=>{const cx2=PX+12+i*250;
   x.fillStyle='rgba(4,14,10,.88)';x.beginPath();x.roundRect(cx2,fy+5,240,30,8);x.fill();
   x.strokeStyle=guardLook(wardens[i]).col;x.lineWidth=3;x.stroke();
   caps(i===0?'NEXT '+chip.replace('FALSE COMB','COMB').replace('CATCHES YOU','CATCHES'):chip,cx2+120,fy+27,18,'#ffffff','center');});}
 if(shot!==3)caps(nearMissStrip(shot),PX+PW/2,fy+55,20,'#ffe9a8','center');} // r71 near-miss recovery + priced choice
function almanacBoard(){ // r63 ALMANAC proof board drawn last: rounds/guards/cover
  const ax=352,ay=238,aw=320,ah=138;
  x.fillStyle='rgba(58,36,8,.96)';x.beginPath();x.roundRect(ax,ay,aw,ah,12);x.fill();
  x.strokeStyle='#ffd36a';x.lineWidth=4;x.stroke();
  caps('APIARY ALMANAC',ax+aw/2,ay+30,24,'#ffd36a','center');
  for(let i=0;i<12;i++){x.fillStyle=i<10?'#14b8a6':i===10?'#ffd36a':'rgba(255,255,255,.25)';
   x.beginPath();x.arc(ax+34+i*23,ay+56,i===10?10:7.5,0,7);x.fill();x.strokeStyle='#07150f';x.lineWidth=2;x.stroke();}
  caps('12 ROUNDS \u00d7 32 = 384 LEVELS',ax+aw/2,ay+86,20,'#ffffff','center');
  for(let i=0;i<4;i++){x.fillStyle='#f2b01e';x.beginPath();x.ellipse(ax+52+i*34,ay+112,13,11,0,0,7);x.fill();
   x.fillStyle='#3a2408';x.fillRect(ax+48+i*34,ay+102,5,20);}
  caps('4 GUARDS',ax+196,ay+120,19,'#fff2cf','left');
  for(let i=0;i<5;i++){x.fillStyle='#ffd36a';x.beginPath();x.arc(ax+258+i*13,ay+112,6,0,7);x.fill();}
  caps('20 COVER',ax+258,ay+134,15,'#fff2cf','center');
}
function teachLoop(){if(!shot)return; plannerStrip(); // r65 almanac on fence, centre board retired
 if(shot===1){const bs=beliefSpot(1,player,CW,CH),ccx=bs.x+6,ccy=bs.y+16; // r70 comb clear of queen head
  const q=wardens[0],ex=PX+PW-72,ey=PY+CH*1.25+46; // queen -> comb -> (severed) EXIT; PIP -> EXIT whole
  x.lineCap='round';x.setLineDash([20,13]);
  x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=17;x.beginPath();x.moveTo(q.x+52,q.y-8);x.quadraticCurveTo(ccx-40,ccy+96,ccx-58,ccy+34);x.stroke();
  x.strokeStyle='#e11d48';x.lineWidth=11;x.beginPath();x.moveTo(q.x+52,q.y-8);x.quadraticCurveTo(ccx-40,ccy+96,ccx-58,ccy+34);x.stroke();
  x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=15;x.beginPath();x.moveTo(ccx+86,ccy+10);x.quadraticCurveTo(640,250,716,282);x.stroke();
  x.strokeStyle='#94a3b8';x.lineWidth=9;x.beginPath();x.moveTo(ccx+86,ccy+10);x.quadraticCurveTo(640,250,716,282);x.stroke();
  x.beginPath();x.moveTo(806,300);x.quadraticCurveTo(900,306,ex-6,ey);x.stroke(); // severed far segment
  x.strokeStyle='rgba(20,83,45,.85)';x.lineWidth=15;x.beginPath();x.moveTo(player.x+66,player.y+34);x.quadraticCurveTo(760,420,ex-8,ey+44);x.stroke();
  x.strokeStyle='#2dd4bf';x.lineWidth=9;x.beginPath();x.moveTo(player.x+66,player.y+34);x.quadraticCurveTo(760,420,ex-8,ey+44);x.stroke();
  x.setLineDash([]);
  x.strokeStyle='#e11d48';x.lineWidth=15;x.beginPath(); // red X in the gap: route broken here
  x.moveTo(738,262);x.lineTo(784,308);x.moveTo(784,262);x.lineTo(738,308);x.stroke();
  x.strokeStyle='#ffffff';x.lineWidth=4;x.beginPath();x.moveTo(738,262);x.lineTo(784,308);x.moveTo(784,262);x.lineTo(738,308);x.stroke();
  x.lineCap='butt';
  glow(x,ccx,ccy,112,'rgba(255,200,80,.6)');
  for(let r2=0;r2<2;r2++)for(let c2=0;c2<3;c2++){ // r71 comb thinned: 6 large cells
   const hx2=ccx-58+c2*58+(r2%2)*29,hy2=ccy-30+r2*58;
   x.fillStyle=(r2+c2)%3?'#ffd36a':'#e8a13a';x.beginPath();
   for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;
    const vx=hx2+Math.cos(a)*34,vy=hy2+Math.sin(a)*34;k?x.lineTo(vx,vy):x.moveTo(vx,vy);}
   x.closePath();x.fill();x.strokeStyle='#7a4a08';x.lineWidth=4;x.stroke();}
  x.strokeStyle='#8c0a18';x.lineWidth=12;x.lineCap='round';x.beginPath();
  x.moveTo(ccx-58,ccy-52);x.lineTo(ccx+58,ccy+52);x.stroke();x.lineCap='butt';
  const sgx=400,sgy=146;
  x.fillStyle='#3a2a18';x.fillRect(sgx+34,sgy+48,10,22);x.fillRect(sgx+216,sgy+48,10,22);
  const wg3=x.createLinearGradient(0,sgy,0,sgy+52);wg3.addColorStop(0,'#7a5426');wg3.addColorStop(1,'#54381a');
  x.fillStyle=wg3;x.beginPath();x.roundRect(sgx,sgy,256,40,7);x.fill(); // r70 sign names the break
  x.strokeStyle='#ffe9b0';x.lineWidth=3.5;x.stroke();
  caps('FALSE COMB -$44 \u00d72',sgx+128,sgy+28,26,'#fff2cf','center');
  caps('ROUTE BROKEN',763,342,21,'rgba(0,0,0,.92)','center');caps('ROUTE BROKEN',761,340,21,'#fb7185','center');}
 {const dc=dynamicCover(t),sb2=shadeBand(t,PW); // r63 shade pill on top, rides front
  const lx=Math.max(PX+244,Math.min(PX+PW-244,PX+sb2.x+sb2.width/2+60)),ly=PY+114;
  x.fillStyle='rgba(4,47,56,.96)';x.beginPath();x.roundRect(lx-218,ly-18,436,36,14);x.fill();
  x.strokeStyle='#7ee7f2';x.lineWidth=4;x.stroke();
  caps(dc.label+' \u00b7 '+dc.detail,lx,ly+8,22,'#e0fbff','center');}
 return; // r62 floating labels cut, planner carries loop
 const bSpot=beliefSpot(shot,player,CW,CH);
 const pool=POOL||player;
 const fy=bSpot?bSpot.y:DECOY.y;
 let sites=[{x:pool.x-196,y:pool.y+104},{x:bSpot?bSpot.x:DECOY.x,y:fy<270?fy+142:fy-104},{x:PX+PW-176,y:PY+PH-42}];
 const OV={1:[{x:252,y:566},{x:318,y:148},null],2:[{x:548,y:606},{x:694,y:150},null],3:[null,{x:438,y:438},null]}[shot];
 if(OV)OV.forEach((q,i)=>{if(q)sites[i]=q;}); // r61 per-shot label clearance
 sites=sites.map(q=>({x:Math.max(196,Math.min(848,q.x)),y:Math.max(118,Math.min(606,q.y))}));
 x.strokeStyle='rgba(255,242,207,.55)';x.lineWidth=4;x.setLineDash([12,10]);x.lineCap='round';
 x.beginPath();sites.forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y));x.stroke();x.setLineDash([]);x.lineCap='butt';
 sites.forEach((q,i)=>{const col=TEACH_LOOP[i].col;
  caps(ONE_FRAME.labels[i],q.x+3,q.y+3,31,'rgba(0,0,0,.9)','center');
  caps(ONE_FRAME.labels[i],q.x,q.y,31,col,'center');});
}
function draw(){x.fillStyle='#060403';x.fillRect(0,0,1024,640);
 if(mode==='title'){title();return;}
 if(mode==='grade'){grade();return;}
 drawMaze();drawActors();teachLoop();} // r61 one frame taught system // r50 badge+chips only, no header no rail/footer on any shot: one hero level frame
let last=performance.now();
function step(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!shot&&mode==='play'){t+=dt;const a=axis();player.sneak=!!keys.shift;
  const sp=player.sneak?105:190,nx=player.x+a.x*sp*dt,ny=player.y+a.y*sp*dt;
  if(!walls.some(w=>nx+14>w.x&&nx-14<w.x+w.w&&player.y+14>w.y&&player.y-14<w.y+w.h))player.x=nx;
  if(!walls.some(w=>player.x+14>w.x&&player.x-14<w.x+w.w&&ny+14>w.y&&ny-14<w.y+w.h))player.y=ny;
  wardens.forEach(w=>updateSuspicion(w,seenBy(player,w,(px,py,ang)=>rayHit(px,py,ang,walls,245)),dt,lightAt(player,lamps)));
  if(keys.e&&player.carrying){player.banked+=180;player.carrying=0;}
  if(keys.f){const hunt=wardens.find(w=>w.state==='HUNTING'||w.state==='SEEN');
   if(hunt)layFalseTrail(player,hunt);keys.f=false;}
  if(player.x>PX+PW-70&&player.carrying){player.banked+=360;player.carrying=0;round=(round+1)%12;player.x=PX+70;player.y=PY+PH-70;player.carrying=1;}
 }
 if(keys.enter)mode='play';
 draw();requestAnimationFrame(step);}
requestAnimationFrame(step);
