import {chromium} from 'playwright'; import fs from 'fs';
const out='/tmp/xmas';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,900)));p.on('pageerror',e=>console.log('PAGEERR',e.message));
for(let i=0;i<7;i++){await p.goto('file://'+process.cwd()+'/dist/index.html?scene='+i);await p.waitForTimeout(1800);await p.screenshot({path:`${out}/${i}.png`})}
await b.close();
