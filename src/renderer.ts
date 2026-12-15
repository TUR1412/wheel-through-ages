import {chapters,lyrics,PRE,DURATION} from './data';
import {SCENES as cs,ride,camera as galleryCamera,visible as galleryVisible,wanted as galleryWanted,ridePose,surfaceAt,worldPoint,sceneAt as chapter,ROAD_JOINS} from './world';
import {filmCamera,filmVisible,filmWanted} from './film-camera';
import {drawCreature} from './creatures';
import {surfaceShadowLocal} from './stage-surfaces';
import {drawLivingScene} from './living-scenes';
import {drawKineticLyrics} from './kinetic-lyrics';
import {drawChorusProduction} from './chorus-production';
import {drawSceneEnsemble} from './scene-ensemble';
import {drawLandscapeExtension} from './film-extension';
import {drawVisibleInteractions} from './visible-interactions';
import {drawFilmStory} from './film-stories';
import {drawCinematicFX} from './cinematic-fx';
import {drawBookendCinema} from './bookend-cinema';
import {renderCinematicFilm} from './cinema-renderer';
const cinematicMode=()=>typeof window!=='undefined'&&Boolean((window as any).FILM_MODE);
export const camera=(T:number)=>cinematicMode()?filmCamera(T):galleryCamera(T);
export const visible=(T:number)=>cinematicMode()?filmVisible(T):galleryVisible(T);
export const wanted=(T:number)=>cinematicMode()?filmWanted(T):galleryWanted(T);
export {ride};
export type Loaded={scenes:Record<string,any>,heroes:Record<string,any>,thumbs?:Record<string,any>};
const W=1920,H=1080,TAU=Math.PI*2,PW=1920,GAP=860,GROUND=850;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a:number,b:number,u:number)=>a+(b-a)*u;
const smooth=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const ease=(u:number)=>{u=clamp(u);return u*u*(3-2*u);};
const hash=(i:number)=>{const n=Math.sin(i*127.31+19.53)*43758.54;return n-Math.floor(n);};
function world(g:any,c:any){g.translate(960,540);g.rotate(c.tilt);g.scale(c.S,c.S);g.translate(-c.x,-c.y);}
function point(c:any,x:number,y:number){const dx=(x-c.x)*c.S,dy=(y-c.y)*c.S;return [960+dx*Math.cos(c.tilt)-dy*Math.sin(c.tilt),540+dx*Math.sin(c.tilt)+dy*Math.cos(c.tilt)];}
function shape(g:any,fn:()=>void,fill:string,stroke?:string,lw=1){g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}}
function radial(g:any,x:number,y:number,r:number,col:string,alpha:number){g.save();g.globalAlpha*=alpha;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}
function ellipse(g:any,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string,lw=1){shape(g,()=>g.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,lw);}
function feather(g:any,x:number,y:number,len:number,angle:number,col:string,alpha=1){
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=alpha;const w=len*.15,gr=g.createLinearGradient(-w,-len, w,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(.3,col);gr.addColorStop(.53,'#9baea4');gr.addColorStop(.7,col);gr.addColorStop(1,'#d2c6a3');
 shape(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-w*1.2,-len*.23,-w,-len*.66,0,-len);g.bezierCurveTo(w*.85,-len*.72,w*1.6,-len*.22,0,0);},gr as any);
 g.strokeStyle='#f8ecd4';g.lineWidth=Math.max(.7,len*.002);g.beginPath();g.moveTo(0,13);g.quadraticCurveTo(len*.025,-len*.45,0,-len);g.stroke();
 for(let i=4;i<53;i++){const u=i/56,yy=-len*u,span=w*Math.sin(u*Math.PI)*(.8+.2*Math.sin(u*4));g.strokeStyle=i%3===0?'#fff8e6':'#879f93';g.globalAlpha=alpha*(i%3===0?.36:.22);g.lineWidth=.6;g.beginPath();g.moveTo(2,yy);g.quadraticCurveTo(-span*.6,yy-len*.035,-span,yy-len*.085);g.moveTo(2,yy);g.quadraticCurveTo(span*.65,yy-len*.04,span,yy-len*.095);g.stroke();}
 g.restore();
}
function title(g:any,text:string,x:number,y:number,size:number,color:string,alpha=1,tracking=5,weight=600){g.save();g.globalAlpha*=alpha;g.font=`${weight} ${size}px FilmSerif, "KaiTi", serif`;g.textBaseline='middle';g.textAlign='center';const chars=[...text],ww=chars.map(ch=>g.measureText(ch).width),total=ww.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);let xx=x-total/2;g.fillStyle=color;for(let i=0;i<chars.length;i++){g.fillText(chars[i],xx+ww[i]/2,y);xx+=ww[i]+tracking;}g.restore();}
function frame(g:any,c:any){
 const {x,right}=c;g.save();g.shadowColor='rgba(21,28,27,.3)';g.shadowBlur=24;g.shadowOffsetY=17;g.fillStyle='#bba777';g.fillRect(x-19,-19,c.W+38,1118);g.shadowBlur=0;g.shadowOffsetY=0;
 const gr=g.createLinearGradient(x-16,0,x+12,20);gr.addColorStop(0,'#51493c');gr.addColorStop(.25,'#cbbb8a');gr.addColorStop(.4,'#e8ddbb');gr.addColorStop(.55,'#8c7850');gr.addColorStop(1,'#d0bd89');g.strokeStyle=gr;g.lineWidth=13;g.strokeRect(x-10,-10,c.W+20,1100);g.strokeStyle='rgba(25,45,42,.55)';g.lineWidth=3;g.strokeRect(x-2,-2,c.W+4,1084);
 for(const xx of [x-12,right+12])for(const yy of [-12,1092]){ellipse(g,xx,yy,5,5,'#f0e5c6','#826941',1);}
 g.restore();
}
function gallery(g:any,c:any,T:number){
 const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#cbd2cb');grad.addColorStop(.5,'#e9e7d9');grad.addColorStop(1,'#bec8bc');g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.save();world(g,c);const left=c.x-1400/c.S,right=c.x+1400/c.S;
 for(let i=0;i<cs.length-1;i++){const a=cs[i],b=cs[i+1];if(b.x<left||a.right>right)continue;
  const grad=g.createLinearGradient(a.right,0,b.x,0);grad.addColorStop(0,'rgba(80,75,57,.19)');grad.addColorStop(.5,'rgba(255,255,255,.05)');grad.addColorStop(1,'rgba(65,72,56,.17)');g.fillStyle=grad;g.fillRect(a.right,0,b.x-a.right,1080);
  g.strokeStyle='#a69b7e';g.lineWidth=1.5;g.beginPath();g.moveTo(a.right,GROUND+3);g.bezierCurveTo(a.right+(b.x-a.right)*.3,GROUND+30,b.x-(b.x-a.right)*.3,GROUND+30,b.x,GROUND+3);g.stroke();
  title(g,String(i+1).padStart(2,'0'),(a.right+b.x)/2,995,22,'#788377',.8,6,400);
 }
 g.restore();
}
function paintScene(g:any,img:any,c:any,cam:any,pass:number,T:number){
 if(!img)return;drawLandscapeExtension(g,c,cam,{scenes:{[c.id]:img}},T-PRE,pass);g.save();g.beginPath();g.rect(c.x,0,c.W,1080);g.clip();g.translate(c.artX,0);
 const draw=(im:any,dy=0)=>{if(im)g.drawImage(im,0,dy,1920,1080);};
 if(pass===0){draw(img.far);draw(img.mid,c.artY||0);}else draw(img.near,c.artY||0);g.restore();
}
function atmosphere(g:any,c:any,A:number,layer:number){
 const id=c.id,x=c.x;g.save();g.beginPath();g.rect(x,0,PW,H);g.clip();
 if(['song','rep'].includes(id)){
  g.strokeStyle=id==='song'?'#d9e7df':'#f9e5b7';g.lineWidth=.85;g.globalAlpha=layer?.35:.18;for(let i=0;i<(layer?55:35);i++){const xx=x+hash(i+44)*PW,yy=(hash(i+90)*1200+A*(180+hash(i)*110))%1200-70;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx-8,yy+28);g.stroke();}
 }else if(['tang','qing','epi'].includes(id)&&layer===0){
  for(let i=0;i<(id==='epi'?24:10);i++){const xx=x+hash(i+77)*PW,yy=210+(hash(i+9)*700-A*(id==='epi'?8:2)+900)%700;radial(g,xx,yy,28,'#efd5a6',.12);ellipse(g,xx,yy,2.5,5,'#f5ddb7');}
 }else if(['wei','phil','yuan'].includes(id)&&layer){
  for(let i=0;i<16;i++){const xx=x+((hash(i)*PW-A*25)%PW+PW)%PW,yy=220+hash(i+81)*630+Math.sin(A+i)*16;g.save();g.translate(xx,yy);g.rotate(A*.3+i);ellipse(g,0,0,7,2.3,id==='wei'?'#c5ccad':'#a59d72');g.restore();}
 }else if(id==='today'&&layer===0){for(let i=0;i<30;i++){const xx=x+hash(i+29)*PW,yy=hash(i+71)*630;g.globalAlpha=.35+.3*Math.sin(A*.6+i);ellipse(g,xx,yy,.8,1,'#f1f1dd');}}
 g.restore();
}
function heroDraw(g:any,hero:any,x:number,ground:number,T:number,scale=.83,alpha=1,angle=0){
 if(!hero)return;const pose=ridePose(T-PRE,hero);pose.x=x;pose.y=ground;pose.angle=angle;pose.scale=scale;g.save();g.globalAlpha*=alpha;drawCreature(g,hero,pose,T);g.restore();
}
function portal(g:any,c:any,T:number,front=false){
 const A=T-PRE,px=ride(A);for(const boundary of [c.x,c.right]){const d=Math.abs(px-boundary);if(d>390)continue;const u=1-d/390;g.save();g.globalAlpha=u*.8;
  const gr=g.createLinearGradient(boundary-16,0,boundary+16,0);gr.addColorStop(0,'#d4bb7900');gr.addColorStop(.45,'#f7efcb');gr.addColorStop(.55,'#fffbe0');gr.addColorStop(1,'#d4bb7900');g.fillStyle=gr;g.fillRect(boundary-16,300,32,590);
  for(let i=0;i<7;i++){const phase=(A*.4+hash(i+13))%1,xx=boundary+(front?1:-1)*phase*160,yy=400+hash(i+5)*420;feather(g,xx,yy,16+hash(i+1)*20,.6+phase,'#f2dcb7',u*(1-phase)*.65);}
  g.restore();
 }
}
function link(g:any,a:any,b:any,A:number,assets:Loaded){
 const begin=a.end-.7,end=b.start+1.3;if(A<begin||A>end)return;const u=smooth(begin,end,A),xx=mix(a.right-250,b.x+400,u),yy=430-150*Math.sin(u*Math.PI),kind=a.i%7;g.save();g.translate(xx,yy);g.rotate(Math.sin(u*6)*.14);g.globalAlpha=Math.sin(Math.PI*u)*.65;
 if(kind===0||kind===1){g.strokeStyle='#d1b37a';g.lineWidth=1.4;for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,52+k*10,52+k*10,0,0,TAU);g.stroke();}for(let k=0;k<12;k++){const a=k/12*TAU+u;g.beginPath();g.moveTo(Math.cos(a)*48,Math.sin(a)*48);g.lineTo(Math.cos(a)*75,Math.sin(a)*75);g.stroke();}}
 else if(kind===2){for(let i=0;i<7;i++){g.save();g.rotate((i-3)*.10*u);g.fillStyle='#b7a76c';g.fillRect((i-3)*14,-55,10,110);g.strokeStyle='#ede1b2';g.strokeRect((i-3)*14,-55,10,110);g.restore();}}
 else if(kind===3){for(let i=0;i<5;i++)feather(g,(i-2)*22,10,94+i*7,(i-2)*.22,'#e5dabb',.7);}
 else if(kind===4){g.strokeStyle='#759997';g.lineWidth=3;for(let k=0;k<3;k++){g.beginPath();g.moveTo(-150,-20+k*15);g.bezierCurveTo(-35,-65+k*15,35,65+k*15,150,10+k*15);g.stroke();}}
 else if(kind===5){for(let i=0;i<7;i++){g.save();g.rotate(i/7*TAU);ellipse(g,0,-32,15,34,'#c58178');g.restore();}ellipse(g,0,0,10,10,'#e8c48f');}
 else {radial(g,0,0,90,'#e8be6b',.35);ellipse(g,0,0,24,39,'#e9c183','#ad6e48',1);g.strokeStyle='#956c4a';for(let i=-2;i<=2;i++){g.beginPath();g.ellipse(0,0,Math.abs(i)*7+4,39,0,0,TAU);g.stroke();}}
 g.restore();
}
const lyricModes=['arc','left','vertical','right','arc','left','path','right','vertical','arc','right','left','chorus','arc','left','right','chorus','right','left','arc','vertical','right','left','sail','right','vertical','left','path','right','arc','left','arc','chorus','left','right','arc','chorus','right','left','path','vertical','chorus'];
function lyricState(A:number,cam:any){const i=lyrics.findIndex(l=>A>=l.s&&A<l.e);if(i<0)return null;const l=lyrics[i],u=(A-l.s)/(l.e-l.s),alpha=smooth(l.s,l.s+.12,A)*(1-smooth(l.e-.17,l.e,A)),mode=lyricModes[i];return {i,l,u,alpha,mode};}
function lyricInk(era:string,assets?:Loaded){const sky=assets?.scenes[era]?.palette?.sky;if(sky&&/^#[0-9a-f]{6}$/i.test(sky)){const n=parseInt(sky.slice(1),16),l=(((n>>16)&255)*.2126+((n>>8)&255)*.7152+(n&255)*.0722)/255;return l<.5?'#f5e8c5':'#243e3d';}return ['dawn','bronze','tang','qing','today','epi','modern'].includes(era)?'#f5e8c5':'#243e3d';}
function lyricGlyphs(st:any,cam:any){
 const {l,mode,u}=st,chars=[...l.text],slots:any[]=[];let font=48,x=1130,y=218,spacing=7;
 if(mode==='left'){x=530;y=225;font=48;}else if(mode==='right'){x=1340;y=240;font=49;}else if(mode==='vertical'){x=1640;y=195;font=45;}else if(mode==='sail'){x=1390;y=260;font=52;}else if(mode==='path'){x=1170;y=278;font=48;}
 if(l.era==='qin'){x=780;y=230;font=49;}
 if(l.era==='ming'){x=730;y=225;font=49;}
 if(l.era==='song'&&l.s>=108.9){x=410;y=215;font=43;}
 const drift=Math.sin(u*Math.PI)*18;
 if(mode==='chorus'){
  const parts=l.text.split(' '),lines=parts.length>1?parts:[l.text.slice(0,7),l.text.slice(7)];lines.forEach((s:string,j:number)=>{const fs=j===0?100:42,sp=j===0?12:9,start=1060-(s.length*fs+(s.length-1)*sp)/2;s.split('').forEach((ch:string,k:number)=>slots.push({ch,x:start+k*(fs+sp)+fs/2,y:(j?278:168)+drift*.3,size:fs,rot:0,idx:slots.length}));});
 }else if(mode==='vertical'){
  const clean=chars.filter(c=>c!==' '),per=clean.length>6?Math.ceil(clean.length/2):clean.length;clean.forEach((ch,k)=>slots.push({ch,x:x-(k>=per?font*1.5:0),y:y+(k%per)*(font+10)+drift,size:font,rot:0,idx:k}));
 }else{
  const clean=chars.filter(c=>c!==' '),limit=mode==='left'||mode==='right'?7:14,rows=clean.length>limit?2:1;clean.forEach((ch,k)=>{const row=rows===2?Math.floor(k/Math.ceil(clean.length/2)):0,n=rows===2?Math.ceil(clean.length/2):clean.length,kk=rows===2?k%n:k;const xx=x+(kk-(n-1)/2)*(font+spacing),curve=(mode==='arc'?Math.pow((kk-(n-1)/2)/n,2)*170:mode==='path'?Math.sin(kk/n*Math.PI)*-48:0);slots.push({ch,x:xx+Math.sin(u*2)*10,y:y+row*76+curve+drift,size:font,rot:mode==='sail'?-.055:mode==='arc'?(kk-(n-1)/2)*.014:0,idx:k});});
 }
 return slots;
}
function drawLyrics(g:any,A:number,cam:any,pass:number,assets:Loaded){
 const st=lyricState(A,cam);if(!st)return;const {l,u,alpha}=st,slots=lyricGlyphs(st,cam),ink=lyricInk(l.era,assets),all=[...l.text.replace(/ /g,'')],word=Object.keys(l.hero||{}).find(w=>w.length<=2)||Object.keys(l.hero||{})[0]||'',wi=all.join('').indexOf(word);
 const traveling=st.mode!=='chorus'&&word.length<=2,flight=traveling?smooth(.27,.4,u)*(1-smooth(.73,.9,u)):0;
 for(const q of slots){const key=q.idx>=wi&&q.idx<wi+word.length,front=key&&flight>.05;
  if(pass===0&&front){g.save();g.globalAlpha=alpha*.62;g.translate(q.x,q.y);g.rotate(q.rot);g.font=`500 ${q.size}px FilmSerif, "KaiTi", serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;g.fillText(q.ch,0,0);g.restore();}
  if((pass===1)!==front)continue;let xx=q.x,yy=q.y,rot=q.rot,sz=q.size;
  if(front){const anchors:Record<string,[number,number]>={dawn:[200,-330],bronze:[240,-355],phil:[240,-380],qin:[235,-350],han:[250,-400],wei:[245,-395],tang:[240,-355],song:[220,-400],yuan:[235,-340],ming:[220,-360],qing:[220,-390],rep:[200,-330],modern:[220,-360],today:[185,-400],epi:[235,-395]};const an=anchors[l.era]||[230,-380],beak=point(cam,cam.px+an[0],GROUND+an[1]),index=q.idx-wi;xx=mix(xx,beak[0]+index*56+60,flight);yy=mix(yy,beak[1]-90-index*18,flight)-Math.sin(u*TAU)*38*flight;rot+=Math.sin(u*TAU)*.13*flight;sz*=1+.12*flight;}
  const reveal=smooth(q.idx*.025,q.idx*.025+.17,(A-l.s));g.save();g.globalAlpha=alpha*reveal;g.translate(xx,yy);g.rotate(rot);g.font=`${st.mode==='chorus'&&q.size>60?600:500} ${sz}px FilmSerif, "KaiTi", serif`;g.textAlign='center';g.textBaseline='middle';
  g.shadowColor=ink==='#243e3d'?'rgba(244,240,219,.5)':'rgba(12,40,44,.35)';g.shadowBlur=3;g.shadowOffsetY=2;g.fillStyle=ink;g.fillText(q.ch,0,0);g.restore();
 }
 if(pass===0&&st.mode==='chorus'){
  g.save();g.globalAlpha=alpha*.48;g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.moveTo(690,280);g.lineTo(815,280);g.moveTo(1305,280);g.lineTo(1430,280);g.stroke();g.restore();
 }
}
function eraLabel(g:any,A:number,assets:Loaded){const c=chapter(A);if(!c||c.id==='pro'||c.id==='epi')return;const u=A-c.start,alpha=smooth(.35,1,u)*(1-smooth(3.2,4.1,u));if(alpha<=0)return;g.save();g.globalAlpha=alpha;const col=lyricInk(c.id,assets);title(g,c.title,225,130,40,col,1,7,600);title(g,c.era,225,183,18,col,.72,5,400);g.restore();}
function timeWheel(g:any,x:number,y:number,r:number,T:number,assets:Loaded,alpha=1){
 g.save();g.translate(x,y);g.globalAlpha*=alpha;
 const metal=g.createLinearGradient(-r,-r,r,r);metal.addColorStop(0,'#eef0d1');metal.addColorStop(.27,'#b8bfa1');metal.addColorStop(.48,'#526f68');metal.addColorStop(.65,'#d1c590');metal.addColorStop(1,'#48645d');
 ellipse(g,0,0,r,r,metal as any);ellipse(g,0,0,r-11,r-11,'#173c41','#d7c99c',1.5);
 const ids=['dawn','bronze','phil','qin','han','wei','tang','song','yuan','ming','qing','today'];
 g.save();g.rotate(T*.013);for(let k=0;k<12;k++){
  const a=k/12*TAU,b=(k+1)/12*TAU;g.save();g.beginPath();g.moveTo(0,0);g.arc(0,0,r-24,a+.018,b-.018);g.closePath();g.clip();const im=assets.thumbs?.[ids[k]];if(im){g.globalAlpha*=.54;g.drawImage(im,-r,-r,r*2,r*2);}else {g.fillStyle=k%2?'#88a18a':'#b4b897';g.fillRect(-r,-r,r*2,r*2);}g.restore();
  g.strokeStyle='#cdb981';g.lineWidth=2;g.beginPath();g.moveTo(Math.cos(a)*r*.28,Math.sin(a)*r*.28);g.lineTo(Math.cos(a)*(r-21),Math.sin(a)*(r-21));g.stroke();
 }
 for(let k=0;k<48;k++){const a=k/48*TAU;g.save();g.translate(Math.cos(a)*(r-6),Math.sin(a)*(r-6));g.rotate(a);ellipse(g,0,0,2.4,k%4===0?4.6:2.3,'#efe5b7','#6e7b62',.5);g.restore();}
 for(let k=0;k<12;k++){const a=k/12*TAU+TAU/24;g.save();g.translate(Math.cos(a)*(r-36),Math.sin(a)*(r-36));g.rotate(a+Math.PI/2);g.strokeStyle='#d7c58e';g.lineWidth=.8;g.beginPath();g.moveTo(-12,0);g.bezierCurveTo(-9,-13,4,-10,0,0);g.bezierCurveTo(-4,10,9,13,12,0);g.stroke();g.restore();}g.restore();
 const hub=g.createRadialGradient(-15,-18,2,0,0,r*.32);hub.addColorStop(0,'#faf0cf');hub.addColorStop(.6,'#c4c7a5');hub.addColorStop(1,'#738d7e');ellipse(g,0,0,r*.3,r*.3,hub as any,'#d4c38e',2);
 for(let k=0;k<8;k++){g.save();g.rotate(k/8*TAU);g.strokeStyle='#a29465';g.lineWidth=1;g.beginPath();g.moveTo(0,-r*.10);g.bezierCurveTo(26,-r*.21,17,-r*.31,0,-r*.27);g.bezierCurveTo(-17,-r*.31,-26,-r*.21,0,-r*.10);g.stroke();g.restore();}ellipse(g,0,0,13,13,'#e7d7a9','#8d8c65',1);g.restore();
}
function opening(g:any,T:number,assets:Loaded){
 const A=T-PRE;if(A>=12.5)return;const alpha=1-smooth(9.8,12.5,A);if(alpha<=0)return;g.save();g.globalAlpha*=alpha;
 const grad=g.createLinearGradient(0,0,1920,1080);grad.addColorStop(0,'#102d35');grad.addColorStop(.6,'#284e53');grad.addColorStop(1,'#728c82');g.fillStyle=grad;g.fillRect(0,0,W,H);
 radial(g,1370,400,690,'#d9c89d',.13);g.save();g.globalAlpha=.35;for(let i=0;i<44;i++){const x=hash(i+18)*W,y=hash(i+87)*H+Math.sin(T*.3+i)*8;ellipse(g,x,y,.7,1,'#dfd6b2');}g.restore();
 const f=smooth(-2,3,A),ring=smooth(1.5,5,A),moonX=mix(1160,1340,ring),moonY=410;g.save();g.globalAlpha*=ring;
 const moon=g.createRadialGradient(moonX-65,moonY-85,10,moonX,moonY,235);moon.addColorStop(0,'#f6efd6');moon.addColorStop(.6,'#d9d8b7');moon.addColorStop(1,'#9fae9e');ellipse(g,moonX,moonY,218,218,moon as any);for(let k=0;k<3;k++){g.globalAlpha=alpha*.32;g.strokeStyle='#cbb68e';g.lineWidth=.8;g.beginPath();g.ellipse(moonX,moonY,238+k*12,238+k*12,0,Math.PI*.15,Math.PI*1.82);g.stroke();}g.restore();
 timeWheel(g,moonX,moonY,242,T,assets,ring*.94);
 const land=assets.scenes.pro;if(land?.mid){g.save();g.globalAlpha=alpha*.32;g.drawImage(land.mid,0,190,1920,1080);g.restore();}
 const len=mix(700,310,smooth(2.8,7,A)),fx=mix(900,1360,smooth(2.8,7,A)),fy=mix(940,520,smooth(2.8,7,A));feather(g,fx,fy,len,-.46+Math.sin(T*.5)*.03,'#e9e5cd',f*(1-smooth(8,11,A)));
 if(A>4){const ta=smooth(4,6,A)*(1-smooth(10,12,A));title(g,'一轮过千秋',630,430,116,'#f0e5c8',ta,14,500);title(g,'风 从 远 古 来',634,545,24,'#c4cab6',ta*.9,8,400);g.save();g.globalAlpha=ta*.6;g.strokeStyle='#b5ac8d';g.lineWidth=1;g.beginPath();g.moveTo(385,615);g.lineTo(880,615);g.stroke();g.restore();}
 // The white rider emerges from the moon's reflection, then the same pose enters the first painting.
 const enter=smooth(6.7,10.5,A);if(enter>0){const cam=camera(T),pose=ridePose(A,assets.heroes.default),end=point(cam,pose.x,pose.y),join=smooth(8,11,A),xx=mix(1320,end[0],join),yy=mix(690,end[1],join)+Math.sin(join*Math.PI)*150,sc=mix(.20,.83*cam.S,join);heroDraw(g,assets.heroes.default,xx,yy,T,sc,enter,(pose.angle+cam.tilt)*join);}
 for(let k=0;k<5;k++){const y=820+k*32;g.save();g.strokeStyle='#a3b7a2';g.globalAlpha=alpha*.07;g.lineWidth=1;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(500,y-60,1100,y+80,1920,y-20);g.stroke();g.restore();}
 g.restore();
}
function finale(g:any,T:number,assets:Loaded){
 const A=T-PRE;if(A<199)return;const a=smooth(199,201,A);g.save();g.globalAlpha=a;
 // Continue the same live last scene: no duplicate plate or reset rider pose.
 const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'rgba(6,25,32,.1)');shade.addColorStop(.6,'rgba(6,25,32,.12)');shade.addColorStop(1,'rgba(6,25,32,.56)');g.fillStyle=shade;g.fillRect(0,0,W,H);
 // River lanterns are unique actors owned by living-scenes; only their light remains here.
 const moon=smooth(210,218,A),mx=1377*1.06-W*.03,my=224*1.06-H*.03,mr=mix(92*1.06,176,moon);radial(g,mx,my,360,'#c9d5c6',moon*.1);g.save();g.globalAlpha=moon;const mg=g.createRadialGradient(mx-50,my-60,10,mx,my,mr);mg.addColorStop(0,'#f3edd4');mg.addColorStop(.7,'#d1d7bb');mg.addColorStop(1,'#9eb2a5');ellipse(g,mx,my,mr,mr,mg as any);
 g.save();g.beginPath();g.arc(mx,my,mr-.5,0,TAU);g.clip();g.globalAlpha*=.12;
 for(let i=0;i<38;i++){const a=hash(i+300)*TAU,rr=Math.sqrt(hash(i+140))*mr*.92,cx=mx+Math.cos(a)*rr,cy=my+Math.sin(a)*rr,r=mr*(.018+hash(i+88)*.07);const crater=g.createRadialGradient(cx-r*.3,cy-r*.25,0,cx,cy,r);crater.addColorStop(0,'#687e71');crater.addColorStop(.55,'#8e9e83');crater.addColorStop(1,'#bbc7a300');ellipse(g,cx,cy,r,r*.85,crater as any);}
 g.restore();
 const recalls=['dawn','bronze','han','tang','song','ming','today'];if(A<230&&A>215){const k=clamp((A-215)/2,0,6.999),i=Math.floor(k),u=k-i,s=assets.scenes[recalls[i]];if(s){g.save();g.beginPath();g.arc(mx,my,mr-3,0,TAU);g.clip();g.globalAlpha=.52*Math.sin(u*Math.PI);g.drawImage(s.far,mx-mr*1.75,my-mr,mr*3.5,mr*2);if(s.mid)g.drawImage(s.mid,mx-mr*1.75,my-mr,mr*3.5,mr*2);g.restore();}}
 g.restore();
 if(A>219){const u=smooth(219,233,A),x=mix(850,1520,u),y=620-Math.sin(u*Math.PI)*360;feather(g,x,y,mix(210,70,u),-.6+u*1.1,'#f4ead0',Math.sin(u*Math.PI)*.85);}
 const ta=smooth(228,231,A)*(1-smooth(237.8,240,A));title(g,'一轮过千秋',690,410,112,'#eee5cd',ta,13,500);title(g,'五千年的风，仍吹在路上',690,545,32,'#c6d0be',ta,4,400);title(g,'下一程，由我们来唱',690,630,27,'#d3bc91',ta,5,400);
 g.restore();
}
function drawRoadJoins(g:any,A:number,cam:any,assets:Loaded){for(const j of ROAD_JOINS){if(j.right<cam.x-1300||j.left>cam.x+1300)continue;const p=assets.scenes[j.a]?.palette,q=assets.scenes[j.b]?.palette;if(!p||!q)continue;g.save();const gr=g.createLinearGradient(j.left,0,j.right,0);gr.addColorStop(0,p.light+'00');gr.addColorStop(.2,p.light+'77');gr.addColorStop(.8,q.light+'77');gr.addColorStop(1,q.light+'00');g.fillStyle=gr;g.beginPath();for(let x=j.left;x<=j.right;x+=4){const y=surfaceAt(x,A).y-4;x===j.left?g.moveTo(x,y):g.lineTo(x,y);}for(let x=j.right;x>=j.left;x-=4)g.lineTo(x,surfaceAt(x,A).y+7);g.closePath();g.fill();g.restore();}}
function contactShadows(g:any,pose:any){
 for(const q of pose.contacts){const ch=cs.find(c=>q.x>=c.x&&q.x<=c.right);const s=ch?surfaceShadowLocal(ch.id,q.x-ch.artX,0):{x:q.x,y:850,opacity:.16,radius:20,slope:0};g.save();g.translate(q.x,pose.surface==='air'?s.y+(ch?.artY||0):q.y);g.rotate(Math.atan(s.slope));g.globalAlpha=s.opacity;ellipse(g,0,3,s.radius*1.4,4.8,'#193630');g.restore();}
}
export function render(g:any,T:number,assets:Loaded){
 if(typeof window!=='undefined'&&(window as any).FILM_MODE)return renderCinematicFilm(g,T,assets);
 T=clamp(T,0,DURATION);const cam=camera(T),A=T-PRE,vis=cs.filter(c=>c.right>cam.x-1300/cam.S&&c.x<cam.x+1300/cam.S);
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);gallery(g,cam,T);
 g.save();world(g,cam);for(const c of vis){frame(g,c);paintScene(g,assets.scenes[c.id],c,cam,0,T);}drawRoadJoins(g,A,cam,assets);g.restore();
 drawLivingScene(g,cam,A,assets,0);
 drawSceneEnsemble(g,A,cam,assets,0);
 drawVisibleInteractions(g,A,cam,assets,0);
 drawFilmStory(g,A,cam,assets,0);
 drawChorusProduction(g,A,cam,assets,0);
 drawCinematicFX(g,A,cam,assets,0);
 drawKineticLyrics(g,A,cam,assets,0);
 g.save();world(g,cam);
 const mainId=cam.sceneId==='pro'?'default':cam.sceneId,mainHero=assets.heroes[mainId]||assets.heroes.default;const mainPose=ridePose(A,mainHero);contactShadows(g,mainPose);
 const left=cam.x-1400/cam.S;g.save();g.beginPath();g.rect(left,-500,2800/cam.S,2300);for(const c of vis)g.rect(c.x,0,c.W,H);g.clip('evenodd');if(assets.heroes.default)drawCreature(g,assets.heroes.default,ridePose(A,assets.heroes.default),T);g.restore();
 for(const c of vis){g.save();g.beginPath();g.rect(c.x,0,c.W,H);g.clip();const hero=assets.heroes[c.id==='pro'?'default':c.id];if(hero)drawCreature(g,hero,ridePose(A,hero),T);g.restore();portal(g,c,T);paintScene(g,assets.scenes[c.id],c,cam,1,T);if(assets.scenes[c.id]?.occlusion){g.save();g.beginPath();g.rect(c.x,0,c.W,H);g.clip();g.drawImage(assets.scenes[c.id].occlusion,c.artX,c.artY||0,1920,H);g.restore();}}g.restore();
 drawLivingScene(g,cam,A,assets,1);
 drawSceneEnsemble(g,A,cam,assets,1);
 drawVisibleInteractions(g,A,cam,assets,1);
 drawFilmStory(g,A,cam,assets,1);
 drawChorusProduction(g,A,cam,assets,1);
 drawCinematicFX(g,A,cam,assets,1);
 drawKineticLyrics(g,A,cam,assets,1);eraLabel(g,A,assets);drawBookendCinema(g,T,cam,assets);
 const vign=g.createRadialGradient(960,520,620,960,540,1200);vign.addColorStop(0,'rgba(8,25,27,0)');vign.addColorStop(1,'rgba(8,25,27,.17)');g.fillStyle=vign;g.fillRect(0,0,W,H);
 const fade=Math.max(1-smooth(0,.65,T),smooth(DURATION-1.5,DURATION,T));if(fade>0){g.fillStyle=`rgba(10,28,33,${fade})`;g.fillRect(0,0,W,H);}return {T,A,cam,visible:vis.map(c=>c.id),pose:mainPose};
}
export {cs as SCENES,lyrics,PRE,DURATION};
