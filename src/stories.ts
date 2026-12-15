/**
 * 一轮过千秋 · 器物叙事层
 * Stateless, song seconds A (NOT film T), screen coordinates 1920 × 1080.
 * stage 0: after scenery, before the rider. stage 1: after rider / near scenery.
 * No imports from renderer, image allocations, text, random numbers or clocks.
 */
export type StoryCamera = { A?: number; px: number; x: number; y: number; S: number; tilt: number };
export type StoryAssets = { scenes?: Record<string, any>; heroes?: Record<string, any> };
export type StoryStage = 0 | 1;
type Pt = [number, number];
type Event = { id: string; title: string; era: string; start: number; peak: number; end: number; source: string; action: string };
export const STORY_EVENTS: readonly Event[] = [
  {id:'moon-wheel',title:'月光成轮',era:'dawn',start:23.82,peak:26.20,end:27.40,source:'远层月面 (385,238) → 陶轮前轴',action:'月面光片沿三条窄绢带收束，铸出有厚度的轮缘与辐条，再回归陶轮。'},
  {id:'pot-bird',title:'陶鸟醒飞',era:'dawn',start:27.92,peak:30.10,end:32.20,source:'中层右岸陶罐口 (1655,768.1)' ,action:'罐口鱼鸟纹抬头、展开分节翅膀，陶色过渡为玉白；小鸟飞离，留下罐口投影。'},
  {id:'bronze-rubbing',title:'星辰拓铜',era:'bronze',start:32.98,peak:34.96,end:36.10,source:'远层星盘 (351,316) → 中层青铜日轮 (1515,520)',action:'七星顺次嵌入铜面，连接刻痕；拓纸贴合后翻起，星图转为墨拓。'},
  {id:'bamboo-road',title:'竹简成路',era:'phil',start:41.68,peak:43.85,end:45.50,source:'书院案头 (1113,805) → 主角轮前道路',action:'二十二枚竹简逐片打开，双绳保持连续；弯曲书卷压成可通过的透视道路。'},
  {id:'ink-petals',title:'墨溪化瓣',era:'wei',start:67.10,peak:70.56,end:71.95,source:'魏晋溪口 (1242,857) → 唐近景牡丹 (189,1046)',action:'一截墨溪抬离水面穿过两幅画之间，连续分成七瓣，落回长安牡丹。'},
  {id:'peony-wheel',title:'唐花入轮',era:'tang',start:82.66,peak:84.58,end:86.40,source:'唐右侧牡丹 (1756,1061) → 三彩车前轮',action:'八枚有釉光的花瓣依次入轮，开合成一次完整牡丹轮；最后回落轮纹。'},
  {id:'river-handoff',title:'宋灯交接',era:'song',start:96.30,peak:97.98,end:99.70,source:'宋篷舟旁水面 (1048,915) → 翼尖 → 前方水面',action:'同一盏折纸莲灯离水、交到伸出的翼尖，短暂停留，再被放回河流；倒影随交接收放。'},
  {id:'porcelain-sail',title:'青花成帆',era:'ming',start:117.26,peak:119.40,end:121.80,source:'青花车前轮 → 宝船前桅帆 (1280,336)',action:'瓷轮卷草纹离釉，伸展为帆骨；薄瓷片转成有弧度的布帆，下缘卷草延展成海浪。'},
  {id:'star-wing',title:'星轨托翼',era:'today',start:155.48,peak:157.78,end:159.92,source:'当代磁轮前轴 → 滨海轨道上空 → 主角背翼',action:'车轮接地点描出六节点星轨，节点依次长成十二枚晶白飞羽，合为一侧展翼，再收回主角背部。'},
];
const TAU = Math.PI * 2;
const clamp = (x:number,a=0,b=1) => Math.max(a,Math.min(b,x));
const mix = (a:number,b:number,u:number) => a+(b-a)*u;
const sm = (a:number,b:number,x:number) => { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const lerp = (a:Pt,b:Pt,t:number):Pt => [mix(a[0],b[0],t),mix(a[1],b[1],t)];
const add = (p:Pt,x:number,y:number):Pt => [p[0]+x,p[1]+y];
const polar = (p:Pt,r:number,a:number):Pt => [p[0]+r*Math.cos(a),p[1]+r*Math.sin(a)];
const eras = ['pro','dawn','bronze','phil','qin','han','wei','tang','song','yuan','ming','qing','rep','modern','today','epi'];
function color(a:string,b:string,t:number){
  const n=(s:string,k:number)=>parseInt(s.slice(k,k+2),16);
  return '#'+[1,3,5].map(k=>Math.round(mix(n(a,k),n(b,k),clamp(t))).toString(16).padStart(2,'0')).join('');
}
/** Exactly renderer.point; exported so checks can verify camera parity. */
export function storyPoint(c:StoryCamera,x:number,y:number):Pt {
  const dx=(x-c.x)*c.S,dy=(y-c.y)*c.S,co=Math.cos(c.tilt),si=Math.sin(c.tilt);
  return [960+dx*co-dy*si,540+dx*si+dy*co];
}
/** Includes paintScene's local scale and parallax, not just chapter placement. */
function scenePoint(c:StoryCamera,id:string,x:number,y:number,layer:'far'|'mid'|'near'='mid'):Pt {
  const left=eras.indexOf(id)*2780,dx=c.x-left-960;
  const [scale,f]=layer==='far'?[1.06,.025]:layer==='near'?[1.045,-.045]:[1.025,.01];
  return storyPoint(c,left+x*scale-960*(scale-1)+dx*f,y*scale-540*(scale-1));
}
function path(g:any,fn:()=>void,fill:any,stroke?:any,width=1){g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
function ellipse(g:any,p:Pt,rx:number,ry:number,fill:any,stroke?:any,width=1){path(g,()=>g.ellipse(p[0],p[1],Math.max(.01,rx),Math.max(.01,ry),0,0,TAU),fill,stroke,width);}
function line(g:any,a:Pt,b:Pt,col:any,w=1){path(g,()=>{g.moveTo(...a);g.lineTo(...b);},null,col,w);}
function linear(g:any,a:Pt,b:Pt,stops:[number,string][]){const d=g.createLinearGradient(...a,...b);for(const [t,c] of stops)d.addColorStop(t,c);return d;}
function glow(g:any,p:Pt,r:number,c:string,alpha:number){g.save();g.globalAlpha*=alpha;const d=g.createRadialGradient(...p,0,...p,r);d.addColorStop(0,c);d.addColorStop(1,c+'00');ellipse(g,p,r,r,d);g.restore();}
function cubic(a:Pt,b:Pt,c:Pt,d:Pt,t:number):Pt {const z=1-t;return [z*z*z*a[0]+3*z*z*t*b[0]+3*z*t*t*c[0]+t*t*t*d[0],z*z*z*a[1]+3*z*z*t*b[1]+3*z*t*t*c[1]+t*t*t*d[1]];}
function poly(g:any,pts:Pt[],col:any,width=1,close=false,fill?:any){if(!pts.length)return;path(g,()=>{g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);if(close)g.closePath();},fill,col,width);}
function sampled(g:any,fn:(u:number)=>Pt,from:number,to:number,col:any,width=1,n=48){if(to<=from)return;const p:Pt[]=[];for(let i=0;i<=n;i++)p.push(fn(mix(from,to,i/n)));poly(g,p,col,width);}
function ribbon(g:any,fn:(u:number)=>Pt,from:number,to:number,width:number,fill:any){
  const a:Pt[]=[],b:Pt[]=[];
  for(let i=0;i<=42;i++){const t=mix(from,to,i/42),p=fn(t),q=fn(t+.001),ang=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2,w=width*Math.pow(Math.sin(Math.PI*i/42),.6);a.push(polar(p,w,ang));b.push(polar(p,-w,ang));}
  poly(g,[...a,...b.reverse()],null,0,true,fill);
}
function feather(g:any,root:Pt,tip:Pt,w:number,tone='#e4e9d7',alpha=1){
  const len=Math.hypot(tip[0]-root[0],tip[1]-root[1]);if(len<.5)return;
  g.save();g.globalAlpha*=alpha;g.translate(...root);g.rotate(Math.atan2(tip[1]-root[1],tip[0]-root[0])+Math.PI/2);
  const gr=linear(g,[-w,-len*.5],[w,0],[[0,'#6f999d'],[.24,tone],[.48,'#fff6de'],[.58,'#abc3be'],[1,tone]]);
  path(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-w,-len*.26,-w*.9,-len*.66,0,-len);g.bezierCurveTo(w*.58,-len*.79,w*1.2,-len*.23,0,0);},gr,'#d8dfce',.65);
  path(g,()=>{g.moveTo(0,4);g.quadraticCurveTo(w*.12,-len*.47,0,-len+2);},null,'#f6eedb',1);
  g.globalAlpha*=.45;
  for(let i=2;i<15;i++){const t=i/16,y=-len*t,span=w*Math.sin(t*Math.PI)*.74;path(g,()=>{g.moveTo(0,y+4);g.quadraticCurveTo(-span*.5,y-4,-span,y-len*.035);g.moveTo(0,y+4);g.quadraticCurveTo(span*.6,y-5,span,y-len*.043);},null,i%3?'#799d9e':'#fff6dc',.65);}
  g.restore();
}
function petal(g:any,p:Pt,len:number,w:number,angle:number,tone:string,open=1){
  g.save();g.translate(...p);g.rotate(angle);g.scale(Math.max(.02,open),1);
  const gr=linear(g,[-w,-len],[w,0],[[0,'#f1d6bd'],[.21,tone],[.66,color(tone,'#684149',.3)],[1,'#8b5550']]);
  path(g,()=>{g.moveTo(0,0);g.bezierCurveTo(-w,-len*.2,-w*1.2,-len*.93,-w*.18,-len);g.bezierCurveTo(w*.2,-len*1.09,w*1.14,-len*.73,w*.65,-len*.43);g.quadraticCurveTo(w*.36,-len*.05,0,0);},gr,'#d8af8b',.7);
  path(g,()=>{g.moveTo(0,-2);g.quadraticCurveTo(-w*.04,-len*.48,-w*.16,-len*.93);},null,'#f4ccb0',.7);g.restore();
}
function frontWheel(c:StoryCamera,assets:StoryAssets,id:string,A:number){
  const h=assets.heroes?.[id],wh=h?.wheels?.reduce((best:any,w:any)=>!best||w.x>best.x?w:best,null)||{x:735,y:605,r:85};
  const T=A+3,mode=h?.motion||'roll',bob=mode==='glide'?Math.sin(T*1.3)*7:mode==='sail'?Math.sin(T*1.6)*4:Math.sin(T*7)*1.3;
  const rot=mode==='glide'?Math.sin(T*.8)*.012:Math.sin(T*1.8)*.003;
  const dx=(wh.x-500)*.83,dy=(wh.y-690)*.83;
  const p=storyPoint(c,c.px+dx*Math.cos(rot)-dy*Math.sin(rot),850-bob-(h?.lift||0)+dx*Math.sin(rot)+dy*Math.cos(rot));
  return {p,r:wh.r*.83*c.S};
}
function faceProtection(g:any,c:StoryCamera){
  // Foreground objects never overprint the rider's eye / beak. Back pass is occluded naturally.
  const p=storyPoint(c,c.px+155,850-355);
  g.beginPath();g.rect(-300,-300,2520,1680);g.ellipse(p[0],p[1],245*c.S,158*c.S,c.tilt,0,TAU);g.clip('evenodd');
}
function moonWheel(g:any,A:number,c:StoryCamera,assets:StoryAssets,u:number,stage:StoryStage){
  const source=scenePoint(c,'dawn',385,238,'far'),w=frontWheel(c,assets,'dawn',A),gather=sm(.06,.62,u),seal=sm(.50,.88,u);
  if(stage===0){
    for(let k=0;k<3;k++){
      const target=polar(w.p,w.r,-2.4+k*.64),start=polar(source,119*c.S,.7+k*.28);
      const fn=(t:number)=>cubic(start,add(start,130,170),add(target,-220,-190),target,t);
      const q=clamp(gather*1.2-k*.065),from=Math.max(0,q-.46);
      const gr=linear(g,start,target,[[0,'#ebe4c100'],[.48,'#e9dfba'],[1,'#fff2cc']]);
      g.save();g.globalAlpha*=.19*(1-seal);ribbon(g,fn,from,q,11-k*2,gr);g.restore();
      sampled(g,fn,from,q,'#ede4c4',.8);
    }
  }
  const from=stage===0?Math.PI:0,to=stage===0?TAU:Math.PI;
  const n=Math.floor(48*sm(.24,.68,u));
  const gr=linear(g,add(w.p,-w.r,-w.r),add(w.p,w.r,w.r),[[0,'#8c9b83'],[.24,'#f8efd2'],[.55,'#d8ca99'],[1,'#947d54']]);
  g.save();g.globalAlpha*=sm(.16,.38,u)*(1-sm(.79,1,u));g.lineCap='butt';
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/48,b=from+(to-from)*(i+1)/48;
    path(g,()=>g.arc(...w.p,w.r+3,a,b),null,gr,10);
    path(g,()=>g.arc(...w.p,w.r+8,a,b),null,'#f5e8bc',.8);
  }
  if(stage===0){for(let k=0;k<8;k++){const a=k/8*TAU+sm(.3,.8,u)*.35;line(g,polar(w.p,w.r*.2,a),polar(w.p,w.r-8,a),gr,2.7*seal);}ellipse(g,w.p,8,8,'#e9d6a7','#8b8265',1);}
  g.restore();
}
function smallBird(g:any,p:Pt,size:number,spread:number,white:number,angle:number){
  g.save();g.translate(...p);g.rotate(angle);g.scale(size,size);
  const ivory=color('#ba784d','#edf1dc',white),shade=color('#6e4a35','#7b9d9c',white),wing=sm(.05,.8,spread);
  // Far wing articulated at the shoulder, with separate primaries.
  for(let i=5;i>=0;i--){const rt:Pt=[-8-i*1.9,-8],tip:Pt=[-40-i*12*wing,-18-wing*(23+i*9)];feather(g,rt,tip,5+i*.6,ivory,.77);}
  const body=linear(g,[-8,-21],[13,23],[[0,'#f9edd1'],[.4,ivory],[1,shade]]);
  path(g,()=>{g.moveTo(-41,6);g.quadraticCurveTo(-10,-24,15,-12);g.quadraticCurveTo(28,-7,28,-25);g.bezierCurveTo(25,-49,49,-49,54,-33);g.quadraticCurveTo(56,-20,43,-17);g.quadraticCurveTo(39,6,17,15);g.quadraticCurveTo(-12,25,-41,6);},body,shade,.8);
  path(g,()=>{g.moveTo(47,-33);g.lineTo(91,-23);g.quadraticCurveTo(65,-15,49,-22);g.closePath();},linear(g,[48,-33],[56,-17],[[0,'#e4ca8c'],[1,'#ad8d58']]),'#a59067',.7);
  ellipse(g,[46,-34],2.1,2.3,'#193c3d');ellipse(g,[46.4,-35],.7,.7,'#fff4d3');
  for(let i=0;i<8;i++){
    const rt:Pt=[-11+i*.7,3+i*.4],tip:Pt=[mix(-30,20+i*12,wing),mix(12,-37-i*7,wing)];
    feather(g,rt,tip,5+i*.45,ivory);
  }
  for(let i=0;i<3;i++)feather(g,[-30,9],[-58-i*7,13+i*4],4,ivory);
  g.restore();
}
function potteryBird(g:any,A:number,c:StoryCamera,u:number,stage:StoryStage){
  const pot=scenePoint(c,'dawn',1655,768.07),ground=storyPoint(c,c.px,850),flight=sm(.10,.78,u);
  const end:Pt=[clamp(ground[0]+505,1280,1650),clamp(ground[1]-565,260,340)];
  // Lift clear of the full-size pottery rider before crossing to the right.
  const p=cubic(add(pot,0,38),add(pot,75,-570),add(end,-160,-80),end,flight);
  if(stage===0){
    if(u<.48){g.save();g.globalAlpha*=1-sm(.3,.48,u);ellipse(g,pot,21*c.S,5.8*c.S,'#423b32','#e9c18b',1);g.restore();}
    g.save();if(u<.35){g.beginPath();g.rect(0,-100,1920,pot[1]+100);g.clip();}
    const flap=.76+.19*Math.sin(u*TAU*1.7),spread=sm(.02,.46,u)*flap;
    smallBird(g,p,mix(.26,1.13,sm(0,.57,u))*c.S,spread,sm(.12,.7,u),-.13+.13*Math.sin(u*Math.PI));
    g.restore();
  }else{
    g.save();g.globalAlpha*=1-sm(.26,.51,u);path(g,()=>g.ellipse(...pot,22*c.S,5.8*c.S,0,0,Math.PI),null,'#d4a16c',3);g.restore();
    if(u>.63){const t=sm(.63,1,u),root=lerp(add(p,-28,22),add(pot,65,66),t);feather(g,root,add(root,-22,-50+15*t),7,'#e9e6cb',Math.sin(t*Math.PI)*.8);}
  }
}
const constellation:Pt[]=[[-.74,-.31],[-.34,-.53],[-.04,-.24],[.22,-.36],[.47,-.13],[.41,.29],[.05,.41]];
function bronzeRubbing(g:any,A:number,c:StoryCamera,u:number,stage:StoryStage){
  const source=scenePoint(c,'bronze',351,316,'far'),target=scenePoint(c,'bronze',1515,520),radius=160*c.S,arrive=sm(.03,.55,u);
  if(stage!==0)return;
  const positions=constellation.map((v,i)=>{
    const a=add(source,v[0]*108*c.S,v[1]*108*c.S),b=add(target,v[0]*radius,v[1]*radius);
    const t=sm(.03+i*.024,.40+i*.025,u);return cubic(a,add(a,100,-50),add(b,-130,-110),b,t);
  });
  for(let i=1;i<positions.length;i++){
    const lit=sm(.25+i*.018,.55+i*.017,u);g.save();g.globalAlpha*=lit;
    line(g,add(positions[i-1],1.6,2.5),add(positions[i],1.6,2.5),'#172e2b',5);
    line(g,positions[i-1],positions[i],linear(g,positions[i-1],positions[i],[[0,'#e5d8a8'],[1,'#a88e56']]),1.8);g.restore();
  }
  positions.forEach((p,i)=>{const k=sm(i*.022,.15+i*.022,u);ellipse(g,add(p,1,2),3.6*k,3.6*k,'#1c3733');ellipse(g,p,2.5*k,2.5*k,'#f2dd9c');if(u<.57)glow(g,p,14,'#e8d4a0',.15);});
  // A rubbing sheet contacts the actual bronze disc, then curls away. The ink map
  // is clipped to the moving sheet, not a duplicated text or sprite overlay.
  const paper=sm(.49,.7,u),peel=sm(.73,1,u);
  if(paper>0){
    const x=target[0]-radius*.86-peel*150,y=target[1]-radius*.72-peel*40,w=radius*1.55,h=radius*1.45,curl=18+peel*65;
    g.save();g.globalAlpha*=paper*(1-sm(.9,1,u));g.translate(x,y);g.rotate(-peel*.1);
    const boundary=()=>{g.moveTo(0,0);g.lineTo(w-curl*.6,-peel*15);g.quadraticCurveTo(w-curl,curl*.18,w,curl);g.lineTo(w,h);g.quadraticCurveTo(w*.5,h+peel*17,0,h-2);g.closePath();};
    path(g,boundary,linear(g,[0,0],[w,h],[[0,'#e2d4ad'],[.4,'#f4ead0'],[1,'#b5b495']]),'#b7a77e',.7);
    g.save();g.beginPath();boundary();g.clip();
    const pp=constellation.map(v=>[radius*.86+v[0]*radius,radius*.72+v[1]*radius] as Pt);
    for(let i=1;i<pp.length;i++)line(g,pp[i-1],pp[i],'#3b4c42',1.7);
    pp.forEach(p=>{ellipse(g,p,3.4,3.4,'#2a423d');ellipse(g,add(p,-.5,-.8),1.1,1.1,'#86917c');});
    for(let i=0;i<12;i++){const yy=19+i*15;line(g,[11,yy],[w-10,yy+2],'#b0ae8c22',.6);}
    g.restore();
    path(g,()=>{g.moveTo(w-curl*.6,-peel*15);g.quadraticCurveTo(w-curl,curl*.18,w,curl);g.quadraticCurveTo(w-curl*.3,curl*.25,w-curl*.6,-peel*15);},linear(g,[w-curl,0],[w,curl],[[0,'#5d6e5e'],[.36,'#ded6b5'],[.7,'#fff1d3'],[1,'#c1b58f']]),'#d3c4a0',.7);
    g.restore();
  }
}
function bambooRoad(g:any,A:number,c:StoryCamera,u:number,stage:StoryStage){
  const source=scenePoint(c,'phil',1113,805),hero=storyPoint(c,c.px,850),unroll=sm(.03,.78,u),flatten=sm(.6,.94,u);
  const end:Pt=[hero[0]-230,hero[1]+52];
  const fn=(t:number)=>cubic(source,add(source,-35,105*(1-flatten)),[hero[0]+290,hero[1]+84],end,t);
  if(stage===0){
    for(let i=0;i<22;i++){
      const t=(i+.5)/22,reveal=sm(i/24,i/24+.1,unroll);if(reveal<=0)continue;
      const p=fn(t),next=fn(t+.003),step=fn(t+1/22),angle=Math.atan2(next[1]-p[1],next[0]-p[0]),half=mix(27,47,t)*reveal;
      const halfStep=Math.max(8,Math.hypot(step[0]-p[0],step[1]-p[1])*.505);
      g.save();g.translate(...p);g.rotate(angle);g.scale(1,mix(.35,1,reveal));
      const col=color('#b09a61','#a6aa8a',flatten*t*.78),gr=linear(g,[0,-half],[0,half],[[0,'#e4d3a1'],[.13,col],[.55,'#d6c28c'],[.88,'#8b8459'],[1,'#e3d3a4']]);
      path(g,()=>{g.moveTo(-halfStep,-half);g.lineTo(halfStep-1,-half+1);g.lineTo(halfStep,half);g.lineTo(1-halfStep,half+1);g.closePath();},gr,'#57694c',.8);
      line(g,[3-halfStep,-half+4],[3-halfStep,half-5],'#eddfb3',.7);
      // Grain, end notches and cord holes are material marks, never fake glyphs.
      for(let k=0;k<3;k++)line(g,[-3+k*3,-half+8],[ -2+k*3,half-10],'#78764b55',.55);
      for(const s of [-1,1]){ellipse(g,[0,half*.63*s],1.6,1.2,'#4a5c45');line(g,[-6,s*(half-3)],[6,s*(half-3)],'#8f875b',.7);}
      g.restore();
    }
    for(const side of [-1,1]){
      const cord=(t:number)=>{const p=fn(t),q=fn(t+.002),angle=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;return polar(p,mix(27,47,t)*.63*side,angle);};
      sampled(g,cord,0,Math.min(unroll,1),'#566044',2);sampled(g,cord,0,Math.min(unroll,1),'#e7d5a0',.65);
    }
  }else{
    // The rolled leading edge changes its cylinder radius as the book empties.
    const t=clamp(unroll),p=fn(t),q=fn(t+.002),r=mix(18,4,flatten),angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
    g.save();g.globalAlpha*=1-sm(.83,1,u);g.translate(...p);g.rotate(angle);
    const gr=linear(g,[-r,0],[r,0],[[0,'#596647'],[.3,'#a99358'],[.55,'#e9d8a8'],[1,'#9b8d55']]);
    path(g,()=>g.rect(-r,-44,r*2,88),gr,'#72734d',.8);ellipse(g,[0,-44],r,r*.35,'#dcca98','#756946',1);
    for(let k=0;k<3;k++)ellipse(g,[0,-44],r*(1-k*.24),r*.35*(1-k*.24),null,'#8c7c4e',.6);
    g.restore();
  }
}
function inkPetals(g:any,A:number,c:StoryCamera,u:number,stage:StoryStage){
  const start:Pt=[6*2780+1242,857],end:Pt=[7*2780+189,1046];
  const world=(t:number)=>cubic(start,add(start,570,-110),add(end,-440,-180),end,t);
  const fn=(t:number)=>storyPoint(c,...world(t));
  const travel=sm(.02,.98,u),split=sm(.25,.70,u),p=fn(travel),tone=color('#263f3a','#c98b7a',split);
  if(stage===0){
    const from=clamp(travel-.20),to=clamp(travel+.035);
    const flow=(t:number)=>{const z=clamp((t-from)/Math.max(.001,to-from));return add(fn(t),0,Math.sin(z*TAU)*Math.sin(z*Math.PI)*38*c.S*(1-split*.4));};
    ribbon(g,flow,from,to,(19-10*split)*c.S,linear(g,fn(from),fn(to),[[0,'#203f3600'],[.25,tone],[.75,color(tone,'#e8d2a7',.23)],[1,'#e4c4a0']]));
    sampled(g,flow,from,to,color('#7d9b83','#edcfaa',split),1.2);
    // Water striations stay in the same moving ribbon before becoming petal veins.
    for(let k=0;k<3;k++)sampled(g,t=>add(flow(t),0,(k-1)*5),from,to,tone,.8);
  }
  const final=sm(.82,1,u);
  if((stage===0&&u<.68)||(stage===1&&u>=.68)){
    for(let k=0;k<7;k++){
      const s=(k-3)/3,root=add(p,s*55*split,Math.sin(k*1.2)*21*split),curl=mix(-1.3+s*.08,-.3+s*1.45,split);
      const dest=scenePoint(c,'tang',189,1046,'near'),q=lerp(root,add(dest,Math.cos(k/7*TAU)*22,Math.sin(k/7*TAU)*10),final);
      petal(g,q,mix(23,76,split)*c.S*(1-final*.37),mix(3,24,split)*c.S,mix(curl,k/7*TAU,final),tone,sm(.28,.55,u));
    }
    if(final>0)ellipse(g,scenePoint(c,'tang',189,1046,'near'),9*final,5*final,'#ddba76');
  }
}
function peonyWheel(g:any,A:number,c:StoryCamera,assets:StoryAssets,u:number,stage:StoryStage){
  const source=scenePoint(c,'tang',1756,1061,'near'),w=frontWheel(c,assets,'tang',A),bloom=sm(.16,.58,u),close=sm(.69,1,u);
  for(let k=0;k<8;k++){
    const angle=k/8*TAU-.3+sm(.3,.9,u)*.16;
    if((stage===0)!==(Math.sin(angle)<.4))continue;
    const phase=sm(.035+k*.022,.43+k*.019,u),target=polar(w.p,w.r*.38,angle);
    const p=cubic(source,add(source,-55,-120),add(target,165,60),target,phase);
    const len=mix(32,w.r*1.32,bloom)*(1-close*.82),width=mix(8,w.r*.43,bloom)*(1-close*.84);
    petal(g,p,len,width,angle+Math.PI/2,['#ce9c7a','#b9695f','#d6ab85','#ab655c'][k%4],sm(.01,.2,u)*(1-close*.3));
    if(phase>.7)petal(g,lerp(p,w.p,.35),len*.65,width*.76,angle+Math.PI/2+.28,'#d7ab8b',sm(.7,1,phase));
  }
  if(stage===1){g.save();g.globalAlpha*=bloom*(1-close);ellipse(g,w.p,w.r*.18,w.r*.18,linear(g,add(w.p,-12,-12),add(w.p,12,12),[[0,'#f2d6a3'],[1,'#a67d50']]));for(let i=0;i<9;i++)ellipse(g,polar(w.p,w.r*.11,i/9*TAU),1.7,1.7,'#f8e0a3');g.restore();}
}
function lotusLamp(g:any,p:Pt,s:number,flame:number){
  g.save();g.translate(...p);g.scale(s,s);
  ellipse(g,[0,12],35,6,'#294f45');
  const left=linear(g,[-30,-10],[25,20],[[0,'#d4b98a'],[.4,'#f1d8a8'],[1,'#906a42']]);
  for(let i=0;i<5;i++){
    g.save();g.rotate((i-2)*.32);
    path(g,()=>{g.moveTo(0,14);g.quadraticCurveTo(-18,-1,-9,-24);g.quadraticCurveTo(13,-14,15,4);g.quadraticCurveTo(9,15,0,14);},left,'#aa8356',.8);g.restore();
  }
  ellipse(g,[0,3],18,6,'#805f3e','#e7c58d',1);
  path(g,()=>{g.moveTo(-9,4);g.lineTo(-7,-11);g.lineTo(8,-11);g.lineTo(9,4);g.closePath();},'#efdca7','#c0a26a',.7);
  if(flame>0){glow(g,[0,-22],31,'#f7d9a4',.17*flame);path(g,()=>{g.moveTo(0,-36);g.bezierCurveTo(-13,-19,-7,-11,0,-11);g.bezierCurveTo(9,-12,8,-25,0,-36);},linear(g,[0,-36],[0,-11],[[0,'#f8edc5'],[.6,'#eec37d'],[1,'#d39550']]));path(g,()=>{g.moveTo(0,-26);g.quadraticCurveTo(-4,-16,0,-13);g.quadraticCurveTo(4,-18,0,-26);},'#fff8d7');}
  path(g,()=>{g.moveTo(-34,-2);g.quadraticCurveTo(-28,22,0,20);g.quadraticCurveTo(24,22,35,-3);g.quadraticCurveTo(13,7,0,13);g.quadraticCurveTo(-10,1,-34,-2);},left,'#b18b5e',1);
  line(g,[-27,5],[0,17],'#f7e2b7',.7);line(g,[0,17],[28,4],'#f7e2b7',.7);g.restore();
}
function lampHandoff(g:any,A:number,c:StoryCamera,u:number,stage:StoryStage){
  const source=scenePoint(c,'song',1048,915),hero=storyPoint(c,c.px,850),hand:Pt=[hero[0]+274*c.S,hero[1]-169*c.S],end:Pt=[hero[0]+536*c.S,hero[1]+45*c.S];
  const pick=sm(.05,.47,u),put=sm(.61,.97,u);
  const p=u<.55?cubic(source,add(source,-115,-24),add(hand,100,-10),hand,pick):cubic(hand,add(hand,120,-20),add(end,-70,0),end,put);
  if(stage===0){
    const refl=1-sm(.1,.42,u)+sm(.68,.99,u),q=u<.55?source:end;
    g.save();g.globalAlpha*=refl*.42;
    for(let k=0;k<5;k++){const ww=31-k*4;path(g,()=>{g.moveTo(q[0]-ww,q[1]+19+k*8);g.quadraticCurveTo(q[0],q[1]+22+k*8,q[0]+ww,q[1]+18+k*8);},null,k%2?'#e1d0a0':'#d3b67e',2-k*.22);}g.restore();
  }
  // Same lamp changes pass only on crossing the rider's receiving wing.
  if((stage===0&&u<.32)||(stage===1&&u>=.32))lotusLamp(g,p,c.S*.9,1);
  if(stage===1){
    const reach=sm(.19,.48,u)*(1-sm(.65,.87,u));
    const shoulder:Pt=[hero[0]+138*c.S,hero[1]-209*c.S];
    for(let i=0;i<3;i++)feather(g,shoulder,lerp(add(shoulder,42,35),add(hand,-8-i*4,17+i*4),reach),9-i,'#e1e3c9',reach*.94);
  }
}
function porcelainSail(g:any,A:number,c:StoryCamera,assets:StoryAssets,u:number,stage:StoryStage){
  const w=frontWheel(c,assets,'ming',A),mast=scenePoint(c,'ming',1280,336),unfurl=sm(.07,.7,u),settle=sm(.78,1,u),scale=c.S*1.025;
  if(stage===0){
    const p=cubic(add(w.p,0,-w.r*.7),add(w.p,185,-90),add(mast,-105,125),mast,sm(.04,.66,u));
    g.save();g.translate(...p);g.scale(scale,scale);
    const ww=mix(10,224,unfurl),hh=mix(26,334,unfurl),curl=Math.sin(Math.PI*unfurl)*34;
    const outline=()=>{g.moveTo(0,0);g.bezierCurveTo(-ww*.57,hh*.05,-ww*.66,hh*.38,-ww*.69,hh*.5);g.quadraticCurveTo(-ww*.76,hh*.81,-ww*.46,hh);g.quadraticCurveTo(ww*.13,hh*.92,ww*.48,hh*.78);g.quadraticCurveTo(ww*.28+curl,hh*.41,ww*.2,hh*.06);g.closePath();};
    const cloth=linear(g,[-ww*.7,0],[ww*.4,hh],[[0,'#f4eed9'],[.33,'#dde4d2'],[.58,'#a2bdb7'],[.78,'#e1e6cf'],[1,'#7d9da3']]);
    path(g,outline,cloth,'#88a6a3',1);
    g.save();g.beginPath();outline();g.clip();
    for(let i=0;i<9;i++){
      const yy=hh*(.09+i*.099),curve=hh*.018+curl;
      path(g,()=>{g.moveTo(-ww*.76,yy);g.quadraticCurveTo(-ww*.12,yy+curve,ww*.48,yy-hh*.05);},null,'#416e80',1.3);
      path(g,()=>{g.moveTo(-ww*.76,yy+2);g.quadraticCurveTo(-ww*.12,yy+curve+2,ww*.48,yy-hh*.05+2);},null,'#eff0db',.8);
    }
    const cy=hh*.5;
    for(let k=0;k<6;k++){
      const ang=k/6*TAU,rt:Pt=[-ww*.15,cy],tip=polar(rt,ww*.22,ang);
      path(g,()=>{g.moveTo(...rt);g.bezierCurveTo(rt[0]-Math.sin(ang)*ww*.17,rt[1]+Math.cos(ang)*ww*.17,tip[0]-Math.sin(ang)*ww*.1,tip[1]+Math.cos(ang)*ww*.1,...tip);g.quadraticCurveTo(tip[0]+Math.sin(ang)*ww*.07,tip[1]-Math.cos(ang)*ww*.07,...rt);},null,'#2f6682',2);
    }
    ellipse(g,[-ww*.15,cy],ww*.055,ww*.055,'#4d7d8d');
    for(let j=0;j<7;j++){const yy=hh*.14+j*hh*.105;path(g,()=>{g.moveTo(ww*.24,yy);g.bezierCurveTo(-ww*.12,yy+22,-ww*.08,yy+46,-ww*.42,yy+32);},null,'#376e84',.75);}
    g.restore();
    // Bright rolled edge flattens into the existing treasure-ship sail.
    path(g,()=>{g.moveTo(ww*.2,hh*.06);g.quadraticCurveTo(ww*.28+curl,hh*.41,ww*.48,hh*.78);},null,'#eef0d9',2.5*(1-settle)+.6);
    g.restore();
  }else{
    const spread=sm(.24,.84,u),sea=scenePoint(c,'ming',1320,807);
    for(let k=0;k<3;k++){
      const a=add(w.p,-w.r*.6,w.r*.5+k*6),b=add(sea,k*49,11+k*15);
      const end=lerp(a,b,spread),s=sm(.04,.34,u)*(1-sm(.82,1,u));
      g.save();g.globalAlpha*=s*.74;
      const fn=(t:number)=>cubic(a,add(a,100,-54*(1-spread)),add(end,-114,30),end,t);
      sampled(g,fn,0,1,linear(g,a,end,[[0,'#527f91'],[.5,'#b6d0cb'],[1,'#4d7d88']]),2.4-k*.4);
      const q=fn(.88);path(g,()=>{g.moveTo(...q);g.bezierCurveTo(q[0]+38,q[1]-30,q[0]+52,q[1]+4,q[0]+24,q[1]+4);},null,'#ceddd0',1.1);
      g.restore();
    }
  }
}
function starWing(g:any,A:number,c:StoryCamera,assets:StoryAssets,u:number,stage:StoryStage){
  const wheel=frontWheel(c,assets,'today',A),hero=storyPoint(c,c.px,850),rise=sm(.05,.54,u),grow=sm(.3,.74,u),fold=sm(.78,1,u);
  const base:Pt=[hero[0]+346*c.S,hero[1]-215*c.S],end:Pt=[clamp(hero[0]+792*c.S,1410,1700),hero[1]-510*c.S];
  const fn=(t:number)=>cubic(add(wheel.p,0,wheel.r),add(wheel.p,240,86),add(end,-140,180),end,t);
  if(stage===0){
    g.save();g.globalAlpha*=1-fold;
    sampled(g,fn,0,rise,'#395b65',5.2);sampled(g,fn,0,rise,'#d6ded1',1.7);
    sampled(g,t=>add(fn(t),0,5),0,rise,'#a0b8b4',.65);
    for(let i=0;i<6;i++){
      const t=(i+1)/7,p=fn(t),show=sm(t-.08,t+.04,rise);if(show===0)continue;
      const rr=2.4+show*1.2;ellipse(g,p,rr,rr,'#e4e9d8','#557e89',.8);
      line(g,add(p,-7,0),add(p,7,0),'#d5dfd4',.7);line(g,add(p,0,-7),add(p,0,7),'#d5dfd4',.7);
    }
    g.restore();
    // Twelve feathers grow from the six track nodes: no ambient particle cloud.
    for(let i=11;i>=0;i--){
      const phase=sm(.16+i*.009,.39+i*.009,u),node=fn((Math.floor(i/2)+1)/7),rt=lerp(node,base,phase);
      // Keep the upper tips below the chorus's second line at screen y≈340.
      const a=-.22-i*.057,span=(288+i*7)*c.S;
      const tip=polar(base,span,a),rest=add(hero,-(75+i*6)*c.S,-(225+i*5)*c.S);
      const root=lerp(rt,add(hero,-105*c.S,-240*c.S),fold),expanded=lerp(node,tip,phase),finalTip=lerp(expanded,rest,fold);
      feather(g,root,finalTip,(19+i*.62)*c.S*phase*(1-fold*.55),'#d8e5df',phase);
    }
    if(grow>0){
      for(let i=0;i<4;i++){
        const root=lerp(add(base,-25,22),add(hero,-100,-240),fold),tip=lerp(add(base,170+i*20,-25-i*29),add(hero,-130-i*7,-270-i*8),fold);
        feather(g,root,tip,(17-i*1.7)*c.S,'#cadcd7',grow);
      }
    }
  }else{
    // Only the contact quarter is in front of the actual magnetic wheel.
    const endAngle=Math.PI/2+Math.PI*.65*sm(.02,.34,u);
    g.save();g.globalAlpha*=sm(.01,.19,u)*(1-sm(.48,.77,u));
    path(g,()=>g.arc(...wheel.p,wheel.r,Math.PI/2,endAngle),null,'#dce6d9',2.1);
    const tip=polar(wheel.p,wheel.r,endAngle);ellipse(g,tip,2.8,2.8,'#f4edcf');g.restore();
  }
}
const painters:Record<string,Function>={
  'moon-wheel':moonWheel,'pot-bird':potteryBird,'bronze-rubbing':bronzeRubbing,
  'bamboo-road':bambooRoad,'ink-petals':inkPetals,'peony-wheel':peonyWheel,
  'river-handoff':lampHandoff,'porcelain-sail':porcelainSail,'star-wing':starWing,
};
/** Two explicit screen-space passes. No-op outside nine bounded events. */
export function drawStory(g:any,A:number,cam:StoryCamera,assets:StoryAssets={},stage:StoryStage=0){
  if(!Number.isFinite(A)||!cam||!(cam.S>0)||(stage!==0&&stage!==1))return;
  for(const ev of STORY_EVENTS){
    if(A<=ev.start||A>=ev.end)continue;
    const u=(A-ev.start)/(ev.end-ev.start),alpha=sm(0,.085,u)*(1-sm(.9,1,u));
    if(alpha<=0)continue;
    g.save();
    try{
      g.globalAlpha*=alpha;g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='source-over';
      if(stage===1)faceProtection(g,cam);
      const fn=painters[ev.id];
      if(['moon-wheel','peony-wheel','porcelain-sail','star-wing'].includes(ev.id))fn(g,A,cam,assets,u,stage);
      else fn(g,A,cam,u,stage);
    }finally{g.restore();}
  }
}
