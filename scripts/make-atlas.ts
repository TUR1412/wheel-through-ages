import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { harness, save } from './render';

GlobalFonts.registerFromPath('assets/fonts/film-serif.woff2', 'FilmSerif');
const film = createCanvas(1920,1080), fg = film.getContext('2d');
const runtime = await harness();
const chapters = runtime.SCENES;
const focusTime:Record<string,number>={pro:14,dawn:28.8,bronze:36.8,phil:46.6,qin:52.6,han:56.9,wei:65.2,tang:82.7,song:108.94,yuan:115.3,ming:119.3,qing:123.1,rep:127.4,modern:139.1,today:165,epi:200};
const cols = 4, cellW = 384, cellH = 278, padX = 32, gapX = 16, gapY = 18;
const top = 237, headerH = 142, footerH = 72;
const width = padX*2 + cols*cellW + (cols-1)*gapX;
const rows = Math.ceil(chapters.length/cols), height = top + rows*cellH + (rows-1)*gapY + footerH;
const canvas = createCanvas(width, height), g = canvas.getContext('2d');
const bg = g.createLinearGradient(0,0,width,height);
bg.addColorStop(0,'#091d27'); bg.addColorStop(.52,'#153a40'); bg.addColorStop(1,'#0a232d');
g.fillStyle=bg; g.fillRect(0,0,width,height);
const glow=g.createRadialGradient(width*.5,50,20,width*.5,120,1000);
glow.addColorStop(0,'#c7b67918');glow.addColorStop(1,'#c7b67900');g.fillStyle=glow;g.fillRect(0,0,width,headerH+120);
// Fine wheel-like register marks frame the title without competing with the plates.
g.save();g.strokeStyle='#d7c49218';g.lineWidth=1;
for(let k=0;k<4;k++){g.beginPath();g.ellipse(width/2,46,235+k*22,235+k*22,0,0,Math.PI*2);g.stroke();}
g.restore();
g.textAlign='center';g.fillStyle='#c8bf99';g.font='500 13px sans-serif';g.fillText('A VISUAL CHRONICLE  /  CHAPTER ATLAS',width/2,47);
g.fillStyle='#f0e5c6';g.font='500 49px FilmSerif';g.fillText('沿轮而行 · 十六章图录',width/2,113);
g.fillStyle='#aebdae';g.font='400 17px FilmSerif';g.fillText('同一只鹈鹕，以十六段山河画卷走过由远古至当代的旅程',width/2,153);
g.strokeStyle='#cbbb8b60';g.lineWidth=1;g.beginPath();g.moveTo(95,185);g.lineTo(width-95,185);g.stroke();
const thumbW=cellW-16,thumbH=Math.round(thumbW*9/16);
for(const [i,c] of chapters.entries()){
  const A=focusTime[c.id]??(c.start+c.end)/2,T=A+3;await runtime.at(T);runtime.render(fg,T,runtime.assets);
  const col=i%cols,row=Math.floor(i/cols),x=padX+col*(cellW+gapX),y=top+row*(cellH+gapY);
  g.save();g.shadowColor='#020b10a8';g.shadowBlur=16;g.shadowOffsetY=7;g.fillStyle='#102b33';g.fillRect(x,y,cellW,cellH);g.restore();
  const imageTop=y+9;
  g.drawImage(film,x+8,imageTop,thumbW,thumbH);
  g.strokeStyle='#cbb98566';g.lineWidth=1;g.strokeRect(x+8.5,imageTop+.5,thumbW-1,thumbH-1);
  g.fillStyle='#e8ddbe';g.textAlign='left';g.font='500 19px FilmSerif';g.fillText(c.title,x+13,y+thumbH+39);
  g.fillStyle='#aebbaa';g.font='400 13px FilmSerif';g.fillText(c.era,x+13,y+thumbH+59);
  g.textAlign='right';g.fillStyle='#c9b781';g.font='500 12px sans-serif';g.fillText(String(i+1).padStart(2,'0'),x+cellW-12,y+thumbH+37);
  g.fillStyle='#859d94';g.font='400 11px sans-serif';g.fillText(`A ${(A).toFixed(1)}s`,x+cellW-12,y+thumbH+58);
}
const fy=height-30;g.strokeStyle='#cbbb8b4a';g.lineWidth=1;g.beginPath();g.moveTo(85,fy-18);g.lineTo(340,fy-18);g.moveTo(width-340,fy-18);g.lineTo(width-85,fy-18);g.stroke();
g.textAlign='center';g.fillStyle='#c4c3a8';g.font='400 14px sans-serif';g.fillText('TUR1412   ·   opus55 × astra   ·   WHEEL THROUGH AGES',width/2,fy-13);
mkdirSync('docs',{recursive:true});
const outPath='docs/时代图录.jpg', outputWidth=Math.min(width,1600);
const bytes=save(canvas,outPath,outputWidth,88);
console.log({path:outPath,width:outputWidth,height:Math.round(height*outputWidth/width),bytes,chapters:chapters.length});
