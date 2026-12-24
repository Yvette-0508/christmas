// Renders article assets into dist/assets (needs Chrome + ffmpeg)
import {chromium} from 'playwright'; import fs from 'fs'; import {execFileSync as x} from 'child_process';
const A='dist/assets',F='/tmp/xmas_frames';fs.mkdirSync(A,{recursive:true});fs.rmSync(F,{recursive:true,force:true});fs.mkdirSync(F);
const url='file://'+process.cwd()+'/dist/index.html',b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']});
const shot=async(w,h,d,qs,path)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d});await p.goto(url+qs);await p.waitForTimeout(1500);await p.screenshot({path,type:'jpeg',quality:88});await p.close()};
const names=['intro','agent','eval','newsletter','data','strategy','tree'];
for(let i=0;i<7;i++)await shot(540,600,2,'?clean&scene='+i,`${A}/${i}-${names[i]}.jpg`);
await shot(900,383,2,'?clean&scene=6',`${A}/cover.jpg`);
const p=await b.newPage({viewport:{width:405,height:720},deviceScaleFactor:1.7778});await p.goto(url);await p.waitForTimeout(500);
let n=0;const fps=24,cap=async s=>{for(let i=0;i<s*fps;i++){await p.evaluate(d=>__world.step(d),1/fps);await p.screenshot({path:`${F}/${String(n++).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}};
await p.evaluate(()=>__world.setManual(true));await cap(2.5);
for(let i=1;i<7;i++){await p.click('#next');await cap(i===6?9:5)}
const g=await b.newPage({viewport:{width:480,height:540}});await g.goto(url+'?clean&scene=5');await g.waitForTimeout(500);
await g.evaluate(()=>{__world.setManual(true);__world.go(6);for(let i=0;i<52;i++)__world.step(.05)});
for(let i=0;i<65;i++){await g.evaluate(()=>__world.step(.1));await g.screenshot({path:`${F}/g${String(i).padStart(3,'0')}.png`})}
await b.close();
x('ffmpeg',['-loglevel','error','-y','-framerate',''+fps,'-i',F+'/%05d.jpg','-vf','scale=720:1280','-c:v','libx264','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',A+'/journey.mp4']);
x('ffmpeg',['-loglevel','error','-y','-framerate','10','-i',F+'/g%03d.png','-vf','scale=420:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none',A+'/tree.gif']);
