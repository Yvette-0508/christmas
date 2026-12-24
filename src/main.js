import * as THREE from 'three';
import {SCENES,BRAND} from './content.js';
import {createWorld} from './world.js';
import {play,stop} from './music.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
$('brand').textContent=BRAND;$('dots').innerHTML=SCENES.map(()=>'<i></i>').join('');
if(q.has('clean'))document.body.classList.add('clean');
const start=Math.max(0,Math.min(SCENES.length-1,+q.get('scene')||0));
let cur=-1,world=null,music=false,touched=false,tm;
function fill(i){const s=SCENES[i];$('tag').textContent=s.tag;$('title').textContent=s.title;$('text').textContent=s.text;$('next').textContent=s.next;$('back').hidden=i===0;
 [...$('dots').children].forEach((d,k)=>d.classList.toggle('on',k===i));$('words').classList.remove('off')}
function go(i,now){i=(i+SCENES.length)%SCENES.length;if(i===cur)return;cur=i;clearTimeout(tm);if(now)fill(i);else{$('words').classList.add('off');tm=setTimeout(()=>fill(i),350)}world&&world.go(i,now)}
function setMusic(on){music=on?play():(stop(),false);$('sound').textContent='音乐 '+(music?'开':'关');$('sound').setAttribute('aria-pressed',music)}
try{world=createWorld($('c'),THREE)}catch(e){console.error(e);document.body.style.background='radial-gradient(circle at 50% 30%,#1d4a33,#000 60%)'}
go(start,true);
$('next').onclick=()=>{if(!touched){touched=true;setMusic(true)}go(cur+1)};
$('back').onclick=()=>go(cur-1);$('sound').onclick=()=>{touched=true;setMusic(!music)};
let x0=0,y0=0;$('c').addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
$('c').addEventListener('pointerup',e=>{const x=e.clientX-x0,y=e.clientY-y0,d=Math.abs(x)>Math.abs(y)?x:y;if(d<-45&&cur<SCENES.length-1)go(cur+1);if(d>45&&cur>0)go(cur-1)});
addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&cur<SCENES.length-1)go(cur+1);if(e.key==='ArrowLeft'&&cur>0)go(cur-1)});
document.addEventListener('visibilitychange',()=>{if(music)document.hidden?stop():play()});
window.__world=world;
