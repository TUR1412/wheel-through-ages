import {lyrics} from './data';import {worldPoint,ridePose} from './world';import {sampleCreature} from './creatures';import {direction} from './choreography';
const TAU=Math.PI*2,clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a:number,b:number,u:number)=>a+(b-a)*u,sm=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const LYRIC_SAFE={left:180,right:1740,top:85,bottom:440};
export const KINETIC_SCORE=lyrics.map((l,i)=>({index:i,events:Object.keys(l.hero).map((word,k)=>({word,kind:i>=12&&i<=19||i>=32&&i<=39?'chorus-accent':'ink-accent',at:k*.22,duration:l.e-l.s}))}));
export function sampleKineticLyrics(A:number,cam:any,assets:any){const index=lyrics.findIndex(l=>A>=l.s&&A<l.e);if(index<0)return null;const l=lyrics[index],d=direction(A),age=A-l.s,u=clamp(age/(l.e-l.s)),alpha=sm(0,.13,age)*(1-sm(l.e-.16,l.e,A)),hero=assets.heroes[cam.sceneId==='pro'?'default':cam.sceneId]||assets.heroes.default;
 const pose=ridePose(A,hero),rig=hero?.rig?sampleCreature(hero,pose,A+3):null,eye=rig?worldPoint(cam,...rig.worldEye):[780,450];
 const night=['dawn','bronze','tang','qing','rep','today','epi'].includes(cam.sceneId),ink=night?'#f2e6bf':'#213b39',shadow=night?'rgba(13,35,37,.6)':'rgba(248,241,218,.46)';
 const title=d.big||index===41,parts=l.text.split(' '),single=parts.length===1;const baseX=title?(cam.sceneId==='today'?(d.index===0?1310:530):960):1000,baseY=title?150:164;
 const rows=title&&parts.length>1?parts:single?[l.text]:[parts.join(' ')];const glyphs:any[]=[];let logical=0;
 const phraseShift=title?0:Math.min(0,eye[1]-110-baseY-38);
 for(let row=0;row<rows.length;row++){const text=rows[row],chars=[...text],size=title?(row===0?118:48):58,tracking=title&&row===0?9:5,widths=chars.map(c=>c===' '?size*.45:size),total=widths.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);let x=baseX-total/2;
  for(let j=0;j<chars.length;j++){const ch=chars[j],xx=x+widths[j]/2;x+=widths[j]+tracking;if(ch===' ')continue;const word=Object.keys(l.hero).find(w=>w.includes(ch)&&l.text.indexOf(w)>=0),isKey=!!word;const onset=title?Math.min(j*.055,.22):isKey?.12:0,local=Math.max(0,age-onset),strike=isKey?Math.exp(-local*7)*sm(0,.05,local):0,beat=isKey?d.beat*(title?.014:.009):0;let yy=baseY+row*119+phraseShift;
   glyphs.push({ch,x:xx,y:yy+18*(1-sm(onset,onset+.22,age))-strike*7,size,scale:1+strike*(title?.12:.07)+beat,alpha:alpha*(.72+.28*sm(onset,onset+.08,age)),key:isKey,idx:logical++});
  }
 }
 return {index,text:l.text,alpha,ink,shadow,glyphs,title,direction:d,pose,eye,hero,rig,age,u};}
export function drawKineticLyrics(g:any,A:number,cam:any,assets:any,stage:0|1){const f=sampleKineticLyrics(A,cam,assets);if(!f)return;const d=f.direction;
 if(stage===0){if(!d.active||!d.big)return;g.save();g.globalAlpha=f.alpha;const p=worldPoint(cam,f.pose.x,f.pose.y-160),u=sm(0,.65,d.t),a=Math.exp(-d.t*2.6)*sm(0,.06,d.t);if(a>.01){g.strokeStyle=f.ink;g.lineWidth=1.4;for(const side of [-1,1]){g.globalAlpha=a*.5;g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(p[0]+side*180,p[1]-150,960+side*420,410,960+side*(300+u*230),295);g.stroke();}}
 g.restore();return;}
 g.save();g.globalCompositeOperation='source-over';g.textAlign='center';g.textBaseline='middle';
 for(const q of f.glyphs){g.save();g.globalAlpha=q.alpha;g.translate(q.x,q.y);g.scale(q.scale,q.scale);g.font=`${f.title?600:500} ${q.size}px FilmSerif, "KaiTi", serif`;g.shadowColor=f.shadow;g.shadowBlur=f.title?6:3;g.shadowOffsetY=f.title?3:1.5;
  if(q.key){const gr=g.createLinearGradient(0,-q.size*.55,0,q.size*.55);gr.addColorStop(0,f.ink);gr.addColorStop(.48,f.ink);gr.addColorStop(1,['tang','today','epi'].includes(cam.sceneId)?'#d2ad69':'#426659');g.fillStyle=gr;}else g.fillStyle=f.ink;g.fillText(q.ch,0,0);g.restore();}
 if(d.active&&d.big){g.globalAlpha=f.alpha*.5;g.strokeStyle=f.ink;g.lineWidth=1;g.beginPath();const center=f.glyphs.filter(q=>q.size>80).reduce((s,q)=>s+q.x,0)/Math.max(1,f.glyphs.filter(q=>q.size>80).length);g.moveTo(center-310,226);g.lineTo(center-210,226);g.moveTo(center+210,226);g.lineTo(center+310,226);g.stroke();}
 g.restore();}
