// A continuous, world-space landscape for the unframed film renderer.
// Entry point accepts screen space and owns the world transform for each pass.
import { SCENES, surfaceAt, worldPoint } from './world';
import { clamp, hash, line, mix, oval, poly, rgba, smooth, type Point } from './fx-kit';
import { surfaceShadowLocal } from './stage-surfaces';

type Theme = {
  sky:string; haze:string; horizon:string; far:string; farShade:string; mid:string; rock:string;
  water:string; glint:string; earth:string; road:string; pine:string; leaf:string; mist:string;
  rugged:number; open:number; sea:number; fog:number; bamboo:number; flags:number; industry:number; night:number; sunrise:number;
};

// Color studies are keyed to all sixteen song chapters.  The common ink/stone/gold
// vocabulary is retained, while the mineral temperature and landform change by era.
const THEMES:Record<string,Theme>={
  pro:    {sky:'#102e37',haze:'#8b9a8b',horizon:'#d8cba9',far:'#6a8980',farShade:'#416963',mid:'#35564e',rock:'#203e3c',water:'#3c6d70',glint:'#dac494',earth:'#68634c',road:'#a7986f',pine:'#24463d',leaf:'#769078',mist:'#c6c9ae',rugged:.48,open:.52,sea:.18,fog:.38,bamboo:.12,flags:0,industry:0,night:.18,sunrise:.35},
  dawn:   {sky:'#594d46',haze:'#c09a70',horizon:'#e4c591',far:'#a68c68',farShade:'#80684e',mid:'#805e48',rock:'#554b40',water:'#77745e',glint:'#e0bd82',earth:'#926746',road:'#c2a16e',pine:'#4d5942',leaf:'#87906a',mist:'#d3b78c',rugged:.25,open:.72,sea:.12,fog:.22,bamboo:0,flags:0,industry:0,night:.06,sunrise:.66},
  bronze: {sky:'#0b2933',haze:'#71877f',horizon:'#c5b88f',far:'#365d5b',farShade:'#25494a',mid:'#214440',rock:'#14363a',water:'#315e60',glint:'#dac494',earth:'#465347',road:'#a99770',pine:'#183b35',leaf:'#69816a',mist:'#9eae9c',rugged:.58,open:.38,sea:.09,fog:.38,bamboo:.14,flags:.1,industry:0,night:.56,sunrise:.12},
  phil:   {sky:'#708881',haze:'#b7c2ad',horizon:'#d9ddc5',far:'#809c8d',farShade:'#557669',mid:'#496d58',rock:'#304c43',water:'#4f7774',glint:'#dac494',earth:'#59654f',road:'#a9ac85',pine:'#315441',leaf:'#8ba77c',mist:'#e1e3ce',rugged:.34,open:.42,sea:.23,fog:.76,bamboo:1,flags:.08,industry:0,night:.04,sunrise:.2},
  qin:    {sky:'#32474b',haze:'#919b8a',horizon:'#d2c5a3',far:'#687b71',farShade:'#455c56',mid:'#334a43',rock:'#202f30',water:'#345a5b',glint:'#d7bd85',earth:'#655d4a',road:'#b5a47a',pine:'#273e37',leaf:'#687965',mist:'#c4c5ae',rugged:.94,open:.48,sea:.1,fog:.34,bamboo:0,flags:1,industry:0,night:.16,sunrise:.18},
  han:    {sky:'#667775',haze:'#b1aa8d',horizon:'#e1cfaa',far:'#9a9a7d',farShade:'#747b69',mid:'#666953',rock:'#41463f',water:'#65766a',glint:'#ddc18a',earth:'#817455',road:'#c4ad7c',pine:'#3f5141',leaf:'#8b8e6c',mist:'#d6ceb0',rugged:.78,open:.77,sea:.11,fog:.26,bamboo:.08,flags:.62,industry:0,night:.04,sunrise:.32},
  wei:    {sky:'#687977',haze:'#bdc7b9',horizon:'#e0e1d1',far:'#859891',farShade:'#647d75',mid:'#4c625c',rock:'#293c3b',water:'#5e7d79',glint:'#d8ceb0',earth:'#59665c',road:'#aab6a0',pine:'#273f38',leaf:'#829583',mist:'#e4e5d5',rugged:1,open:.38,sea:.17,fog:.86,bamboo:.23,flags:0,industry:0,night:.02,sunrise:.08},
  tang:   {sky:'#263847',haze:'#8b8c7c',horizon:'#dfbd87',far:'#6a7370',farShade:'#424d50',mid:'#3e4d4a',rock:'#283b3d',water:'#536b69',glint:'#e0bd7c',earth:'#4c4e43',road:'#b29a6b',pine:'#263c37',leaf:'#78836a',mist:'#c8bba0',rugged:.45,open:.56,sea:.2,fog:.39,bamboo:.18,flags:.08,industry:.08,night:.56,sunrise:.28},
  song:   {sky:'#afc1b6',haze:'#d9ded0',horizon:'#e5e6d4',far:'#9cac9f',farShade:'#80968b',mid:'#718778',rock:'#4a625b',water:'#789995',glint:'#e5d6ad',earth:'#647567',road:'#c2c3a2',pine:'#345648',leaf:'#879c83',mist:'#f0f0df',rugged:.32,open:.38,sea:.42,fog:1,bamboo:.2,flags:0,industry:0,night:0,sunrise:.08},
  yuan:   {sky:'#818a7a',haze:'#b9b99d',horizon:'#d8d0b1',far:'#91977d',farShade:'#6f7964',mid:'#73775e',rock:'#535849',water:'#6e8171',glint:'#dac494',earth:'#71694e',road:'#b3a57c',pine:'#4b5a41',leaf:'#8d936a',mist:'#d8d4bb',rugged:.22,open:1,sea:.1,fog:.24,bamboo:0,flags:.18,industry:0,night:0,sunrise:.18},
  ming:   {sky:'#54839a',haze:'#b8d0d0',horizon:'#e3e3d1',far:'#628b91',farShade:'#416f78',mid:'#356572',rock:'#214853',water:'#397e91',glint:'#e3d1a3',earth:'#506c69',road:'#b8b693',pine:'#294c49',leaf:'#7a9781',mist:'#d5e1d9',rugged:.46,open:.61,sea:1,fog:.28,bamboo:.04,flags:0,industry:0,night:0,sunrise:.25},
  qing:   {sky:'#1a333d',haze:'#778b83',horizon:'#d2cdb6',far:'#617870',farShade:'#405d57',mid:'#36574c',rock:'#203c39',water:'#426b6c',glint:'#e0cb98',earth:'#4c5948',road:'#a9a487',pine:'#263f36',leaf:'#78917a',mist:'#cad2c0',rugged:.45,open:.43,sea:.18,fog:.68,bamboo:.92,flags:0,industry:0,night:.82,sunrise:0},
  rep:    {sky:'#5b7078',haze:'#aebcbc',horizon:'#d1d7d2',far:'#788c8b',farShade:'#5d7375',mid:'#4c6467',rock:'#31484d',water:'#557579',glint:'#d8c9a6',earth:'#556461',road:'#b0b7ad',pine:'#364d4a',leaf:'#7d9185',mist:'#e0e5e1',rugged:.3,open:.48,sea:.24,fog:.8,bamboo:0,flags:0,industry:.92,night:.12,sunrise:.12},
  modern: {sky:'#8b9990',haze:'#c9b994',horizon:'#f0d19b',far:'#7e9387',farShade:'#557671',mid:'#526b5e',rock:'#304b48',water:'#4f7e80',glint:'#f0d193',earth:'#5c6b59',road:'#c2ae81',pine:'#315345',leaf:'#879b73',mist:'#e5d7b2',rugged:.38,open:.75,sea:.83,fog:.33,bamboo:0,flags:.08,industry:.1,night:0,sunrise:1},
  today:  {sky:'#193e56',haze:'#7396a0',horizon:'#bed3cf',far:'#426c78',farShade:'#2d5969',mid:'#2e5865',rock:'#163a49',water:'#2c7084',glint:'#d7d6b6',earth:'#35565d',road:'#9eafb0',pine:'#203f47',leaf:'#648780',mist:'#c5d8d5',rugged:.67,open:.5,sea:.76,fog:.34,bamboo:0,flags:.12,industry:.28,night:.08,sunrise:.1},
  epi:    {sky:'#091e2a',haze:'#527478',horizon:'#afaa8b',far:'#355c5e',farShade:'#1f4248',mid:'#203f42',rock:'#102e35',water:'#285d62',glint:'#ddc78f',earth:'#273f3d',road:'#958968',pine:'#173730',leaf:'#527063',mist:'#9ba997',rugged:.53,open:.42,sea:.39,fog:.58,bamboo:.33,flags:0,industry:0,night:1,sunrise:0}
};
const COLORS: (keyof Theme)[]=['sky','haze','horizon','far','farShade','mid','rock','water','glint','earth','road','pine','leaf','mist'];
const NUMBERS: (keyof Theme)[]=['rugged','open','sea','fog','bamboo','flags','industry','night','sunrise'];
const clamp01=(n:number)=>clamp(n,0,1);
function colorMix(a:string,b:string,t:number){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),u=clamp01(t);const c=(shift:number)=>Math.round(mix((x>>shift)&255,(y>>shift)&255,u));return '#'+[c(16),c(8),c(0)].map(v=>v.toString(16).padStart(2,'0')).join('');}
// Median edge samples from the authored far plates, at y=30,230,430,610,770.
// The shared valley inherits the same exposure when a plate ends mid-phrase.
const horizons:Record<string,string[]>={
 pro:['#173239','#3f5350','#67746b','#8a9181','#6d8278'],
 dawn:['#354752','#586668','#7b8480','#a48268','#8f7b68'],
 bronze:['#112e39','#1c3f47','#284e54','#315253','#3f5f5a'],
 phil:['#648177','#789282','#889e88','#90a490','#748770'],
 qin:['#4f6065','#687978','#829389','#979584','#788177'],
 han:['#8ea7a0','#9eb0a3','#b0bca8','#c4bda2','#b5a175'],
 wei:['#c1ccbc','#c8d2c1','#d0d8c4','#d9decc','#b8c0ac'],
 tang:['#0d273c','#143445','#1c424e','#2d5157','#4e6255'],
 song:['#c4d0b9','#ccd6be','#d7ddc4','#d3d9c6','#abb6a4'],
 yuan:['#9a9c8c','#9b9d8d','#a0a28e','#c4b99f','#ad9a65'],
 ming:['#a8c4cd','#acc6cd','#c3d5d2','#b6d2d0','#6b99a0'],
 qing:['#394e59','#394e59','#4c6066','#4e7773','#335c5f'],
 rep:['#193743','#1d3a45','#2c464e','#395761','#395761'],
 modern:['#748483','#758483','#878d80','#b2a182','#597c7a'],
 today:['#112f49','#112f49','#214259','#3c5c6f','#2a5c71'],
 epi:['#112d44','#122e44','#375e67','#3e696d','#3f676c']
};
function themeAt(A:number,assets:any):Theme & {skyRamp:string[]}{
  let i=0;for(let k=1;k<SCENES.length;k++){if(A<(SCENES[k-1].end+SCENES[k].start)*.5+1.12)break;i=k;}
  const here=SCENES[i],next=SCENES[Math.min(i+1,SCENES.length-1)],out={...THEMES[here.id]};let t=0;
  if(next!==here){const seam=(here.end+next.start)*.5;t=smooth(seam-1.12,seam+1.12,A);const b=THEMES[next.id];
    for(const key of COLORS)(out as any)[key]=colorMix(THEMES[here.id][key] as string,b[key] as string,t);
    for(const key of NUMBERS)(out as any)[key]=mix((THEMES[here.id] as any)[key],(b as any)[key],t);
  }
  // Authored scene palettes gently key the mineral colors, blended at the same seam.
  const a=assets?.scenes?.[here.id]?.palette,b=assets?.scenes?.[next.id]?.palette;
  const ink=colorMix(a?.ink||THEMES[here.id].rock,b?.ink||THEMES[next.id].rock,t),light=colorMix(a?.light||THEMES[here.id].glint,b?.light||THEMES[next.id].glint,t);
  out.rock=colorMix(out.rock,ink,.10);out.glint=colorMix(out.glint,light,.12);
  const skyRamp=horizons[here.id].map((col,i)=>colorMix(col,horizons[next.id][i],t));
  out.mist=colorMix(out.mist,skyRamp[2],.45);out.horizon=skyRamp[3];
  return {...out,skyRamp};
}
function noise(x:number,period:number,seed:number){const q=x/period,i=Math.floor(q),u=q-i,v=u*u*(3-2*u);return mix(hash(i*71.731+seed),hash((i+1)*71.731+seed),v);}
function ridgeY(x:number,base:number,amplitude:number,s:Theme,seed:number,detail:number){
  const broad=noise(x,610,seed),fold=noise(x,245,seed+29),fine=noise(x,94,seed+73),grain=(broad*.54+fold*.32+fine*.14);
  const crisp=(noise(x,49,seed+147)-.5)*2;
  const toothed=Math.pow(Math.abs(crisp),1.35)*Math.sign(crisp);
  const jag=toothed*s.rugged*detail;
  return base-amplitude*(.2+.86*grain)-jag;
}
function ridge(g:any,cam:any,left:number,right:number,parallax:number,base:number,amp:number,step:number,fill:string,s:Theme,seed:number,alpha=1,edge?:string){
  const lo=left-cam.x,hi=right-cam.x,x0=cam.x*parallax+lo,x1=cam.x*parallax+hi,pts:Point[]=[];
  for(let sourceX=Math.floor(x0/step)*step;sourceX<=x1+step;sourceX+=step){const offset=sourceX-cam.x*parallax;pts.push([cam.x+offset,ridgeY(sourceX,base,amp,s,seed,amp*.105)]);}
  if(pts.length<2)return;
  const bottom=1300;g.save();g.globalAlpha*=alpha;g.beginPath();g.moveTo(pts[0][0],bottom);g.lineTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.lineTo(pts[pts.length-1][0],bottom);g.closePath();g.fillStyle=fill;g.fill();
  if(edge){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.strokeStyle=edge;g.lineWidth=1.4;g.globalAlpha*=.66;g.stroke();}
  g.restore();
}
function cloud(g:any,x:number,y:number,w:number,h:number,color:string,a:number){
  g.save();g.globalAlpha*=a;g.beginPath();g.moveTo(x-w*.52,y+h*.12);g.bezierCurveTo(x-w*.37,y-h*.22,x-w*.18,y-h*.12,x-w*.09,y-h*.02);g.bezierCurveTo(x+w*.08,y-h*.34,x+w*.26,y-h*.13,x+w*.31,y-h*.04);g.bezierCurveTo(x+w*.44,y-h*.15,x+w*.56,y+h*.04,x+w*.5,y+h*.14);g.bezierCurveTo(x+w*.25,y+h*.27,x-w*.24,y+h*.26,x-w*.52,y+h*.12);g.fillStyle=color;g.fill();g.beginPath();g.moveTo(x-w*.37,y+h*.08);g.bezierCurveTo(x-w*.14,y+h*.13,x+w*.13,y+h*.11,x+w*.39,y+h*.05);g.strokeStyle=rgba(color,.45);g.lineWidth=1.1;g.stroke();g.restore();
}
function paintSun(g:any,x:number,y:number,s:Theme){
  const radius=34+8*s.sunrise;g.save();g.globalAlpha*=.68;
  const halo=g.createRadialGradient(x,y,5,x,y,260);halo.addColorStop(0,rgba(s.glint,.25+.18*s.sunrise));halo.addColorStop(.36,rgba(s.glint,.10));halo.addColorStop(1,rgba(s.glint,0));g.fillStyle=halo;g.fillRect(x-260,y-260,520,520);
  const orb=g.createRadialGradient(x-radius*.42,y-radius*.5,1,x,y,radius*1.2);orb.addColorStop(0,'#fff2d2');orb.addColorStop(.38,s.glint);orb.addColorStop(1,rgba(s.horizon,.12));oval(g,x,y,radius,radius*.93,orb,rgba(s.glint,.32),1);
  g.restore();
}
function paintSky(g:any,cam:any,left:number,right:number,s:Theme & {skyRamp:string[]},A:number){
  const top=-360,bottom=865,grad=g.createLinearGradient(0,top,0,bottom);
  grad.addColorStop(0,colorMix(s.skyRamp[0],'#071921',.13));
  for(const [j,y] of [30,230,430,610,770].entries())grad.addColorStop((y-top)/(bottom-top),s.skyRamp[j]);
  grad.addColorStop(1,s.water);g.fillStyle=grad;g.fillRect(left,top,right-left,bottom-top);
  const glow=g.createLinearGradient(0,420,0,960);glow.addColorStop(0,rgba(s.mist,0));glow.addColorStop(.48,rgba(s.mist,.12+s.fog*.15));glow.addColorStop(1,rgba(s.mist,0));g.fillStyle=glow;g.fillRect(left,420,right-left,540);
  const anchor=cam.x*.17,span=right-left,lo=left-cam.x,hi=right-cam.x;
  // The original art owns the moon, and the coda owns the rising sun.
  if(A<5.5){g.save();g.globalAlpha*=1-smooth(3.2,5.5,A);paintSun(g,cam.x+span*.23,285+36*s.night,s);g.restore();}
  const spacing=640,k0=Math.floor((anchor+lo)/spacing)-1,k1=Math.ceil((anchor+hi)/spacing)+1;
  for(let k=k0;k<=k1;k++){
    const sourceX=k*spacing+(hash(k+119)*.72-.36)*spacing,offset=sourceX-anchor,x=cam.x+offset;
    cloud(g,x,235+noise(sourceX,530,137)*205,300+noise(sourceX,720,88)*270,31+noise(sourceX,350,104)*24,colorMix(s.mist,s.mid,.42),.18+s.fog*.12);
  }
  // Thin, softly dissolved horizontal veils: no grain overlay and no tiled sky cards.
  for(let k=0;k<3;k++){const y=566+k*62+noise(anchor+k*220,690,302)*28;const haze=g.createLinearGradient(left,y,right,y);haze.addColorStop(0,rgba(s.mist,0));haze.addColorStop(.2,rgba(s.mist,.025+s.fog*.025));haze.addColorStop(.52,rgba(s.mist,.05+s.fog*.04));haze.addColorStop(.84,rgba(s.mist,.022+s.fog*.024));haze.addColorStop(1,rgba(s.mist,0));g.fillStyle=haze;g.fillRect(left,y-18,right-left,38);}
}
function paintPeaks(g:any,cam:any,left:number,right:number,s:Theme,parallax:number,seed:number){
  const lo=left-cam.x,hi=right-cam.x,spacing=610,anchor=cam.x*parallax;
  const profiles:number[][][]=[
    [[-.55,.02],[-.42,.19],[-.32,.07],[-.21,.57],[-.11,.31],[.01,1],[.14,.62],[.23,.77],[.36,.21],[.45,.34],[.55,.03]],
    [[-.55,.02],[-.38,.15],[-.26,.72],[-.17,.9],[.10,.89],[.22,.55],[.32,.16],[.55,.02]],
    [[-.55,.01],[-.4,.27],[-.28,.11],[-.12,.78],[.02,.50],[.18,1],[.29,.66],[.41,.82],[.55,.03]],
    [[-.55,.03],[-.37,.17],[-.19,.49],[-.04,.84],[.09,.58],[.22,.94],[.34,.39],[.55,.02]]
  ];
  for(let k=Math.floor((anchor+lo)/spacing)-1;k<=Math.ceil((anchor+hi)/spacing)+1;k++){
    const source=k*spacing+(hash(k+seed)*.6-.3)*spacing,off=source-anchor,x=cam.x+off,w=250+hash(k*31+seed)*230;
    const base=676+noise(source,480,seed+91)*72,height=138+hash(k*19+seed)*96+195*s.rugged,tip=Math.max(418,base-height),rise=base-tip,shift=(hash(k*11+seed)-.5)*w*.20,type=Math.floor(hash(k*7+seed*5)*profiles.length),profile=profiles[type];
    const shape:Point[]=profile.map(([px,py],j)=>[x+(px+shift/w)*w,base-py*rise*(.91+.09*hash(k*17+j+seed))]);
    const peakIndex=shape.reduce((best,p,i)=>p[1]<shape[best][1]?i:best,0),peak=shape[peakIndex],leftFacet=shape[Math.max(1,peakIndex-2)],rightFacet=shape[Math.min(shape.length-2,peakIndex+2)];
    const alpha=(.18+.20*(1-s.fog))*(.52+.48*s.rugged);poly(g,shape,rgba(s.farShade,alpha),rgba(s.horizon,.16+alpha*.18),1.05);
    poly(g,[leftFacet,peak,rightFacet,[x+shift*.4,base-6]],rgba(s.glint,.045+alpha*.09));
    const crest=shape.slice(0,peakIndex+1);line(g,crest,rgba(s.glint,.20+alpha*.16),1.05);
  }
}
function paintFacets(g:any,cam:any,left:number,right:number,s:Theme,seed:number){
  const anchor=cam.x*.47,lo=left-cam.x,hi=right-cam.x,spacing=280,start=Math.floor((anchor+lo)/spacing)-1,end=Math.ceil((anchor+hi)/spacing)+1;
  for(let k=start;k<=end;k++){
    const sample=k*spacing+(hash(k+seed)*.62-.31)*spacing,off=sample-anchor,cx=cam.x+off,w=130+hash(k*3+seed)*155;
    const peak=ridgeY(sample,897,260+76*s.rugged,s,seed+7,28),shoulder=ridgeY(sample+w*.58,897,260+76*s.rugged,s,seed+7,28);
    const yy=peak+45+hash(k*5+seed)*45,by=905+hash(k*9+seed)*45;
    poly(g,[[cx-w*.55,yy],[cx,peak-2],[cx+w*.12,peak+82],[cx+w*.34,by],[cx-w*.18,by+38]],rgba(k%2?s.horizon:s.glint,.035+s.rugged*.025),rgba(s.glint,.12),.8);
    poly(g,[[cx,peak-2],[cx+w*.58,shoulder+20],[cx+w*.34,by],[cx+w*.12,peak+82]],rgba(s.rock,.12+s.rugged*.055));
  }
  // Broken ink-wash strata follow fixed layer-space cells, never a screen-space texture.
  const contourStep=350,first=Math.floor((anchor+lo)/contourStep)-1,last=Math.ceil((anchor+hi)/contourStep)+1;
  for(let j=first;j<=last;j++){
    const sample0=j*contourStep+(hash(j+seed*2)*.58-.29)*contourStep,off=sample0-anchor,x0=cam.x+off,span=115+hash(j+seed*3)*125,pts:Point[]=[];
    for(let m=0;m<7;m++){const d=-span*.5+span*m/6,x=x0+d,y=ridgeY(sample0+d,897,260+76*s.rugged,s,seed+7,28)+54+((j%3)+3)%3*21+Math.sin(m*.64+j)*3;pts.push([x,y]);}
    line(g,pts,rgba(j%3===0?s.glint:s.rock,j%3===0?.17:.28),j%3===0?1.1:.8);
  }
}
function paintWater(g:any,cam:any,left:number,right:number,s:Theme){
  const anchor=cam.x*.62,lo=left-cam.x,hi=right-cam.x,step=64,upper:Point[]=[],lower:Point[]=[];
  const center=(x:number)=>742+noise(x,640,706)*48+noise(x,265,721)*20-16*s.sea;
  for(let off=Math.floor(lo/step)*step;off<=hi+step;off+=step){const sourceX=anchor+off,x=cam.x+off,y=center(sourceX),width=23+61*s.sea+noise(sourceX,430,611)*14;upper.push([x,y-width*.48]);lower.push([x,y+width*.52]);}
  if(upper.length>1){poly(g,[...upper,...lower.reverse()],rgba(s.water,.25+s.sea*.16));line(g,upper,rgba(s.mist,.19+s.fog*.11),1.3);}
  const glintStep=300,firstGlint=Math.floor((anchor+lo)/glintStep)-1,lastGlint=Math.ceil((anchor+hi)/glintStep)+1;
  for(let k=firstGlint;k<=lastGlint;k++){
    const source0=k*glintStep+hash(k+607)*155,off=source0-anchor,x0=cam.x+off,len=38+hash(k+660)*185,pts:Point[]=[];
    for(let j=0;j<4;j++){const x=x0+len*j/3,y=center(source0+len*j/3)+(-.28+hash(k+689)*.56)*(25+42*s.sea)+Math.sin(j*.9+k)*1.6;pts.push([x,y]);}
    line(g,pts,k%4===0?rgba(s.glint,.32):rgba(s.mist,.2+s.sea*.1),k%4===0?1.25:.75);
  }
  if(s.sea>.67){
    const y=680+noise(anchor,810,88)*38;line(g,[[cam.x+lo,y],[cam.x+hi,y+noise(anchor+40,490,91)*7]],rgba(s.mist,.48),1.1);
    const waveStep=430,w0=Math.floor((anchor+lo)/waveStep)-1,w1=Math.ceil((anchor+hi)/waveStep)+1;
    for(let j=w0;j<=w1;j++){const source=j*waveStep+hash(j+342)*225,x=cam.x+source-anchor,ww=35+hash(j+343)*75;line(g,[[x,y+12+((j%6)+6)%6*7],[x+ww,y+12+((j%6)+6)%6*7]],rgba(s.glint,.20),.8);}
  }
}
function paintDistantLandmarks(g:any,cam:any,left:number,right:number,s:Theme,A:number){
  // A single remote arch, far below the lyric band; the principal scene bridge remains untouched.
  const lo=left-cam.x,hi=right-cam.x;
  if(s.sea>.3||s.fog>.64){const parallax=.58,anchor=cam.x*parallax,step=2550,k=Math.round((anchor+(lo+hi)*.5)/step),source=k*step+(hash(k+181)*.45-.225)*step,off=source-anchor,p=cam.x+off,y=730+noise(source,390,181)*21,w=150+100*s.sea;
    if(off>lo-250&&off<hi+250){g.save();g.globalAlpha*=.14+s.fog*.13;g.beginPath();g.moveTo(p-w*.55,y+42);g.quadraticCurveTo(p,y-48,p+w*.55,y+42);g.lineTo(p+w*.55,y+50);g.quadraticCurveTo(p,y-37,p-w*.55,y+50);g.closePath();g.fillStyle=s.farShade;g.fill();g.strokeStyle=rgba(s.glint,.37);g.lineWidth=1.15;g.stroke();g.restore();}
  }
  if(s.flags>.15){const parallax=.48,anchor=cam.x*parallax,step=430,k0=Math.floor((anchor+lo)/step)-1,k1=Math.ceil((anchor+hi)/step)+1;for(let j=k0;j<=k1;j++){const source=j*step+hash(j+919)*235,off=source-anchor,x=cam.x+off,y=640+noise(source,340,311)*65,h=40+hash(j+921)*35;line(g,[[x,y+h],[x,y]],rgba(s.rock,.82),1.5);poly(g,[[x,y],[x+24+10*s.flags,y+6],[x+17,y+18],[x,y+15]],rgba(s.glint,.6),rgba(s.glint,.48),.65);}}
  if(s.industry>.55){const parallax=.33,anchor=cam.x*parallax,step=520,k0=Math.floor((anchor+lo)/step)-1,k1=Math.ceil((anchor+hi)/step)+1;for(let j=k0;j<=k1;j++){const source=j*step+hash(j+1981)*285,off=source-anchor,x=cam.x+off,y=737+noise(source,360,1901)*26,h=58+hash(j+1983)*75,w=15+hash(j+1988)*18;g.save();g.globalAlpha*=s.industry*.32;poly(g,[[x-w/2,y],[x-w*.42,y-h],[x-w*.28,y-h],[x-w*.18,y-h*.35],[x+w*.14,y-h*.35],[x+w*.3,y-h*.74],[x+w*.43,y-h*.72],[x+w*.5,y],[x+w*.42,y+9],[x-w*.46,y+9]],s.rock,rgba(s.haze,.35),.7);line(g,[[x+w*.27,y-h*.74-9],[x+w*.27,y-h*.74]],rgba(s.mist,.5),1);g.restore();}}
}
function groundY(x:number,A:number,surf:any){
  if(surf.kind!=='air'||!surf.id)return surf.y;
  const scene=SCENES.find((c:any)=>c.id===surf.id);if(!scene)return surf.y;
  const shadow=surfaceShadowLocal(scene.id,x-scene.artX,A);return shadow.y+scene.artY;
}
function roadSamples(cam:any,A:number,left:number,right:number){const out:Array<{x:number;y:number;land:number;kind:string}>=[],step=50;
  for(let x=Math.floor(left/step)*step;x<=right+step;x+=step){const sf=surfaceAt(x,A);out.push({x,y:sf.y,land:sf.kind==='bridge'?Number.NaN:groundY(x,A,sf),kind:sf.kind});}return out;
}
function paintRoad(g:any,cam:any,A:number,left:number,right:number,s:Theme){
  const pts=roadSamples(cam,A,left,right);if(pts.length<3)return;
  const ground=g.createLinearGradient(0,820,0,1330);ground.addColorStop(0,rgba(s.earth,.55));ground.addColorStop(.32,rgba(s.earth,.87));ground.addColorStop(1,rgba(s.rock,.98));
  // A bridge is open underneath; only its actual deck is drawn, never an invented solid hill.
  let earthStart=-1;const flushEarth=(from:number,to:number)=>{const run=pts.slice(from,to);if(run.length<2)return;const upper=run.map(p=>[p.x,p.land+54] as Point),lower=run.slice().reverse().map(p=>[p.x,1400] as Point);poly(g,[...upper,...lower],ground);};
  for(let i=0;i<pts.length;i++){const groundHere=Number.isFinite(pts[i].land);if(groundHere&&earthStart<0)earthStart=i;if((!groundHere||i===pts.length-1)&&earthStart>=0){flushEarth(earthStart,groundHere?i+1:i);earthStart=-1;}}
  // Split ground and aerial stretches. The today-era maglev arc is a luminous guide, not a fake hillside.
  let start=-1;
  const flush=(from:number,to:number)=>{if(to-from<2)return;const run=pts.slice(from,to),upper=run.map(p=>[p.x,p.y-18] as Point),lower=run.slice().reverse().map(p=>[p.x,p.y+23] as Point);const road=g.createLinearGradient(0,0,0,1080);road.addColorStop(0,rgba(s.road,.18));road.addColorStop(.42,rgba(s.road,.37));road.addColorStop(1,rgba(s.earth,.24));poly(g,[...upper,...lower],road);line(g,upper,rgba(s.glint,.21),1.1);line(g,run.map(p=>[p.x,p.y] as Point),rgba(s.glint,.18),.7);};
  for(let i=0;i<pts.length;i++){const air=pts[i].kind==='air';if(!air&&start<0)start=i;if((air||i===pts.length-1)&&start>=0){flush(start,air?i:i+1);start=-1;}}
  for(let i=0;i<pts.length-1;i++)if(pts[i].kind==='air'||pts[i+1].kind==='air'){
    const a=pts[i],b=pts[i+1];g.save();g.globalAlpha*=.68;g.strokeStyle=rgba(s.glint,.62);g.lineWidth=2.1;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.strokeStyle=rgba(s.water,.64);g.lineWidth=6;g.globalAlpha*=.16;g.stroke();g.restore();
  }
}
function pineBough(g:any,x:number,y:number,size:number,dir:number,color:string,glint:string,phase:number,alpha:number){
  g.save();g.globalAlpha*=alpha;const tipX=x+dir*size,tipY=y-size*.38+Math.sin(phase)*4;
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+dir*size*.24,y-size*.14,x+dir*size*.61,y-size*.21,tipX,tipY);g.strokeStyle=color;g.lineWidth=Math.max(5,size*.047);g.lineCap='round';g.stroke();
  for(let i=1;i<=7;i++){const u=i/8,bx=x+dir*size*u,by=y-size*(.09+.29*u)+Math.sin(phase+u*3)*3,spread=size*(.10+.055*Math.sin(u*5));for(const side of [-1,1]){g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+dir*size*.04+side*spread*.45,by-spread*.5,bx+dir*size*.09+side*spread,by-spread*.72);g.strokeStyle=i%3===0?glint:color;g.globalAlpha=alpha*(i%3===0?.53:.82);g.lineWidth=1.25+size*.004;g.stroke();}}
  g.restore();
}
function bambooClump(g:any,x:number,y:number,height:number,width:number,color:string,leaf:string,phase:number,alpha:number,seed:number){
  g.save();g.globalAlpha*=alpha;const stems=2+Math.floor(hash(seed*.013)*2);
  for(let i=0;i<stems;i++){const sx=x+(i-(stems-1)/2)*width*.22,lean=(i-(stems-1)/2)*width*.24+Math.sin(phase+i)*7,top=y-height*(.86+hash(i+seed)*.12);
    g.beginPath();g.moveTo(sx,y);g.quadraticCurveTo(sx+lean*.35,y-height*.48,sx+lean,top);g.strokeStyle=color;g.lineWidth=2.2+width*.008;g.stroke();
    for(let k=1;k<=5;k++){const u=k/6,ny=y-height*u,nx=sx+lean*u;line(g,[[nx-width*.06,ny],[nx+width*.06,ny+1]],rgba(leaf,.68),1.1);
      for(const side of [-1,1]){const a=nx+side*2,b=ny-height*(.045+hash(i*9+k)*.065),len=width*(.28+hash(i*15+k)*.24)*side;g.beginPath();g.moveTo(a,b+height*.045);g.quadraticCurveTo(a+len*.48,b-height*.025,a+len,b);g.strokeStyle=rgba(leaf,.76);g.lineWidth=1.45;g.stroke();g.beginPath();g.moveTo(a,b+height*.042);g.quadraticCurveTo(a+len*.54,b+height*.012,a+len*.92,b+height*.045);g.strokeStyle=rgba(color,.56);g.lineWidth=.8;g.stroke();}
    }
  }g.restore();
}
function reedPatch(g:any,x:number,y:number,scale:number,color:string,leaf:string,phase:number,alpha:number,seed:number){
  g.save();g.globalAlpha*=alpha;g.strokeStyle=color;g.lineCap='round';g.lineWidth=1.6+scale*.006;const n=7;
  for(let i=0;i<n;i++){const dx=(i-(n-1)/2)*scale*.11,h=scale*(.48+hash(i+seed*.02)*.39),lean=(i-(n-1)/2)*scale*.055+Math.sin(phase+i)*4,topX=x+dx+lean,topY=y-h;g.beginPath();g.moveTo(x+dx,y);g.quadraticCurveTo(x+dx+lean*.28,y-h*.48,topX,topY);g.stroke();
    if(i%2===0){g.beginPath();g.ellipse(topX,topY+2,2.4+scale*.006,7+scale*.014,lean*.01,0,Math.PI*2);g.fillStyle=i%3===0?leaf:color;g.fill();}
    for(let k=0;k<3;k++){const u=.42+k*.14,yy=y-h*u,xx=x+dx+lean*u,side=(k%2?1:-1),ll=scale*(.10+.035*hash(i*8+k));g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+side*ll*.5,yy-ll*.32,xx+side*ll,yy-ll*.12);g.strokeStyle=rgba(leaf,.62);g.lineWidth=1.1;g.stroke();g.strokeStyle=color;}
  }g.restore();
}
function boulder(g:any,x:number,y:number,w:number,h:number,color:string,glint:string,alpha:number,seed:number){
  const pts:Point[]=[[x-w*.57,y-h*.08],[x-w*.48,y-h*.46],[x-w*.23,y-h*.65],[x+w*.06,y-h*.92],[x+w*.39,y-h*.66],[x+w*.58,y-h*.30],[x+w*.5,y],[x-w*.38,y+2]];
  g.save();g.globalAlpha*=alpha;poly(g,pts,color,rgba(glint,.32),1.1);poly(g,[[x-w*.48,y-h*.46],[x-w*.23,y-h*.65],[x+w*.06,y-h*.92],[x+w*.04,y-h*.36],[x-w*.16,y-h*.15]],rgba(glint,.12));poly(g,[[x+w*.06,y-h*.92],[x+w*.39,y-h*.66],[x+w*.58,y-h*.30],[x+w*.04,y-h*.36]],rgba('#071e24',.25));
  for(let i=0;i<2;i++){const xx=x-w*.23+i*w*.28,yy=y-h*(.3+hash(seed+i)*.13);line(g,[[xx,yy],[xx+w*.11,yy-h*.09],[xx+w*.18,yy-h*.11]],rgba(glint,.22),.8);}
  g.restore();
}
function drawEdgeFoliage(g:any,cam:any,A:number,left:number,right:number,s:Theme){
  const layers=[
    {p:.79,spacing:360,seed:1401,opacity:.28,size:155},
    {p:.96,spacing:450,seed:2503,opacity:.51,size:225},
    {p:1.075,spacing:580,seed:3709,opacity:.80,size:305}
  ];
  for(let d=0;d<layers.length;d++){
    const layer=layers[d],origin=cam.x*layer.p,lo=left-cam.x,hi=right-cam.x,k0=Math.floor((origin+lo)/layer.spacing)-1,k1=Math.ceil((origin+hi)/layer.spacing)+1;
    for(let k=k0;k<=k1;k++){
      const seed=k*29+layer.seed,sourceX=k*layer.spacing+(hash(seed)*.64-.32)*layer.spacing,x=cam.x+(sourceX-origin);
      const surf=surfaceAt(x,A),y=(surf.kind==='air'?groundY(x,A,surf):surf.y)+40+hash(seed+4)*31;
      const screen=worldPoint(cam,x,y),scale=layer.size*(.55+hash(seed+6)*.88);
      const edge=1-smooth(50,360,Math.min(screen[0],1920-screen[0]));
      const avoid=1-smooth(1.1,1.95,cam.S),depth=smooth(725,925,screen[1])*(1-smooth(1150,1440,screen[1]));
      const mode=hash(seed+1),a=layer.opacity*(.68+.32*hash(seed+2))*edge*avoid*depth;
      if(a<.002||surf.kind==='bridge')continue;
      if(mode<.30){pineBough(g,x,y+25,scale*.96,screen[0]<960?1:-1,s.pine,s.glint,A*.38+seed*.07,a);}
      else if(mode<.53){bambooClump(g,x,y+24,scale*(.78+.24*s.bamboo),scale*.35,s.pine,s.leaf,A*.45+seed*.03,a*(.48+.5*s.bamboo),seed);}
      else if(mode<.77){reedPatch(g,x,y+18,scale*.66,s.pine,s.leaf,A*.51+seed*.02,a*(.66+.34*s.fog),seed);}
      else if(mode<.91){boulder(g,x,y+12,scale*.72,scale*.38,colorMix(s.rock,s.pine,.34),s.glint,a*.88,seed);}
      else {
        // A few larger leaves sail through the lowest corners, not the title/lyric safe area.
        const dx=screen[0]<960?1:-1;g.save();g.globalAlpha*=a*.65;g.beginPath();g.moveTo(x,y-25);g.quadraticCurveTo(x+dx*scale*.30,y-scale*.25,x+dx*scale*.54,y-scale*.16);g.quadraticCurveTo(x+dx*scale*.25,y-scale*.06,x,y-25);g.fillStyle=s.leaf;g.fill();g.strokeStyle=rgba(s.glint,.44);g.lineWidth=.8;g.stroke();line(g,[[x,y-25],[x+dx*scale*.49,y-scale*.16]],rgba(s.rock,.53),.7);g.restore();
      }
    }
  }
}

/** Draw the continuous film landscape. The film renderer calls both passes in screen space;
 * own the same world transform as cameraWorld so this API works directly with filmCamera(). */
export function drawFilmLandscape(g:any,A:number,cam:any,assets:any,pass:0|1):void{
  if(pass!==0&&pass!==1)return;
  const s=themeAt(A,assets),half=1430/Math.max(.6,cam.S),left=cam.x-half,right=cam.x+half;
  g.save();g.translate(960,540);g.rotate(cam.tilt);g.scale(cam.S,cam.S);g.translate(-cam.x,-cam.y);
  if(pass===0){
    paintSky(g,cam,left,right,s,A);
    const farGrad=g.createLinearGradient(0,470,0,1160);farGrad.addColorStop(0,rgba(s.far,.92));farGrad.addColorStop(.54,rgba(s.farShade,.94));farGrad.addColorStop(1,rgba(s.rock,.92));
    ridge(g,cam,left-260,right+260,.16,844,245+65*s.rugged,42,farGrad,s,151,.91,rgba(s.horizon,.21));
    // The hand-painted ink ridges are composed above the source far plate.
    const midGrad=g.createLinearGradient(0,540,0,1240);midGrad.addColorStop(0,rgba(s.mid,.88));midGrad.addColorStop(.42,rgba(s.farShade,.95));midGrad.addColorStop(1,rgba(s.rock,.98));
    ridge(g,cam,left-220,right+220,.47,898,260+124*s.rugged-45*s.open,28,midGrad,s,431,.91,rgba(s.glint,.13));
    // Relief shadows now belong to the ridge silhouette in film-ink.
    const nearGrad=g.createLinearGradient(0,730,0,1330);nearGrad.addColorStop(0,rgba(s.rock,.20));nearGrad.addColorStop(.34,rgba(s.rock,.45));nearGrad.addColorStop(1,rgba(s.earth,.74));
    ridge(g,cam,left-120,right+120,.72,966,110+56*s.rugged,46,nearGrad,s,883,.79);
    paintWater(g,cam,left,right,s);
    paintDistantLandmarks(g,cam,left,right,s,A);
    paintRoad(g,cam,A,left-100,right+100,s);
  }else{
    drawEdgeFoliage(g,cam,A,left,right,s);
  }
  g.restore();
}
