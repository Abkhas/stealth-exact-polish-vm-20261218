import {ROOMS} from './world/rooms.js';
import {COVER_KINDS} from './world/coverKinds.js';
import {rayHit, } from './world/raycast.js';
import {patrolPoint} from './world/patrol.js';
import {lightAt} from './world/lightMap.js';
import {makePlayer} from './actors/player.js';
import {makeWarden} from './actors/warden.js';
import {seenBy} from './systems/detection.js';
import {updateSuspicion} from './systems/suspicion.js';
import {forecast} from './systems/forecast.js';
import {cartX} from './systems/cart.js';
import {TOOLS} from './items/tools.js';
import {ROUNDS} from './state/campaign.js';
import {clock} from './hud/format.js';
import {coneColor} from './fx/cones.js';
import {glow} from './fx/glow.js';
import {ring} from './fx/rings.js';
import {keys,axis} from './engine/input.js';

const cv=document.getElementById('c'),x=cv.getContext('2d');
const shot=+new URLSearchParams(location.search).get('shot')||0;
const PX=4,PY=46,PW=826,PH=540,CW=PW/3,CH=PH/3;
let round=shot===1?5:shot===2?2:shot===3?5:0, t=shot?42.8:0, mode=shot===4?'title':'play';
let player=makePlayer(PX+CW*1.55,PY+CH*1.45); player.carrying=1; player.banked=275;
const names=['MARA','TOLL','VESK','ODILE'];
let wardens=names.map((n,i)=>makeWarden(n,PX+CW*(.5+i*.65),PY+CH*(.5+(i%2)*1.4),
 [{x:PX+CW*(.25+i*.6),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*.35},{x:PX+CW*(.8+i*.55),y:PY+CH*1.65},{x:PX+CW*(.25+i*.6),y:PY+CH*1.65}]));
wardens[0].suspicion=shot===2?100:76; wardens[0].state=shot===2?'SEEN':'HUNTING'; wardens[0].timer=2.1;
wardens[1].suspicion=45; wardens[1].state='SEARCHING'; wardens[1].timer=4.8;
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
 for(let r=0;r<3;r++)for(let c=0;c<3;c++)for(let i=0;i<6;i++)
  props.push({x:PX+CW*c+26+rnd()*(CW-70),y:PY+CH*r+34+rnd()*(CH-74),w:44+rnd()*34,h:26+rnd()*18,k:Math.floor(rnd()*20)});}
function plate(a,b,w,h,fill='#17110b'){x.fillStyle=fill;x.strokeStyle='#8a6d3c';x.lineWidth=1.5;
 x.beginPath();x.roundRect(a,b,w,h,5);x.fill();x.stroke();}
function txt(s,a,b,size=13,col='#e9dcbc',align='left',font='Georgia'){x.fillStyle=col;x.font=`${size}px ${font},serif`;x.textAlign=align;x.fillText(s,a,b);}
function caps(s,a,b,size=11,col='#d8b878',align='left'){txt(s,a,b,size,col,align,'Arial');}
function drawMaze(){
 x.fillStyle='#241a12';x.fillRect(PX,PY,PW,PH);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const rx=PX+CW*c,ry=PY+CH*r;
  x.fillStyle=(r+c)%2?'#2b2015':'#332619';x.fillRect(rx,ry,CW,CH);
  x.strokeStyle='rgba(216,184,120,.13)';for(let i=1;i<6;i++){x.beginPath();x.moveTo(rx+CW*i/6,ry);x.lineTo(rx+CW*i/6,ry+CH);x.stroke();x.beginPath();x.moveTo(rx,ry+CH*i/6);x.lineTo(rx+CW,ry+CH*i/6);x.stroke();}
  x.fillStyle='rgba(74,48,96,.55)';x.fillRect(rx+CW*.3,ry+CH*.55,CW*.4,CH*.3);
  plate(rx+CW/2-62,ry+14,124,22,'rgba(10,7,5,.88)');caps(ROOMS[r][c],rx+CW/2,ry+29,12,'#f0dfae','center');}
 props.forEach(p=>{x.fillStyle=['#8a6a42','#6e5638','#97835e','#5d6b74'][p.k%4];x.fillRect(p.x,p.y,p.w,p.h);
  x.strokeStyle='#2c2013';x.strokeRect(p.x,p.y,p.w,p.h);x.beginPath();x.moveTo(p.x,p.y+p.h/2);x.lineTo(p.x+p.w,p.y+p.h/2);x.stroke();});
 lamps.forEach(l=>{if(l.on)glow(x,l.x,l.y,72,'rgba(255,190,90,.28)');x.fillStyle='#ffd98a';x.beginPath();x.arc(l.x,l.y,6,0,7);x.fill();});
 // patrol dotted
 wardens.forEach(w=>{x.save();x.strokeStyle='rgba(240,210,140,.75)';x.setLineDash([4,6]);x.beginPath();
  w.wps.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();x.stroke();x.restore();
  w.wps.forEach((p,i)=>{x.fillStyle='#17110b';x.beginPath();x.arc(p.x,p.y,10,0,7);x.fill();x.strokeStyle='#d8b878';x.stroke();txt(i+1,p.x,p.y+4,11,'#f0dfae','center','Arial');});});
 // cart cover shot3 / always gangway
 const cx=shot===3?PX+430:PX+cartX(t);x.fillStyle='#7a5a34';x.fillRect(cx,PY+CH*1.92,110,34);
 x.strokeStyle='#d8b878';x.strokeRect(cx,PY+CH*1.92,110,34);caps('CART COVER',cx+55,PY+CH*1.92+21,11,'#fff2cf','center');
 x.strokeStyle='#c9a75e';x.beginPath();x.moveTo(PX+30,PY+CH*1.92+42);x.lineTo(PX+PW-30,PY+CH*1.92+42);x.stroke();
 // walls on top
 walls.forEach(w=>{x.fillStyle='#120d09';x.fillRect(w.x,w.y,w.w,w.h);x.fillStyle='#9a7a44';x.fillRect(w.x,w.y,w.w,3);});
 // exit
 x.fillStyle='#0b3540';x.fillRect(PX+PW-54,PY+CH*1.25,44,92);x.strokeStyle='#39d5e8';x.lineWidth=3;x.strokeRect(PX+PW-54,PY+CH*1.25,44,92);
 txt('TIDE',PX+PW-32,PY+CH*1.25+34,17,'#7df3ff','center','Arial');txt('GATE',PX+PW-32,PY+CH*1.25+56,17,'#7df3ff','center','Arial');
 txt('EXIT →',PX+PW-96,PY+CH*1.25+48,17,'#7df3ff','center','Arial');
}
function cone(w){const seen=w.state==='SEEN';x.beginPath();x.moveTo(w.x,w.y);
 for(let a=-.38;a<=.38;a+=.06){const d=rayHit(w.x,w.y,w.angle+a,walls,190);x.lineTo(w.x+Math.cos(w.angle+a)*d,w.y+Math.sin(w.angle+a)*d);}
 x.closePath();x.fillStyle=coneColor(seen);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.6;x.stroke();}
function actor(p,col,r,label){x.fillStyle=col;x.beginPath();x.arc(p.x,p.y,r,0,7);x.fill();
 x.strokeStyle='#fff';x.lineWidth=3;x.stroke();x.fillStyle='#ffe9a8';x.beginPath();x.arc(p.x,p.y-r-4,6,0,7);x.fill();}
function drawActors(){
 wardens.forEach((w,i)=>{const p=shot?{x:w.x,y:w.y}:patrolPoint(w.wps,t*.12+i);w.x=p.x;w.y=p.y;
  w.angle=shot===1?.55:shot===2?2.7:shot===3?.15:Math.atan2(player.y-w.y,player.x-w.x);
  cone(w);actor(w,'#7c2d2d',15);
  plate(w.x-58,w.y<110?w.y+24:w.y-52,116,24,'rgba(10,7,5,.92)');
  caps(`${w.name} ${w.state} ${Math.round(w.suspicion)}% ${w.timer?w.timer.toFixed(1)+'s':''}`,w.x,w.y<110?w.y+40:w.y-36,11,w.state==='SEEN'?'#ff8a94':'#ffd98a','center');});
 ring(x,player.x,player.y,shot===3?72:96,'rgba(126,231,135,.65)',[6,6]);
 actor(player,'#1f7a3d',17);ring(x,player.x,player.y,24,'#7ee787');
 const badge=shot===2?'SEEN — BREAK THE LINE':shot===3?'IN THE HUSH · CLATTER':'NEAR MISS · IN THE HUSH';
 plate(player.x-92,player.y-78,184,26,shot===2?'#4a1118':'#173d22');caps(badge,player.x,player.y-60,13,shot===2?'#ffb3ba':'#a9f2ae','center');
 if(shot!==3){plate(wardens[0].x+34,wardens[0].y+34,190,28,'#f3ead2');txt(shot===2?'Come out of the casks!':'Who is by the ledgers?',wardens[0].x+129,wardens[0].y+53,13,'#241a12','center');}
}
function header(){plate(4,4,252,38);txt('⑥',24,31,22,'#ffd98a','center');
 txt(ROUNDS[round][0],44,22,17,'#f3ead2');caps('STEAL THE LEDGER · ESCAPE UNSEEN',44,37,10,'#cbb98d');
 plate(262,4,300,38);caps('ALARM',274,20,11);x.fillStyle='#332619';x.fillRect(274,25,170,9);
 x.fillStyle=shot===2?'#ff5a6a':'#7ee787';x.fillRect(274,25,170*(shot===2?.96:.76),9);
 txt((shot===2?'100% SEEN':'76% HUNTING'),550,31,17,shot===2?'#ff8a94':'#ffd98a','right','Arial');
 plate(568,4,262,38);txt(clock(t),582,32,25,'#fff2cf','left','Arial');txt('$'+player.banked,818,32,22,'#ffd98a','right','Arial');}
function rail(){const rx=836;plate(rx,4,184,632);
 caps('BELLWATCH',rx+92,28,15,'#ffd98a','center');
 txt('384',rx+92,72,44,'#fff2cf','center','Arial');caps('LEVELS · 12×32',rx+92,92,12,'#d8b878','center');
 caps('1,152 MEDALS · 20 KINDS',rx+92,112,12,'#e9dcbc','center');
 x.strokeStyle='#8a6d3c';x.beginPath();x.moveTo(rx+12,124);x.lineTo(rx+172,124);x.stroke();
 caps(shot===2?'! SEEN':'? HUNTING',rx+92,150,22,shot===2?'#ff8a94':'#ffd98a','center');
 txt(shot===2?'Break the line, find dark.':'A lantern passed close.',rx+92,172,13,'#e9dcbc','center');
 const f=forecast(t);caps('FORECAST',rx+14,202,11);txt(`${f.label} ${f.left.toFixed(1)}s`,rx+170,202,14,'#a9f2ae','right','Arial');
 caps('LAMPLIGHT',rx+14,228,11);txt(shot===2?'HALF-LIT':'IN THE HUSH',rx+170,228,13,'#a9f2ae','right','Arial');
 caps('FOOTFALL',rx+14,252,11);txt(shot===3?'CLATTER':'SOFT',rx+170,252,13,shot===3?'#ff8a94':'#a9f2ae','right','Arial');
 caps('LEDGERS 1/3 · BELLS 1',rx+92,278,13,'#e9dcbc','center');
 caps('WARDENS',rx+14,308,13);
 wardens.forEach((w,i)=>{txt(w.name,rx+14,334+i*26,14,'#f3ead2');
  txt(`${w.state} ${Math.round(w.suspicion)}%`,rx+170,334+i*26,12,w.state==='SEEN'?'#ff8a94':'#ffd98a','right','Arial');});
 caps('ON SITE',rx+14,452,13);
 txt('Bell masks steps 1.5s',rx+14,476,13);txt('Cart cover rolling',rx+14,500,13);txt('Lamp-lighter · E snuff',rx+14,524,13);
 caps(`ROUNDS ${round+1}/12`,rx+14,556,13);
 txt('✓ '+ROUNDS[Math.max(0,round-1)][0],rx+14,580,13,'#a9f2ae');
 txt('▶ '+ROUNDS[round][0],rx+14,604,13,'#ffd98a');}
function nextMove(){plate(16,PY+PH-92,560,80,'rgba(12,8,5,.94)');
 caps('NEXT MOVE — CHOOSE AT THE DESK',30,PY+PH-66,13,'#ffd98a');
 txt('1  BANK $180 safe · bell raises searchers +15%',30,PY+PH-40,17,'#f3ead2');
 txt('2  CARRY $360 · caught loses ALL carried',30,PY+PH-16,17,'#a9f2ae');}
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
function draw(){x.fillStyle='#060403';x.fillRect(0,0,1024,640);
 if(mode==='title'){title();return;}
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
