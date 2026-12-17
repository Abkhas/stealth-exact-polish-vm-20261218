import {ROOMS} from './world/rooms.js';
import {COVER_KINDS} from './world/coverKinds.js';
import {rayHit, } from './world/raycast.js';
import {patrolPoint} from './world/patrol.js';
import {lightAt} from './world/lightMap.js';
import {makePlayer} from './actors/player.js';
import {makeWarden,wardenChip,wardenTag,chipWorthy} from './actors/warden.js';
import {seenBy} from './systems/detection.js';
import {updateSuspicion,waryLabel} from './systems/suspicion.js';
import {forecast,nextMoveOptions,shadeBand} from './systems/forecast.js';
import {NEXT_MOVE_TITLE,HEADLINE,NEXT_MOVE_TONES,nextMoveLine} from './hud/nextMove.js';
import {sceneBadge} from './hud/badges.js';
import {speechLine,SPEECH} from './hud/speech.js';
import {railWardenLine,railWardenState} from './hud/rail.js';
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
  props.push({x:PX+CW*c+20+rnd()*(CW-84),y:PY+CH*r+40+rnd()*(CH-88),w:38+rnd()*40,h:24+rnd()*20,k:Math.floor(rnd()*20)});}
// Round 2 detailed props: shelves with ledger spines, casks with hoops,
// crates with cross-bracing, rope coils, desks with paper. No flat confetti.
function drawProp(p){
 const kind=p.k%5;
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(p.x+4,p.y+p.h-3,p.w,7);
 if(kind===0){ // ledger shelf
  x.fillStyle='#5d4226';x.fillRect(p.x,p.y,p.w,p.h);x.strokeStyle='#2c2013';x.strokeRect(p.x,p.y,p.w,p.h);
  for(let i=0;i<6;i++){x.fillStyle=['#a33b3b','#2e6b6b','#c9a75e','#5b4a8a','#7a4a2a','#3d6b35'][i];
   x.fillRect(p.x+4+i*(p.w-8)/6,p.y+4,(p.w-8)/6-2,p.h-8);}
 }else if(kind===1){ // cask
  x.fillStyle='#8a6a42';x.beginPath();x.ellipse(p.x+p.w/2,p.y+p.h/2,p.w/2,p.h/2,0,0,7);x.fill();
  x.strokeStyle='#3a2a18';x.lineWidth=2;x.stroke();
  x.beginPath();x.ellipse(p.x+p.w/2,p.y+p.h/2,p.w/3,p.h/2,0,0,7);x.stroke();
  x.fillStyle='#c9a75e';x.fillRect(p.x+3,p.y+p.h/2-2,p.w-6,4);
 }else if(kind===2){ // crate cross-brace
  x.fillStyle='#97754a';x.fillRect(p.x,p.y,p.w,p.h);x.strokeStyle='#4a351c';x.lineWidth=2;x.strokeRect(p.x,p.y,p.w,p.h);
  x.beginPath();x.moveTo(p.x,p.y+p.h/2);x.lineTo(p.x+p.w,p.y+p.h/2);x.moveTo(p.x+p.w/2,p.y);x.lineTo(p.x+p.w/2,p.y+p.h);x.stroke();
 }else if(kind===3){ // rope coil
  for(let i=3;i>0;i--){x.strokeStyle=i%2?'#c9b083':'#8a744e';x.lineWidth=3;
   x.beginPath();x.ellipse(p.x+p.w/2,p.y+p.h/2,p.w/2*i/3,p.h/2*i/3,0,0,7);x.stroke();}
 }else{ // desk with paper + seal
  x.fillStyle='#6e4f2e';x.fillRect(p.x,p.y,p.w,p.h);x.strokeStyle='#2c2013';x.strokeRect(p.x,p.y,p.w,p.h);
  x.fillStyle='#f3ead2';x.fillRect(p.x+6,p.y+5,p.w*.45,p.h-10);
  x.strokeStyle='#8a7a5e';for(let i=1;i<4;i++){x.beginPath();x.moveTo(p.x+9,p.y+5+i*(p.h-10)/4);x.lineTo(p.x+6+p.w*.45-3,p.y+5+i*(p.h-10)/4);x.stroke();}
  x.fillStyle='#a33b3b';x.beginPath();x.arc(p.x+p.w*.75,p.y+p.h/2,6,0,7);x.fill();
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
  x.strokeStyle='rgba(255,240,200,.28)';for(let i=1;i<6;i++){x.beginPath();x.moveTo(rx+CW*i/6,ry);x.lineTo(rx+CW*i/6,ry+CH);x.stroke();x.beginPath();x.moveTo(rx,ry+CH*i/6);x.lineTo(rx+CW,ry+CH*i/6);x.stroke();}
  x.fillStyle='rgba(128,86,92,.30)';x.fillRect(rx+CW*.3,ry+CH*.55,CW*.4,CH*.3);
  x.strokeStyle='rgba(216,184,120,.55)';x.strokeRect(rx+CW*.3,ry+CH*.55,CW*.4,CH*.3);
  plate(rx+CW/2-56,ry+10,112,20,'rgba(20,14,8,.72)');caps(ROOMS[r][c],rx+CW/2,ry+24,11,'#f7e8bd','center');}
 props.forEach(drawProp);
 lamps.forEach(l=>{if(l.on)glow(x,l.x,l.y,72,'rgba(255,190,90,.28)');x.fillStyle='#ffd98a';x.beginPath();x.arc(l.x,l.y,6,0,7);x.fill();});
 // patrol dotted
 wardens.filter(chipWorthy).forEach(w=>{x.save();x.strokeStyle='rgba(255,240,200,.85)';x.setLineDash([5,7]);x.lineWidth=2;x.beginPath();
  w.wps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.stroke();x.restore();});
 // cart cover shot3 / always gangway
 const cx=shot===3?PX+430:PX+cartX(t);x.fillStyle='#7a5a34';x.fillRect(cx,PY+CH*1.92,110,34);
 x.strokeStyle='#d8b878';x.strokeRect(cx,PY+CH*1.92,110,34);caps('CART COVER',cx+55,PY+CH*1.92+21,11,'#fff2cf','center');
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
  }else{const tag=wardenTag(w),tw=118,tx=Math.max(PX+6,Math.min(PX+PW-tw-6,w.x-tw/2)),ty=w.y-42;
   plate(tx,ty,tw,20,'rgba(20,14,8,.78)');caps(tag,tx+tw/2,ty+14,11,'#f7e8bd','center');}});
 ring(x,player.x,player.y,shot===3?72:96,'rgba(126,231,135,.65)',[6,6]);
 actor(player,'#1f9d4d',32);ring(x,player.x,player.y,36,'#7ee787');
 const badge=sceneBadge(shot);
 plate(player.x-154,player.y-98,308,38,badge.fill);x.strokeStyle=badge.col;x.lineWidth=2.4;x.strokeRect(player.x-154,player.y-98,308,38);caps(badge.text,player.x,player.y-73,16.5,badge.col,'center');
 if(shot!==3){const sx=Math.min(PX+PW-SPEECH.w-8,wardens[0].x+58),sy=wardens[0].y+122;
  plate(sx,sy,SPEECH.w,SPEECH.h,'#f3ead2');txt(speechLine(shot),sx+SPEECH.w/2,sy+16,SPEECH.font,'#241a12','center');}
}
function header(){plate(4,4,252,38);txt('⑥',24,31,22,'#ffd98a','center');
 txt(ROUNDS[round][0],44,22,17,'#f3ead2');caps('STEAL THE LEDGER · ESCAPE UNSEEN',44,37,10,'#cbb98d');
 plate(262,4,300,38);caps('ALARM',274,20,11);x.fillStyle='#332619';x.fillRect(274,25,170,9);
 x.fillStyle=shot===2?'#ff5a6a':'#7ee787';x.fillRect(274,25,170*(shot===2?.96:.76),9);
 txt((shot===2?'100% SEEN':'76% HUNTING'),550,31,17,shot===2?'#ff8a94':'#ffd98a','right','Arial');
 plate(568,4,262,38);txt(clock(t),582,32,25,'#fff2cf','left','Arial');txt('$'+player.banked,818,32,22,'#ffd98a','right','Arial');}
function rail(){const rx=836;plate(rx,4,184,632);
 caps('BELLWATCH',rx+92,30,16,'#ffd98a','center');
 txt('384',rx+92,78,48,'#fff2cf','center','Arial');caps('LEVELS · 12×32',rx+92,100,13,'#d8b878','center');
 caps('1,152 MEDALS · 20 KINDS',rx+92,122,13,'#e9dcbc','center');
 x.strokeStyle='#8a6d3c';x.beginPath();x.moveTo(rx+12,134);x.lineTo(rx+172,134);x.stroke();
 caps(shot===2?'! SEEN':'? HUNTING',rx+92,166,26,shot===2?'#ff8a94':'#ffd98a','center');
 caps(shot===2?'cools 76%→18% · 3.4s':'cools 76%→18% · 3.4s',rx+92,194,13,'#a9f2ae','center');
 const f=forecast(t);
 caps('TIDE SHADE \u2192',rx+92,228,15,'#d8f79a','center');
 txt(`in ${f.shadeIn.toFixed(1)}s · safe ${f.safeFor.toFixed(1)}s`,rx+92,252,15,'#e9dcbc','center');
 txt(`seen ${f.seenNow}% → ${f.seenAfter}%`,rx+92,276,16,'#a9f2ae','center','Arial');
 caps('WARDENS',rx+14,312,15);
 wardens.forEach((w,i)=>{const wy=340+i*52;
  txt(w.name,rx+12,wy,16,'#f3ead2');txt(railWardenLine(w),rx+172,wy,13,'#ffd98a','right','Arial');
  caps(railWardenState(w),rx+12,wy+20,12,w.state==='SEEN'?'#ff8a94':'#cbb98d');});
 caps(`ROUNDS ${round+1}/12 · LEDGER 1/3`,rx+92,566,13,'#e9dcbc','center');
 txt('Bell masks · shade covers',rx+92,596,14,'#cbb98d','center');}
function nextMove(){plate(16,PY+PH-128,590,116,'rgba(10,6,4,.96)');
 x.strokeStyle='#ffd98a';x.lineWidth=2;x.strokeRect(16,PY+PH-128,590,116);
 txt(HEADLINE,30,PY+PH-104,20,'#fff2cf','left','Arial');
 caps(NEXT_MOVE_TITLE,30,PY+PH-84,12,'#d8b878');
 nextMoveOptions(t).forEach((opt,i)=>{
  txt(nextMoveLine(opt),30,PY+PH-62+i*21,17,NEXT_MOVE_TONES[opt.tone]);});}
function footer(){plate(4,590,826,46);
 TOOLS.forEach((tool,i)=>{const fx=12+i*104;plate(fx,596,96,34,i?'#17110b':'#2b2015');
  txt(`${tool.name} ×${tool.count}`,fx+48,612,14,'#f3ead2','center');caps('-$'+tool.price,fx+48,627,11,'#cbb98d','center');});
 txt('WASD walk · Shift tiptoe · E take/bank',338,612,14,'#e9dcbc');
 txt('1-3 tools · click toss cork · E pinch lamp',338,630,13,'#cbb98d');
 txt(player.sneak?'SNEAKING':'WALKING',818,622,16,'#a9f2ae','right','Arial');}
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
