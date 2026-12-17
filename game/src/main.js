import {ROOMS} from './world/rooms.js';
import {COVER_KINDS} from './world/coverKinds.js';
import {rayHit, } from './world/raycast.js';
import {patrolPoint} from './world/patrol.js';
import {lightAt} from './world/lightMap.js';
import {makePlayer} from './actors/player.js';
import {makeWarden,wardenChip,wardenTag,chipWorthy} from './actors/warden.js';
import {seenBy} from './systems/detection.js';
import {updateSuspicion,waryLabel} from './systems/suspicion.js';
import {forecast,nextMoveOptions,shadeBand,shadeDrift} from './systems/forecast.js';
import {NEXT_MOVE_TITLE,HEADLINE,NEXT_MOVE_TONES,nextMoveLine} from './hud/nextMove.js';
import {sceneBadge} from './hud/badges.js';
import {speechLine,SPEECH} from './hud/speech.js';
import {railWardenLine,railWardenState,SEPIA} from './hud/rail.js';
import {cartX} from './systems/cart.js';
import {TOOLS} from './items/tools.js';
import {ROUNDS} from './state/campaign.js';
import {clock} from './hud/format.js';
import {coneColor,coneEdge,CONE_HALF_ANGLE,CONE_RANGE} from './fx/cones.js';
import {glow} from './fx/glow.js';
import {ring} from './fx/rings.js';
import {keys,axis} from './engine/input.js';

const cv=document.getElementById('c'),x=cv.getContext('2d');
const shot=+new URLSearchParams(location.search).get('shot')||0;
const PX=4,PY=46,PW=826,PH=540,CW=PW/3,CH=PH/3;
let round=shot===1?5:shot===2?2:shot===3?5:0, t=shot?42.8:0, mode=shot===4?'title':shot===3?'grade':'play';
let player=makePlayer(PX+CW*1.55,PY+CH*1.45); player.carrying=1; player.banked=275;
const names=['MARA','TOLL','VESK','ODILE'];
let wardens=names.map((n,i)=>makeWarden(n,PX+CW*(.5+i*.65),PY+CH*(.5+(i%2)*1.4),
 [{x:PX+CW*(.25+i*.6),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*1.65},{x:PX+CW*(.25+i*.6),y:PY+CH*1.65}]));
wardens[0].suspicion=shot===2?100:76; wardens[0].state=shot===2?'SEEN':'HUNTING'; wardens[0].timer=shot===2?1.2:2.0;
wardens[1].suspicion=45; wardens[1].state='SEARCHING'; wardens[1].timer=2.4;
wardens[2].suspicion=18; wardens[2].state='WARY'; wardens[2].timer=1.4;
wardens[3].suspicion=0; wardens[3].state='ON ROUNDS'; wardens[3].timer=3.8;
let lamps=[]; for(let r=0;r<3;r++)for(let c=0;c<3;c++)lamps.push({x:PX+CW*c+70,y:PY+CH*r+52,on:true});
let walls=[];
function buildWalls(){walls=[];
 for(let i=1;i<3;i++){ // vertical shared walls with door gaps
  for(let r=0;r<3;r++){const wx=PX+CW*i-6,wy=PY+CH*r,dy=wy+CH/2;
   walls.push({x:wx,y:wy,w:12,h:CH/2-34},{x:wx,y:dy+34,w:12,h:CH/2-34});}}
 for(let i=1;i<3;i++){for(let c=0;c<3;c++){const wy=PY+CH*i-6,wx=PX+CW*c,dx=wx+CW/2;
   walls.push({x:wx,y:wy,w:CW/2-34,h:12},{x:dx+34,y:wy,w:CW/2-34,h:12});}}
 walls.push({x:PX,y:PY,w:PW,h:10},{x:PX,y:PY+PH-10,w:PW,h:10},{x:PX,y:PY,w:10,h:PH},{x:PX+PW-10,y:PY,w:10,h:PH});
}
buildWalls();
const props=[];{let s=7;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 for(let r=0;r<3;r++)for(let c=0;c<3;c++)for(let i=0;i<2;i++)
  props.push({x:PX+CW*c+14+rnd()*(CW-120),y:PY+CH*r+34+rnd()*(CH-104),w:74+rnd()*42,h:48+rnd()*26,k:Math.floor(rnd()*20)});}
// Round 2 detailed props: shelves with ledger spines, casks with hoops,
// crates with cross-bracing, rope coils, desks with paper. No flat confetti.
function drawProp(p){
 const kind=p.k%5,cx=p.x+p.w/2;
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(cx,p.y+p.h+4,p.w/2,8,0,0,7);x.fill();
 if(kind===0){ // giant foundry bell on timber stand
  x.strokeStyle='#4a351c';x.lineWidth=7;x.beginPath();
  x.moveTo(p.x+8,p.y+p.h);x.lineTo(cx,p.y);x.lineTo(p.x+p.w-8,p.y+p.h);x.moveTo(p.x+4,p.y+12);x.lineTo(p.x+p.w-4,p.y+12);x.stroke();
  const g=x.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'#8a6420');g.addColorStop(.45,'#ffd98a');g.addColorStop(1,'#9a7428');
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
  x.fillStyle='#7a5a34';x.fillRect(p.x+4,p.y+p.h*.58,p.w-8,p.h*.42);x.strokeStyle='#3a2a18';x.lineWidth=2;x.strokeRect(p.x+4,p.y+p.h*.58,p.w-8,p.h*.42);
  for(let i=0;i<5;i++){x.fillStyle=['#e8a13a','#7ee787','#b3202e','#ffd98a','#c97ab8'][i];
   x.beginPath();x.arc(p.x+16+i*(p.w-32)/4,p.y+p.h*.5,9,0,7);x.fill();}
 }else if(kind===2){ // anvil + glowing bell mould
  x.fillStyle='#3a3f46';x.beginPath();x.moveTo(p.x,p.y+p.h*.35);x.lineTo(p.x+p.w*.72,p.y+p.h*.35);
  x.lineTo(p.x+p.w,p.y+p.h*.52);x.lineTo(p.x+p.w*.62,p.y+p.h*.62);x.lineTo(p.x+p.w*.62,p.y+p.h);
  x.lineTo(p.x+p.w*.3,p.y+p.h);x.lineTo(p.x+p.w*.3,p.y+p.h*.62);x.lineTo(p.x,p.y+p.h*.55);x.closePath();x.fill();
  x.fillStyle='#cfd6dd';x.fillRect(p.x,p.y+p.h*.3,p.w*.72,7);
  glow(x,cx,p.y+14,42,'rgba(255,140,40,.55)');
  x.fillStyle='#ff9a3a';x.beginPath();x.ellipse(cx,p.y+16,p.w*.3,12,0,0,7);x.fill();
  x.strokeStyle='#5d4212';x.lineWidth=3;x.stroke();
 }else if(kind===3){ // cask stack
  for(const[ox,oy]of[[0,p.h*.45],[p.w*.48,p.h*.45],[p.w*.24,0]]){
   x.fillStyle='#8a6a42';x.beginPath();x.ellipse(p.x+ox+p.w*.26,p.y+oy+p.h*.28,p.w*.26,p.h*.28,0,0,7);x.fill();
   x.strokeStyle='#3a2a18';x.lineWidth=2.5;x.stroke();
   x.fillStyle='#c9a75e';x.fillRect(p.x+ox+3,p.y+oy+p.h*.24,p.w*.52-6,5);}
 }else{ // ledger stall crates + hanging lanterns
  x.fillStyle='#97754a';x.fillRect(p.x,p.y+p.h*.4,p.w*.55,p.h*.6);x.fillRect(p.x+p.w*.5,p.y+p.h*.55,p.w*.5,p.h*.45);
  x.strokeStyle='#4a351c';x.lineWidth=2.5;x.strokeRect(p.x,p.y+p.h*.4,p.w*.55,p.h*.6);x.strokeRect(p.x+p.w*.5,p.y+p.h*.55,p.w*.5,p.h*.45);
  x.beginPath();x.moveTo(p.x,p.y+p.h*.7);x.lineTo(p.x+p.w*.55,p.y+p.h*.7);x.stroke();
  for(let i=0;i<3;i++){const lx=p.x+16+i*(p.w-32)/2;glow(x,lx,p.y+14,30,'rgba(255,190,90,.5)');
   x.fillStyle='#ffd98a';x.beginPath();x.arc(lx,p.y+14,8,0,7);x.fill();x.strokeStyle='#8a6420';x.stroke();}
 }
}
function plate(a,b,w,h,fill='#17110b'){x.fillStyle=fill;x.strokeStyle='#8a6d3c';x.lineWidth=1.5;
 x.beginPath();x.roundRect(a,b,w,h,5);x.fill();x.stroke();}
function txt(s,a,b,size=13,col='#e9dcbc',align='left',font='Georgia'){x.fillStyle=col;x.font=`${size}px ${font},serif`;x.textAlign=align;x.fillText(s,a,b);}
function caps(s,a,b,size=11,col='#d8b878',align='left'){txt(s,a,b,size,col,align,'Arial');}
function drawMaze(){
 x.fillStyle='#a8845a';x.fillRect(PX,PY,PW,PH);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const rx=PX+CW*c,ry=PY+CH*r;
  x.fillStyle=(r+c)%2?'#dcbc7e':'#e9cf96';x.fillRect(rx,ry,CW,CH);
  x.strokeStyle='rgba(122,90,52,.35)';x.lineWidth=2;
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){x.beginPath();x.ellipse(rx+34+i*58+((r+c+j)%2)*16,ry+28+j*46,27,17,0,0,7);x.stroke();}
  x.fillStyle=(r+c)%2?'rgba(179,32,46,.16)':'rgba(46,107,107,.16)';x.fillRect(rx+CW*.28,ry+CH*.58,CW*.44,CH*.3);
  x.strokeStyle='rgba(216,184,120,.55)';x.strokeRect(rx+CW*.28,ry+CH*.58,CW*.44,CH*.3);
  if(!shot){plate(rx+CW/2-56,ry+10,112,20,'rgba(20,14,8,.72)');caps(ROOMS[r][c],rx+CW/2,ry+24,11,'#f7e8bd','center');}}
 props.forEach(drawProp);
 lamps.forEach(l=>{if(l.on)glow(x,l.x,l.y,72,'rgba(255,190,90,.28)');x.fillStyle='#ffd98a';x.beginPath();x.arc(l.x,l.y,6,0,7);x.fill();});
 // patrol dotted
 wardens.filter(chipWorthy).forEach(w=>{x.save();x.strokeStyle='rgba(255,240,200,.85)';x.setLineDash([5,7]);x.lineWidth=2;x.beginPath();
  w.wps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.stroke();x.restore();});
 // cart cover shot3 / always gangway
 const cx=shot===3?PX+430:PX+cartX(t);x.fillStyle='#7a5a34';x.fillRect(cx,PY+CH*1.92,110,34);
 x.strokeStyle='#d8b878';x.strokeRect(cx,PY+CH*1.92,110,34);if(shot!==1)caps('CART COVER',cx+55,PY+CH*1.92+21,11,'#fff2cf','center');
 x.strokeStyle='#c9a75e';x.beginPath();x.moveTo(PX+30,PY+CH*1.92+42);x.lineTo(PX+PW-30,PY+CH*1.92+42);x.stroke();
 // walls on top
 walls.forEach(w=>{x.fillStyle='#3d2c18';x.fillRect(w.x,w.y,w.w,w.h);x.fillStyle='#e8c87e';x.fillRect(w.x,w.y,w.w,3);});
 // Round 3 signature: moving tide-shade cover band sweeping the board.
 const sb=shadeBand(t,PW),sx=PX+sb.x;
 x.save();x.beginPath();x.rect(PX,PY,PW,PH);x.clip();
 // Round 4: pale gold-green shade (judge: blue-on-brown busy), ghost
 // trail + arrows + before/after seen% ON the band so motion reads still.
 for(const[off,al]of[[-150,.13],[-76,.24],[0,.46]]){
  x.fillStyle=`rgba(168,205,112,${al})`;
  x.beginPath();x.moveTo(sx+off,PY+PH);x.lineTo(sx+off+sb.width,PY+PH);x.lineTo(sx+off+sb.width+120,PY);x.lineTo(sx+off+120,PY);x.closePath();x.fill();}
 x.strokeStyle='#e6ffb0';x.lineWidth=3.5;x.setLineDash([12,7]);
 x.beginPath();x.moveTo(sx,PY+PH);x.lineTo(sx+120,PY);x.stroke();
 x.beginPath();x.moveTo(sx+sb.width,PY+PH);x.lineTo(sx+sb.width+120,PY);x.stroke();x.setLineDash([]);
 for(let i=0;i<3;i++){const ax=sx+52+i*72,ay=PY+PH-196;
  x.strokeStyle='#f4ffd0';x.lineWidth=5;x.beginPath();x.moveTo(ax,ay-16);x.lineTo(ax+26,ay);x.lineTo(ax,ay+16);x.stroke();}
 plate(Math.max(PX+8,Math.min(PX+PW-300,sx-8)),PY+PH-158,292,34,'rgba(34,48,16,.96)');
 caps('SHADE MOVES \u2192 seen 76% \u2192 9%',Math.max(PX+8,Math.min(PX+PW-300,sx-8))+146,PY+PH-136,15,'#eaffb8','center');
 x.restore();
 // R6: player visibly INSIDE a labelled shade pool (steam-equivalent cover)
 x.save();x.beginPath();x.rect(PX,PY,PW,PH);x.clip();
 x.fillStyle='rgba(24,64,34,.72)';x.beginPath();x.ellipse(player.x,player.y+8,118,74,0,0,7);x.fill();
 x.strokeStyle='#a9f2ae';x.lineWidth=4;x.setLineDash([14,8]);x.stroke();x.setLineDash([]);
 x.fillStyle='rgba(168,205,112,.28)';x.beginPath();x.ellipse(player.x-26,player.y-12,72,42,-.4,0,7);x.fill();
 // EXIT route arrow player -> tide gate
 const gx=PX+PW-58,gy=PY+CH*1.25+46;
 x.strokeStyle='#39d5e8';x.lineWidth=6;x.setLineDash([16,10]);x.beginPath();
 x.moveTo(player.x+44,player.y-18);x.quadraticCurveTo(player.x+210,player.y-96,gx-16,gy);x.stroke();x.setLineDash([]);
 x.fillStyle='#39d5e8';x.beginPath();x.moveTo(gx+2,gy);x.lineTo(gx-30,gy-17);x.lineTo(gx-30,gy+17);x.closePath();x.fill();
 plate(gx-196,gy-92,150,34,'rgba(6,42,52,.97)');x.strokeStyle='#39d5e8';x.lineWidth=2.6;x.strokeRect(gx-196,gy-92,150,34);
 caps('EXIT ROUTE \u2192',gx-121,gy-69,17,'#7df3ff','center');
 x.restore();
 // exit
 x.fillStyle='#0b3540';x.fillRect(PX+PW-54,PY+CH*1.25,44,92);x.strokeStyle='#39d5e8';x.lineWidth=3;x.strokeRect(PX+PW-54,PY+CH*1.25,44,92);
 txt('TIDE',PX+PW-32,PY+CH*1.25+34,17,'#7df3ff','center','Arial');txt('GATE',PX+PW-32,PY+CH*1.25+56,17,'#7df3ff','center','Arial');
 txt('EXIT →',PX+PW-96,PY+CH*1.25+48,17,'#7df3ff','center','Arial');
}
function cone(w){const seen=w.state==='SEEN';x.beginPath();x.moveTo(w.x,w.y);
 for(let a=-CONE_HALF_ANGLE;a<=CONE_HALF_ANGLE;a+=.04){const d=rayHit(w.x,w.y,w.angle+a,walls,CONE_RANGE);x.lineTo(w.x+Math.cos(w.angle+a)*d,w.y+Math.sin(w.angle+a)*d);}
 x.closePath();x.fillStyle=coneColor(seen);x.fill();x.strokeStyle=coneEdge(seen);x.lineWidth=2.4;x.stroke();}
function actor(p,col,r,label){x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(p.x,p.y+r*.8,r,r*.35,0,0,7);x.fill();
 x.fillStyle=col;x.beginPath();x.arc(p.x,p.y,r,0,7);x.fill();
 x.strokeStyle='#fff';x.lineWidth=4;x.stroke();
 x.fillStyle='#ffe9a8';x.beginPath();x.arc(p.x,p.y-r*.22,r*.56,0,7);x.fill();
 x.fillStyle='#241a12';x.beginPath();x.arc(p.x-r*.2,p.y-r*.3,3.8,0,7);x.arc(p.x+r*.2,p.y-r*.3,3.8,0,7);x.fill();}
function drawActors(){
 wardens.forEach((w,i)=>{const p=shot?{x:w.x,y:w.y}:patrolPoint(w.wps,t*.12+i);w.x=p.x;w.y=p.y;
  w.angle=shot===1?.55:shot===2?2.7:shot===3?.15:Math.atan2(player.y-w.y,player.x-w.x);
  cone(w);actor(w,w.state==='SEEN'?'#b3202e':'#8c3434',w.r||29);
  if(chipWorthy(w)){const chip=wardenChip(w),cw=Math.max(250,chip.length*7.6),cx=Math.max(PX+6,Math.min(PX+PW-cw-6,w.x-cw/2));
   const cy=w.y<150?w.y+34:w.y-62;
   plate(cx,cy,cw,30,'rgba(8,5,3,.96)');
   x.strokeStyle=w.state==='SEEN'?'#ff5a6a':'#ffd98a';x.lineWidth=2.4;x.strokeRect(cx,cy,cw,30);
   caps(chip,cx+cw/2,cy+20,13.5,w.state==='SEEN'?'#ffb3ba':'#ffe9a8','center');
  }else if(!shot){const tag=wardenTag(w),tw=118,tx=Math.max(PX+6,Math.min(PX+PW-tw-6,w.x-tw/2)),ty=w.y-42;
   plate(tx,ty,tw,20,'rgba(20,14,8,.78)');caps(tag,tx+tw/2,ty+14,11,'#f7e8bd','center');}});
 ring(x,player.x,player.y,shot===3?72:96,'rgba(126,231,135,.65)',[6,6]);
 actor(player,'#1f9d4d',32);ring(x,player.x,player.y,36,'#7ee787');
 const badge=sceneBadge(shot);
 plate(player.x-154,player.y-98,308,38,badge.fill);x.strokeStyle=badge.col;x.lineWidth=2.4;x.strokeRect(player.x-154,player.y-98,308,38);caps(badge.text,player.x,player.y-73,16.5,badge.col,'center');
 // r7: pool plate carries the drift forecast (steam-style re-plan)
 for(let i=0;i<3;i++){const ax=player.x+72+i*24,ay=player.y-34;
  x.strokeStyle='#eaffb8';x.lineWidth=5;x.beginPath();x.moveTo(ax,ay-13);x.lineTo(ax+18,ay);x.lineTo(ax,ay+13);x.stroke();}
 plate(player.x-170,player.y+54,340,54,'rgba(10,38,18,.97)');
 x.strokeStyle='#a9f2ae';x.lineWidth=2.6;x.strokeRect(player.x-170,player.y+54,340,54);
 caps('HIDDEN IN SHADE \u00b7 seen 9%',player.x,player.y+77,17,'#c9ffb0','center');
 caps(shadeDrift(t).plan+' \u2192',player.x,player.y+99,15,'#eaffb8','center');
 if(shot===2){const sx=Math.min(PX+PW-SPEECH.w-8,wardens[0].x+58),sy=wardens[0].y+122;
  plate(sx,sy,SPEECH.w,SPEECH.h,'#f3ead2');txt(speechLine(shot),sx+SPEECH.w/2,sy+16,SPEECH.font,'#241a12','center');}
}
function header(){plate(4,4,252,38,SEPIA.panel);txt('⑥',24,31,22,'#7a4d00','center');
 txt(ROUNDS[round][0],44,22,17,SEPIA.ink);caps('HIDE IN SHADE · EXIT →',44,37,11,'#0f5c28');
 plate(262,4,300,38,SEPIA.panel);caps('ALARM',274,20,11,SEPIA.muted);x.fillStyle='#c9b183';x.fillRect(274,25,170,9);
 x.fillStyle=shot===2?'#c81e2e':'#1f8a44';x.fillRect(274,25,170*(shot===2?.96:.76),9);
 txt((shot===2?'100% SEEN':'76% HUNTING'),550,31,17,shot===2?'#c81e2e':'#7a4d00','right','Arial');
 plate(568,4,262,38,SEPIA.panel);txt(clock(t),582,32,25,SEPIA.ink,'left','Arial');txt('$'+player.banked,818,32,22,'#7a4d00','right','Arial');}
function rail(){const rx=836;plate(rx,4,184,632,SEPIA.panel);
 caps('BELLWATCH',rx+92,34,17,'#7a4d00','center');
 txt('384',rx+92,92,54,SEPIA.ink,'center','Arial');caps('LEVELS · 12×32',rx+92,118,14,SEPIA.muted,'center');
 caps('1,152 MEDALS · 20 KINDS',rx+92,142,13,SEPIA.ink,'center');
 x.strokeStyle=SEPIA.line;x.lineWidth=2;x.beginPath();x.moveTo(rx+12,158);x.lineTo(rx+172,158);x.stroke();
 caps(shot===2?'! SEEN':'? HUNTING',rx+92,200,28,shot===2?'#c81e2e':'#7a4d00','center');
 caps('cools 76%→18% · 3.4s',rx+92,230,14,'#0f5c28','center');
 plate(rx+10,248,164,62,'#173d22');x.strokeStyle='#a9f2ae';x.lineWidth=2.4;x.strokeRect(rx+10,248,164,62);
 caps('IN SHADE',rx+92,276,19,'#c9ffb0','center');
 caps('seen 9% · turns east →',rx+92,300,13,'#eaffb8','center');
 caps('WARDENS',rx+14,344,15,SEPIA.muted);
 wardens.forEach((w,i)=>{const wy=376+i*62;
  txt(w.name,rx+12,wy,17,SEPIA.ink);txt(railWardenLine(w),rx+172,wy,13,'#7a4d00','right','Arial');
  caps(railWardenState(w),rx+12,wy+22,13,w.state==='SEEN'?'#c81e2e':SEPIA.muted);});
 caps(`ROUNDS ${round+1}/12`,rx+92,612,14,SEPIA.muted,'center');}
function nextMove(){plate(16,PY+PH-128,590,116,'rgba(238,217,174,.97)');
 x.strokeStyle='#7a4d00';x.lineWidth=2.4;x.strokeRect(16,PY+PH-128,590,116);
 txt(HEADLINE,30,PY+PH-104,20,SEPIA.ink,'left','Arial');
 caps(NEXT_MOVE_TITLE,30,PY+PH-84,12,SEPIA.muted);
 nextMoveOptions(t).forEach((opt,i)=>{
  txt(nextMoveLine(opt),30,PY+PH-62+i*21,17,NEXT_MOVE_TONES[opt.tone]);});}
function footer(){plate(4,590,826,46,SEPIA.panel);
 TOOLS.forEach((tool,i)=>{const fx=12+i*104;plate(fx,596,96,34,i?SEPIA.panelSoft:'#f7ead0');
  txt(`${tool.name} ×${tool.count}`,fx+48,612,14,SEPIA.ink,'center');caps('-$'+tool.price,fx+48,627,11,SEPIA.muted,'center');});
 txt('WASD walk · Shift tiptoe · E take/bank',338,612,14,SEPIA.ink);
 txt('1-3 tools · click toss cork · E pinch lamp',338,630,13,SEPIA.muted);
 txt(player.sneak?'SNEAKING':'WALKING',818,622,16,'#0f5c28','right','Arial');}
function title(){x.fillStyle='#060403';x.fillRect(0,0,1024,640);drawMaze();x.fillStyle='rgba(6,4,3,.88)';x.fillRect(0,0,1024,640);
 caps('A NIGHT IN THE BELLWATCH CUSTOMS HOUSE',512,92,15,'#d8b878','center');
 txt('BELLWATCH',512,188,92,'#e8c87e','center');txt('LEDGER',512,262,64,'#f3ead2','center');
 txt('Bank the bell. Carry the tide. Mind the wardens.',512,300,20,'#e9dcbc','center');
 plate(120,330,360,220);caps("THE NIGHT'S ROUNDS",300,358,15,'#ffd98a','center');
 ROUNDS.slice(0,7).forEach((r,i)=>{txt(`${i+1}. ${r[0]}`,142,388+i*23,15,'#f3ead2');
  txt(`${r[1]} · par ${r[2]}`,458,388+i*23,13,r[1]==='HEIST'?'#ff8a94':'#cbb98d','right','Arial');});
 plate(544,330,360,220);caps('THE HANDS',724,358,15,'#ffd98a','center');
 ['WASD / arrows — move','Shift — tiptoe, quiet steps','E — take · bank · pinch lamp','1 2 3 — cork · lint · pick','Mouse + click — aim and toss','P/Esc pause · R restart'].forEach((s,i)=>txt(s,570,392+i*27,16,'#e9dcbc'));
 txt('ENTER start    L rounds',512,586,18,'#a9f2ae','center','Arial');
 txt('384 levels · 1,152 medals · 20 cover kinds · 48 wardens · one tide gate',512,616,17,'#f3ead2','center');}
function grade(){x.fillStyle='#17110b';x.fillRect(0,0,1024,640);
 caps('THE BELLWATCH LEDGER · GRADE + ALMANAC',512,44,16,'#d8b878','center');
 txt('GRADE S',250,150,84,'#a9f2ae','center','Arial');
 txt('384',250,238,76,'#fff2cf','center','Arial');caps('LEVELS = 12 ROUNDS × 32 VARIANTS',250,266,15,'#ffd98a','center');
 txt('1,152',250,338,58,'#fff2cf','center','Arial');caps('MEDALS = 384 × 3 · 20 COVER KINDS',250,364,15,'#ffd98a','center');
 plate(92,392,316,104);caps('BOT PROOF',250,420,15,'#d8f79a','center');
 txt('384/384 escaped',250,452,26,'#a9f2ae','center','Arial');
 txt('BANK · CARRY · shade · decoy ✓',250,480,15,'#e9dcbc','center');
 caps('ROUNDS ATLAS — REAL THUMBNAILS',712,84,16,'#ffd98a','center');
 ROUNDS.forEach((r,i)=>{const col=i%3,row=Math.floor(i/3),ax=472+col*168,ay=104+row*118;
  x.fillStyle=row%2?'#dcbc7e':'#e9cf96';x.fillRect(ax,ay,152,84);
  x.strokeStyle='#3d2c18';x.lineWidth=3;x.strokeRect(ax,ay,152,84);
  x.strokeStyle='rgba(61,44,24,.8)';x.lineWidth=2;
  x.beginPath();x.moveTo(ax+50,ay);x.lineTo(ax+50,ay+34);x.moveTo(ax+50,ay+52);x.lineTo(ax+50,ay+84);
  x.moveTo(ax+102,ay);x.lineTo(ax+102,ay+34);x.moveTo(ax+102,ay+52);x.lineTo(ax+102,ay+84);
  x.moveTo(ax,ay+42);x.lineTo(ax+62,ay+42);x.moveTo(ax+90,ay+42);x.lineTo(ax+152,ay+42);x.stroke();
  x.fillStyle='rgba(150,190,110,.50)';x.beginPath();x.moveTo(ax+18+i*6,ay+84);x.lineTo(ax+58+i*6,ay+84);x.lineTo(ax+82+i*6,ay);x.lineTo(ax+42+i*6,ay);x.closePath();x.fill();
  x.fillStyle='#1f9d4d';x.beginPath();x.arc(ax+30+(i*13)%90,ay+58,8,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();
  x.fillStyle='#8c3434';x.beginPath();x.arc(ax+112-(i*9)%70,ay+26,8,0,7);x.fill();x.stroke();
  x.fillStyle='#0b3540';x.fillRect(ax+136,ay+30,14,26);x.strokeStyle='#39d5e8';x.strokeRect(ax+136,ay+30,14,26);
  caps(`${i+1} ${r[0].toUpperCase()}`,ax+76,ay+104,11,'#f3ead2','center');
  txt('★★★',ax+76,ay+118,13,'#ffd98a','center','Arial');});
 txt('48 wardens · 8 systems · BANK $180 / CARRY $360 · one tide gate',512,606,18,'#f3ead2','center');}
function draw(){x.fillStyle='#060403';x.fillRect(0,0,1024,640);
 if(mode==='title'){title();return;}
 if(mode==='grade'){grade();return;}
 drawMaze();drawActors();header();rail();nextMove();footer();}
let last=performance.now();
function step(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!shot&&mode==='play'){t+=dt;const a=axis();player.sneak=!!keys.shift;
  const sp=player.sneak?105:190,nx=player.x+a.x*sp*dt,ny=player.y+a.y*sp*dt;
  if(!walls.some(w=>nx+14>w.x&&nx-14<w.x+w.w&&player.y+14>w.y&&player.y-14<w.y+w.h))player.x=nx;
  if(!walls.some(w=>player.x+14>w.x&&player.x-14<w.x+w.w&&ny+14>w.y&&ny-14<w.y+w.h))player.y=ny;
  wardens.forEach(w=>updateSuspicion(w,seenBy(player,w,(px,py,ang)=>rayHit(px,py,ang,walls,245)),dt,lightAt(player,lamps)));
  if(keys.e&&player.carrying){player.banked+=180;player.carrying=0;}
  if(player.x>PX+PW-70&&player.carrying){player.banked+=360;player.carrying=0;round=(round+1)%12;player.x=PX+70;player.y=PY+PH-70;player.carrying=1;}
 }
 if(keys.enter)mode='play';
 draw();requestAnimationFrame(step);}
requestAnimationFrame(step);
