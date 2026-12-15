import {clamp,mix,rgba,hash,oval,line,poly,TAU,type Point} from './fx-kit';
import {radiance,ramp} from './film-paint';
import {finishes,stroke,flower} from './surface-detail';
import type {CreatureProfile} from './creature-profiles';

// Trace the vane from its own hinge. The breadth on either side of the shaft
// is measured in the silhouette, including curved primaries and covered roots.
export function detailPlume(g:any,p:CreatureProfile,a:any,box:number[],mask:Uint8Array,tip:Point,span:number){
 const id=p.id,[shade,body,lit,reflected,spec]=finishes[id],tail=a.kind==='tailFeather',cover=a.kind==='wingCover';
 const [x0,y0,w,h]=box,W=g.canvas.width,H=g.canvas.height,z=W/w;
 const [cx,cy]=a.pivot??p.wing.shoulder;
 if(cover){
  radiance(g,x0+w*.37,y0+h*.24,w*.48,h*.46,lit,.31);
  radiance(g,x0+w*.56,y0+h*.96,w*.7,h*.48,shade,.36);
  if(id==='modern'){stroke(g,'#cce6da',1.5,b=>{b.moveTo(391,356);b.quadraticCurveTo(459,279,550,348)});}
  if(id==='tang'){flower(g,445,350,24,7,'#b77133','#edb35d','#ffeda7',.1);}
  return;
 }
 if(span<=1)return;
 if(id==='qin'&&!tail){
  const x=cx,y=cy;g.fillStyle=ramp(g,y-10,y+17,'#162e363a','#f3d1955e','#4f433a00','#2d180fa4');g.fillRect(x-22,y-19,44,43);
  for(const side of [-1,1]){oval(g,x+side*9,y-2,2.6,2.9,'#603f28');oval(g,x+side*9-.5,y-3,1.6,1.6,'#e0b16a');}
  line(g,[[x-11,y+12],[x,y+16],[x+10,y+12]],'#ddc189',1.15,.73);return;
 }
 if(id==='rep'&&tail){
  if(a.source?.startsWith('03')){g.save();g.translate(cx,cy);g.rotate(Math.atan2(tip[1]-cy,tip[0]-cx));
   for(let row=-2;row<=2;row++){let x=19;for(let j=0;j<7;j++){const len=3+hash(row*21+j)*12;line(g,[[x,row*5],[x+len,row*5]],'#4b392c',1.1,.7);x+=len+3;}}
   oval(g,123,2,8,8,'#8d2d21','#f2cd87',1);g.restore();}return;
 }
 if(a.source?.includes('ribbon')||a.source?.includes('silk-')||a.source?.includes('streamer')){
  radiance(g,x0+w*.6,y0+h*.44,w*.3,h*.5,lit,.41);radiance(g,x0+w*.29,y0+h*.66,w*.18,h*.7,shade,.39);return;
 }
 const dx=(tip[0]-cx)/span,dy=(tip[1]-cy)/span;
 const N=80,lo=Array(N+1).fill(Infinity),hi=Array(N+1).fill(-Infinity);
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++)if(mask[k]>94){
  const x=i/z+x0-cx,y=j/z+y0-cy,u=Math.round((dx*x+dy*y)/span*N),t=-dy*x+dx*y;
  if(u>=0&&u<=N){lo[u]=Math.min(lo[u],t);hi[u]=Math.max(hi[u],t);}
 }
 for(let i=0;i<=N;i++)if(!Number.isFinite(lo[i])){lo[i]=i?lo[i-1]:0;hi[i]=i?hi[i-1]:0;}
 const pt=(t:number,width=0):Point=>{
  const u=clamp(t)*N,i=Math.min(N-1,Math.floor(u)),q=u-i,r=mix(lo[i],lo[i+1],q),s=mix(hi[i],hi[i+1],q);
  const v=mix(r,s,.49+width*.5);return [span*t,v];
 };
 g.save();g.translate(cx,cy);g.rotate(Math.atan2(dy,dx));g.lineCap='round';g.lineJoin='round';
 const axis=(f:number)=>Array.from({length:43},(_,i)=>pt(.027+.951*i/42,f));
 const coarse=span>105,glassy=id==='today',enamel=id==='qing'||id==='tang'||id==='han';
 const glow=enamel?'#ffdf86':glassy?'#ccfcff':lit;
 const volume=g.createLinearGradient(0,0,span,0);volume.addColorStop(0,rgba(shade,.46));volume.addColorStop(.22,rgba(body,.15));volume.addColorStop(.5,rgba(lit,.04));volume.addColorStop(.78,rgba(reflected,.23));volume.addColorStop(1,rgba(glow,.40));
 g.fillStyle=volume;g.fillRect(-3,-h-w,span+12,2*(h+w));
 const w2=axis(-.04),upper=axis(-1),lower=axis(1);
 poly(g,[...w2,...lower.slice().reverse()],rgba(shade,glassy?.28:.24));
 poly(g,[...w2,...upper.slice().reverse()],rgba(glow,.12));
 if(glassy){
  poly(g,[pt(.07),pt(.57,-1),pt(.73,0),pt(.31,.95)],'#03b7e63c');
  poly(g,[pt(.68),pt(.88,.96),pt(.99),pt(.73,-.91)],'#fffff94a');
  line(g,[pt(.23,-.86),pt(.4,.35),pt(.59,-.68),pt(.65,.66)],'#c0fbff',.98,.72);
 }else if(id==='phil'&&!tail){
  for(let j=0;j<4;j++)line(g,axis(-.8+j*.46),'#513026',.9,.43);
  for(const t of [.18,.63,.91]){line(g,[pt(t,-.99),pt(t,1)],'#3e2121',4);line(g,[pt(t+.008,-1),pt(t+.008,1)],'#ffe5a0',1.07);}
 }else{
  const n=Math.max(8,Math.min(79,Math.floor(span/(spec>.5?6.75:5.2)))),ink=spec>.6?'#fcd587':glow;
  for(let j=0;j<n;j++){
   const v=.07+.82*j/n,u=hash(j+381*(a.index||1));
   for(const side of [-1,1]){
    const t=Math.min(.992,v+(.084+.094*u)*(1-v*.5)),root=pt(v,0),end=pt(t,side*(.83+.24*u)),control=pt(mix(v,t,.64),side*.34);
    stroke(g,rgba(j%3===1?shade:ink,(j%5===0?.4:.21)*(.56+u*.53)),coarse?.82:.59,b=>{b.moveTo(...root);b.quadraticCurveTo(...control,...end)});
   }
  }
 }
 if(id==='yuan')for(let j=0;j<4;j++){
  const t=.52+j*.105;poly(g,[pt(t-.04,-1),pt(t,.09),pt(t-.033,1),pt(t,.98),pt(t+.039,0),pt(t,-1)],'#41212b62');
 }
 if(id==='qing'&&tail){
  const t=.85,[x,y]=pt(t),r=Math.max(3,Math.min(15,(pt(t,1)[1]-pt(t,-1)[1])*.41));
  oval(g,x,y,r*1.52,r,glow,'#362623',1.25);oval(g,x+1,y,r*1.38,r*.8,'#008474');oval(g,x+2,y,r*.94,r*.62,'#0d2e56','#7ef1bd',.9);oval(g,x+r*.42,y-r*.21,r*.24,r*.15,'#fef3c8');
 }
 const shaft=axis(-.015).slice(0,tail&&['tang','dawn','qing'].includes(id)?30:42);
 line(g,shaft,shade,coarse?2.25:1.46,.52);line(g,shaft.map(([x,y])=>[x,y-.56] as Point),glow,coarse?1.46:1,.91);
 if(enamel||glassy||id==='rep'||id==='bronze'){
  line(g,axis(-.85),glow,.95,.69);line(g,axis(.87),shade,1.3,.63);
  const [x,y]=pt(.15);oval(g,x,y,2.4,2.4,'#7d5d38',glow,.7);oval(g,x-.7,y-.9,.95,.86,'#fff7cc');
 }
 g.restore();
}
