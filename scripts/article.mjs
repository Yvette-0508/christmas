import fs from 'fs';import {SCENES} from '../src/content.js';
const P=t=>`<p style="margin:0 0 20px;font-size:16px;line-height:1.8;color:#333333;">${t}</p>`;
const I=(f,a)=>`<p style="margin:0 0 20px;"><img src="assets/${f}" alt="${a}" style="width:100%;display:block;"></p>`;
const H=(n,t)=>`<p style="margin:36px 0 4px;font-size:13px;color:#5f7a12;">${n}</p><p style="margin:0 0 14px;font-size:21px;line-height:1.4;font-weight:bold;color:#111111;">${t}</p>`;
const f=['','1-agent.jpg','2-eval.jpg','3-newsletter.jpg','4-data.jpg','5-strategy.jpg'];
let h=P('明天就是圣诞节。今年，我们把正在做的事情放进了一个小宇宙：五个世界，最后汇成一棵圣诞树。')+I('0-intro.jpg','ZEN 宇宙');
for(let i=1;i<6;i++)h+=H(SCENES[i].tag,SCENES[i].title)+I(f[i],SCENES[i].title)+P(SCENES[i].text);
h+=H(SCENES[6].tag,'圣诞快乐')+I('tree.gif','圣诞树')+P('愿你的新年有星光，也有好奇心。')+P('<strong>点击文末「阅读原文」，亲手点亮这棵圣诞树。</strong>');
fs.writeFileSync('dist/article.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>公众号文章预览</title><body style="margin:0;font-family:'PingFang SC',sans-serif;background:#fff"><button id="b" style="position:sticky;top:0;width:100%;height:48px;border:0;background:#c8f250;font-size:16px;cursor:pointer">复制正文</button><section id="a" style="max-width:640px;margin:auto;padding:24px 18px">${h}</section><script>b.onclick=()=>{const r=document.createRange();r.selectNodeContents(a);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent=document.execCommand('copy')?'已复制，去公众号编辑器粘贴':'请手动复制';s.removeAllRanges()}</script></body></html>`);
