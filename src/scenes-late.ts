import { svg, path, rect, ellipse, line, group, linear, radial, rand, type SceneArt as BaseSceneArt, type Palette } from './art';
import { SCENE_SURFACES, surfaceLocal, surfacePathLocal, surfaceRibbonLocal } from './stage-surfaces';
type SceneArt = BaseSceneArt & {occlusion?:string};

/* Original late-cycle paintings. All coordinates are stage pixels; all three
   parallax plates carry their own paint definitions. No assets from src/. */
type Paint = Palette & { horizon:string; water:string; stone:string; roof:string; gold:string };
const L=(name:string,s:string)=>group(s,'',`data-layer="${name}"`);
const G=(s:string,x:number,y:number,k=1,a=0)=>group(s,`translate(${x} ${y}) rotate(${a}) scale(${k})`);
const p=path, e=ellipse, r=rect, ln=line;
const n=(x:number)=>Math.round(x*10)/10;
const rep=(count:number,f:(i:number)=>string)=>Array.from({length:count},(_,i)=>f(i)).join('');
const fill=(id:string)=>`url(#${id})`;
function paints(id:string,c:Paint){
  return linear(id+'sky',[[0,c.sky],[.28,c.sky],[.91,c.horizon],[1,c.horizon]],0,0,0,1)
    +linear(id+'water',[c.water,c.sky,c.water],0,0,0,1)
    +linear(id+'stone',[c.light,c.stone,c.ink],0,0,1,1)
    +linear(id+'wall',[c.light,c.stone],0,0,1,1)+linear(id+'window',['#f1d6aa','#d09c65','#8c7452'],0,0,0,1)+radial(id+'rock',[c.light,c.stone,c.ink],.2,.18,.9)
    +linear(id+'roof',[c.roof,c.ink],0,0,0,1)
    +linear(id+'gold',['#f4dd9c',c.gold,'#785b3d'],0,0,1,1)
    +linear(id+'metal',['#d2dfd7','#789c9e','#283f4b','#86aaab'],0,0,1,1)
    +linear(id+'road',[c.stone,c.ink],0,0,0,1)
    +linear(id+'sail',['#f6edd3','#b7d2cd','#4e7e95'],0,0,1,1)
    +linear(id+'felt',['#e8d6ac','#9f9e7c','#4c6461'],0,0,0,1)
    +linear(id+'glass',[c.sky,'#92afb0','#42636d'],0,0,1,0)
    +radial(id+'moon',['#fff3d4','#e2d5ad','#a5b7aa'],.32,.22,.85)+radial(id+'sun',['#ffe9b8','#edb482','#c98769'],.36,.32,.9)
    +`<radialGradient id="${id}halo"><stop stop-color="${c.light}" stop-opacity=".22"/><stop offset=".44" stop-color="${c.light}" stop-opacity=".09"/><stop offset="1" stop-color="${c.light}" stop-opacity="0"/></radialGradient>`
    +`<radialGradient id="${id}lamp"><stop stop-color="#fff1c2" stop-opacity=".5"/><stop offset=".3" stop-color="#f5bd72" stop-opacity=".18"/><stop offset="1" stop-color="#e7a661" stop-opacity="0"/></radialGradient>`
    +`<linearGradient id="${id}mist" x2="0" y2="1"><stop stop-color="${c.light}" stop-opacity="0"/><stop offset=".62" stop-color="${c.light}" stop-opacity=".12"/><stop offset="1" stop-color="${c.light}" stop-opacity="0"/></linearGradient>`
    +`<g id="${id}lantern">${e(0,0,35,40,fill(id+'lamp'))+p('M-12 -15Q0 -21 12 -15L14 10Q0 20 -14 10Z',fill(id+'gold'))+rep(5,i=>p(`M${(i-2)*5} -16Q${(i-2)*7} 0 ${(i-2)*5} 14`,'none','#9b693b',.75))+r(-12,-18,24,3,'#5c5140')+r(-13,12,26,3,'#5c5140')+ln(0,15,0,24,'#d2a660',1)+ln(0,-18,0,-29,'#a99566',1)}</g>`;
}
function plate(id:string,c:Paint,s:string){return svg(group(s,'','stroke-linejoin="round" stroke-linecap="round"'),paints(id,c)).replace(/-?\d+\.\d{3,}/g,v=>String(Number(Number(v).toFixed(2)))).replace(/ stroke="none"| stroke-width="1"| rx="0"/g,'').replace(/<path\b[^>]*>/g,tag=>tag.replace(/ stroke-linejoin="round"| stroke-linecap="round"/g,''));}
function moon(id:string,x:number,y:number,rr:number){return e(x,y,rr*3.6,rr*3.6,fill(id+'halo'))+e(x,y,rr,rr,fill(id+'moon'))+group(p(`M${x-rr*.7} ${y-rr*.38}q${rr*.54} ${-rr*.33} ${rr*.93} ${rr*.08}q${rr*.3} ${rr*.27} ${-rr*.16} ${rr*.58}q${-rr*.55} ${rr*.2} ${-rr*.7} ${-rr*.28}Z`,'#b0b6a0')+e(x+rr*.4,y-rr*.35,rr*.12,rr*.08,'#bcc3aa')+e(x-rr*.24,y+rr*.45,rr*.2,rr*.07,'#a4b6a7'),'','opacity=".13"');}
function stars(seed:number,count:number,ymax:number,color='#ebe5cd'){
 const rng=rand(seed);let s='';for(let i=0;i<count;i++){const x=n(rng()*1920),y=n(25+rng()*ymax),z=n(.55+rng()*1.3);s+=e(x,y,z,z,color);if(i%29===0)s+=ln(x-5,y,x+5,y,color,.6,.5)+ln(x,y-5,x,y+5,color,.6,.5);}return group(s,'','opacity=".55"');
}
function cloud(x:number,y:number,w:number,c:string,o=.22){let s=p(`M${x} ${y}c${w*.11} -7 ${w*.18} -31 ${w*.31} -21c${w*.12} -30 ${w*.3} -24 ${w*.35} -5c${w*.16} -8 ${w*.18} 14 ${w*.34} 17c${-w*.28} 15 ${-w*.67} 19 ${-w} 9Z`,c);s+=rep(5,i=>p(`M${x+w*(.03+i*.13)} ${y-3-i*2}q${w*.11} ${-13-i*2} ${w*.23} -4t${w*.15} 0`,'none',c,.7));s+=p(`M${x+w*.14} ${y+8}q${w*.28} -6 ${w*.65} -2M${x+w*.36} ${y-29}q${w*.1} -13 ${w*.24} 2`,'none',c,1.2);return group(s,'',`opacity="${o}"`);}
function ripple(seed:number,y0:number,y1:number,color:string,count=90){const rnd=rand(seed);return group(rep(count,()=>{const x=n(rnd()*1960-20),y=n(y0+rnd()*(y1-y0)),w=n((10+rnd()*80)*(1+(y-y0)/450));return p(`M${x} ${y}q${w*.35} -2 ${w} 0`,'none',color,.5+rnd()*1.2)}),'','opacity=".24"');}
function reflection(seed:number,x:number,y:number,h:number,w:number,c:string){const rnd=rand(seed);return group(rep(Math.ceil(h/6),i=>{const yy=y+i*6,rw=w*(.3+rnd()*.65)*(1+i*.035);return ln(n(x-rw/2+(rnd()-.5)*12),yy,n(x+rw/2),yy,c,1+rnd()*2,.25+rnd()*.3)}),'','opacity=".5"');}
function cliffs(id:string,d:string,facets:Array<[string,string]>,ridges:string[]){return p(d,fill(id+'stone'))+facets.map(([dd,c])=>p(dd,c)).join('')+ridges.map(dd=>p(dd,'none','#b2c0aa',1)).join('');}
function tiles(id:string,x:number,y:number,w:number,h:number){
 let s=p(`M${x-w*.58} ${y+h*.83}Q${x-w*.38} ${y+h*.65} ${x-w*.29} ${y+h*.1}Q${x} ${y+h*.22} ${x+w*.29} ${y+h*.1}Q${x+w*.39} ${y+h*.66} ${x+w*.58} ${y+h*.83}Q${x} ${y+h*1.04} ${x-w*.58} ${y+h*.83}Z`,fill(id+'roof'));
 s+=p(`M${x-w*.58} ${y+h*.83}Q${x} ${y+h*1.08} ${x+w*.58} ${y+h*.83}l-1 10Q${x} ${y+h*1.2} ${x-w*.58} ${y+h*.83+10}Z`,'#193936');
 s+=rep(31,i=>{const u=i/30-.5;return p(`M${n(x+u*w*.56)} ${n(y+h*.16)}Q${n(x+u*w*.66)} ${n(y+h*.64)} ${n(x+u*w*1.13)} ${n(y+h*(.97-Math.abs(u)*.28))}`,'none','#a3b3a0',.75)});
 s+=rep(4,j=>p(`M${x-w*(.3+j*.065)} ${y+h*(.26+j*.18)}Q${x} ${y+h*(.41+j*.18)} ${x+w*(.3+j*.065)} ${y+h*(.26+j*.18)}`,'none','#819c91',.7));
 s+=p(`M${x-w*.58} ${y+h*.8}Q${x-w*.6} ${y+h*.64} ${x-w*.63} ${y+h*.65}M${x+w*.58} ${y+h*.8}Q${x+w*.6} ${y+h*.64} ${x+w*.63} ${y+h*.65}M${x-w*.3} ${y+h*.1}Q${x} ${y+h*.25} ${x+w*.3} ${y+h*.1}`,'none',fill(id+'gold'),2.4);
 return s;
}
function lattice(x:number,y:number,w:number,h:number,c:string,lit:string){let s=r(x,y,w,h,lit,1)+r(x+3,y+3,w-6,h-6,'none');s+=rep(5,i=>ln(x+i*w/4,y,x+i*w/4,y+h,c,1));s+=rep(7,i=>ln(x,y+i*h/6,x+w,y+i*h/6,c,1));s+=p(`M${x+w*.25} ${y+h*.15}l${w*.25} ${h*.15}l${-w*.25} ${h*.15}l${-w*.25} ${-h*.15}ZM${x+w*.75} ${y+h*.5}l${w*.25} ${h*.15}l${-w*.25} ${h*.15}l${-w*.25} ${-h*.15}Z`,'none',c,1.5);return s;}
function pavilion(id:string,x:number,base:number,w:number,h:number,levels=1){let s=p(`M${x-w*.57} ${base}h${w*1.14}l${w*.1} 14h${-w*1.34}Z`,'#6a7f77')+ln(x-w*.64,base+14,x+w*.64,base+14,'#c2c0a4',1.5);for(let k=0;k<levels;k++){const ww=w*(1-k*.16),yy=base-k*h*.63; s+=p(`M${x-ww*.43} ${yy}v${-h*.62}h${ww*.86}v${h*.62}Z`,fill(id+'wall'))+p(`M${x+ww*.43} ${yy}l${ww*.12} -11v${-h*.54}l${-ww*.12} -3Z`,'#31545a');s+=rep(5,i=>{const xx=x-ww*.36+i*ww*.18;return lattice(xx,yy-h*.51,ww*.12,h*.38,'#496f6a',i%2? '#cfb884':'#869e8d')});s+=rep(6,i=>{const xx=x-ww*.46+i*ww*.184;return r(xx-2,yy-h*.6,4,h*.6,'#745442')+r(xx-4,yy-8,8,8,'#ad9770')});s+=r(x-ww*.46,yy-h*.62,ww*.92,8,'#85755a')+tiles(id,x,yy-h*.98,ww*1.1,h*.48)+ln(x-ww*.5,yy-h*.05,x+ww*.5,yy-h*.05,'#af9470',2);s+=rep(7,j=>{const xx=x-ww*.42+j*ww*.14,yyy=yy-h*.52;return G(p('M-5 0v-9h-7v-5h24v5h-7v9Z','#8b7855','#426259',.6)+p('M-11 -15q11 6 22 0','none','#d0ba82',1),xx,yyy,ww/260)});s+=p(`M${x-ww*.41} ${yy-h*.075}h${ww*.82}M${x-ww*.41} ${yy-h*.12}h${ww*.82}`,'none','#c1aa7a',.7); }return s;}
function lantern(id:string,x:number,y:number,k=1){return G(`<use href="#${id}lantern"/>`,x,y,k);}
function person(x:number,y:number,k=1,c='#183c40',item:'none'|'umbrella'|'pole'='none'){let s=e(0,-31,4,5,c)+p('M-4 -25Q-8 -17 -7 -8L-3 -7L-4 0H-1L2 -12L5 0H8L5 -22Z',c)+p('M-5 -22l-7 13m15 -13l7 10','none',c,2);if(item==='pole')s+=ln(11,-52,11,0,'#af9a73',1.5)+p('M10 -48l17 2l-3 10l-14 -3Z','#b27b4c');if(item==='umbrella')s+=ln(9,-42,9,-13,c,1)+p('M-15 -42Q7 -66 31 -42Q22 -48 16 -42Q8 -48 1 -42Q-7 -47 -15 -42Z','#bd9073',c,.8);return G(s,x,y,k);}
function skiff(id:string,x:number,y:number,k=1,canopy=false){let s=p('M-81 -12Q-2 10 89 -17L66 11Q-10 28 -64 5Z',fill(id+'roof'),'#9e9e7c',1)+p('M-72 -5Q-3 14 73 -8M-57 4Q2 18 62 2','none','#9a8061',1.4)+ln(-73,-11,78,-14,'#dcc396',2)+rep(7,i=>ln(-43+i*15,-9,-40+i*15,7,'#657466',1));if(canopy)s+=p('M-36 -12Q-35 -63 5 -66Q38 -63 40 -14Z','#b3a989','#505e54',1)+rep(9,i=>p(`M${-35+i*9} -12Q${-35+i*9} ${-66+Math.abs(i-4)*5} ${-27+i*8} ${-65+Math.abs(i-4)*6}`,'none','#687b70',1.2));s+=person(-48,-8,.7)+ln(-48,-30,-105,28,'#b2a683',2);return G(s,x,y,k);}
function needles(x:number,y:number,w:number,c:string,seed=1){const rng=rand(seed);let s='';for(let i=0;i<18;i++){const xx=x+(rng()-.5)*w,yy=y+(rng()-.5)*w*.18;s+=p(`M${n(xx)} ${n(yy)}q${-w*.06} ${-w*.08} ${-w*.12} ${-w*.02}q${w*.01} ${-w*.12} ${w*.1} ${-w*.1}q${w*.07} ${-w*.07} ${w*.12} 0l${w*.12} ${w*.1}Z`,c);}return s;}
function pine(x:number,y:number,k:number,id:string){let s=p('M-9 0Q-3 -60 -22 -103Q-5 -142 -25 -185Q-17 -217 -5 -233Q-9 -192 5 -162Q-10 -109 8 -74L15 0Z',fill(id+'stone'))+p('M-2 -75Q-42 -127 -107 -126L-109 -133Q-54 -142 -14 -118M-9 -146Q35 -187 91 -178L99 -183Q45 -193 -9 -165M-16 -189Q-50 -212 -80 -205L-81 -211Q-52 -223 -18 -202','#4c6358')+p('M2 -3Q-9 -60 -13 -109M-17 -127Q-1 -168 -17 -202','none','#bbbc93',1);s+=needles(-84,-139,137,'#173c40',12)+needles(68,-191,142,'#244c49',17)+needles(-55,-219,103,'#2f5750',34)+needles(-7,-247,89,'#42665a',9)+needles(-93,-143,100,'#527866',14);return G(s,x,y,k);}
function grasses(seed:number,y:number,c:string,count=100,side=false){const rnd=rand(seed);let s='';for(let i=0;i<count;i++){const x=side?(i%2?rnd()*280:1640+rnd()*280):rnd()*1920,yy=y+rnd()*120,h=12+rnd()*52; s+=p(`M${n(x)} ${n(yy)}q${n(-8-rnd()*15)} ${n(-h*.8)} ${n(-16-rnd()*12)} ${n(-h)}q17 12 20 ${n(h*.8)}q3 ${n(-h*.7)} 22 ${n(-h*.9)}q-10 18 -15 ${n(h)}Z`,c);}return s;}
function pebbles(seed:number,y0:number,c:string,count=42){const rnd=rand(seed);return rep(count,()=>{const x=rnd()*1920,y=y0+rnd()*(1080-y0),w=3+rnd()*16;return p(`M${n(x-w)} ${n(y)}l${n(w*.5)} ${n(-w*.5)}l${n(w)} 1l${n(w*.6)} ${n(w*.6)}l${-w} ${n(w*.25)}Z`,c)});}
function sky(id:string,c:Paint,extras:string){return L('opaque-sky',r(0,0,1920,1080,fill(id+'sky')))+extras;}
/** Move complete named groups, including nested definitions. Road paint is now
 * fixed-space mid; foreground solids are stable occlusion. Never duplicate it. */
function takeLayers(source:string,names:readonly string[]){let rest=source,moved='';for(const name of names){const marker=`<g data-layer="${name}">`,start=rest.indexOf(marker);if(start<0)throw new Error(`Missing structural layer: ${name}`);const tokens=/<g\b[^>]*>|<\/g>/g;tokens.lastIndex=start;let depth=0,end=-1;for(let m; (m=tokens.exec(rest));){depth+=m[0].startsWith('</')?-1:1;if(depth===0){end=tokens.lastIndex;break;}}if(end<0)throw new Error(`Unclosed layer: ${name}`);moved+=rest.slice(start,end);rest=rest.slice(0,start)+rest.slice(end);}return {rest,moved};}
const ROAD_LAYERS:Record<string,string[]>={yuan:['riding-trail','trail-ruts'],ming:['promenade-stone','ceramic-pavement'],qing:['stone-walkway','walkway-inlay'],rep:['rain-polished-road','cobblestone-perspective','tram-rails','window-reflections'],modern:['road-and-kerb','road-inlaid-stone'],today:['basalt-walk','curving-boardwalk-seams','recessed-floor-lights'],epi:['pilgrim-path','curving-stone-rim','path-inlay']};
function contactRoad(key:string,c:Paint){
 const spec=SCENE_SURFACES[key];
 if(key==='epi'){
  let s=p(surfaceRibbonLocal(key,0,901,19,19),fill('le'+'road'),'#a9b499',1.3)+p(surfaceRibbonLocal(key,1419,1920,18,18),fill('le'+'road'),'#a9b499',1.3);
  s+=p(surfacePathLocal(key,720,901,20),'none','#527b6d',7)+p(surfacePathLocal(key,1419,1920,20),'none','#527b6d',7);
  return L('epi-connected-bank-approaches',s);
 }
 if(key==='today'){
  let s=p(surfaceRibbonLocal(key,0,410,22,22),'#547a83')+p(surfaceRibbonLocal(key,1750,1920,22,22),'#547a83');
  s+=group(p(surfacePathLocal(key,410,1750,21),'none','#315e73',12)+p(surfacePathLocal(key,410,1750,17),'none','#9fc4cb',2.3)+p(surfacePathLocal(key,410,1750,23),'none','#648f9f',1),'','opacity=".76"');
  for(const x of [410,1750]){const y=surfaceLocal(key,x).y;s+=e(x,y+12,26,5,'#406b77','#aac9c6',1.3)+ln(x-18,y+12,x+18,y+12,'#d0dfce',1.5);}
  return L('foreground-magnetic-guide',s);
 }
 let s=group(p(surfaceRibbonLocal(key,0,1920,spec.roadHalfWidth,spec.roadHalfWidth),c.stone),'','opacity=".33"');
 s+=group(p(surfacePathLocal(key,0,1920,-spec.roadHalfWidth),'none',c.light,.85)+p(surfacePathLocal(key,0,1920,spec.roadHalfWidth),'none',c.ink,.85),'','opacity=".25"');
 return L(key+'-contact-road',s);
}
function stagePlates(key:string,id:string,c:Paint,far:string,mid:string,near:string,caption:string,front=''):SceneArt{
 const ground=takeLayers(near,ROAD_LAYERS[key]);
 let occlusion=front,remaining=ground.rest;
 if(key==='ming'){const wharf=takeLayers(remaining,['wooden-wharf','foreground-boat']);occlusion+=wharf.moved;remaining=wharf.rest;}
 if(key==='rep'){
  const curbs=takeLayers(remaining,['curbs-and-drain']);remaining=curbs.rest;
  // The path crosses both curb returns. Open actual smooth curb ramps in the
  // masonry rather than putting an invisible collision line through the kerb.
  occlusion+=`<defs><mask id="lr-curb-ramps"><rect width="1920" height="1080" fill="white"/>${p(surfaceRibbonLocal('rep',0,1920,22,22),'black')}</mask></defs>`+group(curbs.moved,'','mask="url(#lr-curb-ramps)"');
 }
 return {id:key,palette:c,far:plate(id,c,far),mid:plate(id,c,mid+ground.moved+contactRoad(key,c)),near:plate(id,c,remaining),...(occlusion?{occlusion:plate(id,c,occlusion)}:{}),caption};
}
function commonRoad(id:string,c:Paint,shape:string){return p(shape,fill(id+'road'))+p('M-80 865Q350 819 772 862Q1260 905 2000 829','none',c.light,.8);}

// Hand-shaped, weathered mountain masses. Contours and mineral seams follow the
// terrain, and are clipped locally rather than scattered over the composition.
function etchedMountain(id:string,key:string,x:number,y:number,w:number,h:number,body:string,lit:string,seed:number){
 const rng=rand(seed),cid=id+key;
 const d=`M${-w*.63} ${h}Q${-w*.57} ${h*.82} ${-w*.44} ${h*.79}L${-w*.4} ${h*.68}Q${-w*.44} ${h*.57} ${-w*.3} ${h*.55}L${-w*.25} ${h*.38}Q${-w*.27} ${h*.29} ${-w*.15} ${h*.27}Q${-w*.1} ${h*.13} ${-w*.07} ${h*.07}L0 0Q${w*.06} ${-h*.015} ${w*.08} ${h*.04}L${w*.15} ${h*.08}Q${w*.15} ${h*.2} ${w*.22} ${h*.23}L${w*.23} ${h*.37}Q${w*.35} ${h*.43} ${w*.32} ${h*.54}L${w*.41} ${h*.62}Q${w*.38} ${h*.71} ${w*.52} ${h*.82}L${w*.64} ${h}Z`;
 let s=`<defs><clipPath id="${cid}">${p(d,'#fff')}</clipPath>${linear(cid+'paint',[lit,body,body],0,0,1,1)}</defs>`+p(d,fill(cid+'paint'));
 let interior=p(`M0 0Q${-w*.02} ${h*.25} ${-w*.11} ${h*.43}Q${-w*.02} ${h*.57} ${-w*.2} ${h*.77}L${-w*.12} ${h}H${w*.7}V0Z`,body);
 interior+=group(p(`M${-w*.07} ${h*.07}Q${-w*.09} ${h*.3} ${-w*.22} ${h*.49}L${-w*.18} ${h*.53}Q${-w*.21} ${h*.74} ${-w*.4} ${h*.94}L${-w*.29} ${h}Q${-w*.11} ${h*.73} ${-w*.08} ${h*.5}Q${w*.02} ${h*.25} 0 0Z`,lit),'','opacity=".62"');
 interior+=group(rep(27,i=>{const t=i/26,xx=-w*.38+t*w*.77,yy=h*(.12+rng()*.32),bend=(rng()-.5)*w*.14;return p(`M${xx} ${yy}q${bend} ${h*.18} ${bend-w*.035} ${h*.27}t${-w*.025} ${h*.17}l${-w*.08} ${h*.22}`,'none',i%3?lit:body,i%7===0?1.8:.65)}),'','opacity=".48"');
 interior+=group(rep(9,i=>{const xx=-w*.37+i*w*.087,yy=h*(.35+rng()*.3);return p(`M${xx} ${yy}q${w*.05} ${h*.1} ${-w*.02} ${h*.21}l${-w*.1} ${h*.22}l${w*.06} ${-h*.28}Z`,i%2?body:lit)}),'','opacity=".32"');
 interior+=rep(25,i=>{const yy=h*(.38+rng()*.58),xx=(rng()-.5)*w*.9;return p(`M${xx} ${yy}l${w*.035} ${-h*.012}l${w*.08} ${h*.004}l${w*.025} ${h*.016}`,'none',lit,.8)});
 interior+=rep(32,i=>{const xx=(rng()-.5)*w,yy=h*(.61+rng()*.37);return p(`M${xx} ${yy}q-5 -7 -9 0q4 -11 9 -6q8 -6 12 4Z`,body)});
 s+=group(interior,'',`clip-path="url(#${cid})" opacity=".58"`);return G(s,x,y);
}
function mistRibbon(x:number,y:number,w:number,id:string,k=1){return G(p(`M0 0Q${w*.23} -30 ${w*.53} -4Q${w*.8} 17 ${w} -20V82Q${w*.64} 43 ${w*.35} 65T0 71Z`,fill(id+'mist')),x,y,k);}
function porcelainMedallion(){let s=e(0,0,57,57,'none','#42758b',1.3)+e(0,0,52,52,'none','#42758b',.7);s+=rep(8,i=>group(p('M0 -4Q-23 -17 -17 -34Q-5 -41 0 -12Q5 -41 17 -34Q23 -17 0 -4Z','#6e9daa','#42758b',.8)+p('M0 -12Q-11 -26 -15 -31M0 -12Q11 -26 15 -31','none','#a8c3bc',.8),`rotate(${i*45})`));s+=e(0,0,10,10,'#abc9c0','#42758b',1)+rep(6,i=>group(p('M0 -54Q-11 -78 -32 -68Q-48 -59 -38 -49Q-26 -44 -25 -58Q-32 -63 -36 -56M-26 -68Q-34 -87 -47 -81Q-39 -65 -26 -68M-32 -68Q-58 -68 -58 -53Q-39 -52 -32 -68','none','#42758b',1.4),`rotate(${i*60})`));return s;}
function droopingWillow(){let s=p('M-30 436Q70 400 162 325Q126 382 64 410L-23 463Z','#3f6252')+p('M-19 431Q83 400 157 332','none','#b0b791',1.3);for(let i=0;i<11;i++){const x=-15+i*19,y=418-i*8,h=121+(i*41%197),dx=20+(i%3)*11;let a=p(`M${x} ${y}Q${x+dx+35} ${y+h*.37} ${x+dx} ${y+h}`,'none','#8ca987',1.1);for(let j=1;j<16;j++){const t=j/16,xx=x+(dx+22)*Math.sin(t*1.6),yy=y+t*h,side=j%2?1:-1;a+=p(`M${xx} ${yy}q${side*18} 2 ${side*15} 23q${-side*11} -8 ${-side*15} -23Z`,j%3?'#72997b':'#a1b28a')}s+=a;}return s;}


function cloudBank(x:number,y:number,w:number,h:number,c:string,o=.24){let s=p(`M0 0Q${w*.04} ${-h*.22} ${w*.11} ${-h*.18}Q${w*.08} ${-h*.66} ${w*.18} ${-h*.64}Q${w*.22} ${-h} ${w*.32} ${-h*.78}Q${w*.42} ${-h*1.3} ${w*.53} ${-h*.78}Q${w*.61} ${-h*.84} ${w*.66} ${-h*.43}Q${w*.81} ${-h*.6} ${w*.87} ${-h*.15}Q${w*.95} ${-h*.22} ${w} 0Q${w*.7} ${h*.1} ${w*.5} ${h*.08}T0 0Z`,c);s+=group(p(`M${w*.1} ${-h*.13}Q${w*.3} ${-h*.28} ${w*.43} ${-h*.03}Q${w*.61} ${-h*.25} ${w*.89} ${-h*.06}L${w*.76} ${h*.06}H${w*.23}Z`,c),'','opacity=".4"');s+=rep(5,i=>p(`M${w*(.12+i*.13)} ${-h*(.24+Math.sin(i)*.13)}q${w*.08} ${-h*.16} ${w*.17} ${h*.03}`,'none',c,.8));return group(G(s,x,y),'',`opacity="${o}"`);}
function urbanDistance(id:string){let s='';const blocks=[[520,749,110,140],[651,755,88,185],[762,755,123,128],[906,757,108,166],[1033,755,95,123],[1154,756,127,190],[1320,758,121,119]];for(const [x,y,w,h] of blocks){s+=p(`M${x} ${y}V${y-h}L${x+w*.4} ${y-h-29}L${x+w} ${y-h+4}V${y}Z`,'#3c5d65')+p(`M${x+w*.7} ${y-h-12}L${x+w} ${y-h+4}V${y}H${x+w*.7}Z`,'#2b4d5b')+p(`M${x-8} ${y-h}L${x+w*.4} ${y-h-32}L${x+w+6} ${y-h+3}`,'none','#668278',1);s+=rep(3,j=>rep(4,i=>{const xx=x+10+i*w*.18,yy=y-h+29+j*(h-38)/3;return p(`M${xx} ${yy+17}v-12q4 -9 9 0v12Z`,(i+j)%5===0?'#a59b75':'#527477')+ln(xx,yy+8,xx+9,yy+8,'#294c56',.6)}));s+=ln(x,y-17,x+w*.7,y-17,'#688578',1)+p(`M${x+w*.13} ${y-h-9}v-34h9v28Z`,'#45666a');}return s;}
function dressedStone(id:string,key:string,seed:number,shape:string,y0:number,base:string,edge:string){
 const rng=rand(seed),cid=id+key;let stones='';
 for(let j=0;j<8;j++){const y=y0+Math.pow(j,1.45)*10,h=(Math.pow(j+1,1.45)-Math.pow(j,1.45))*10-3;let x=-150+(j%2)*(71+j*10);while(x<2030){const w=(98+rng()*110)*(.55+j*.15);stones+=p(`M${x+3} ${y+2}L${x+w-3} ${y+2}L${x+w-1} ${y+h-2}L${x+w-3} ${y+h}H${x+2}L${x} ${y+h-3}Z`,base,edge,.35)+p(`M${x+7} ${y+3}l${w*.3} 0M${x+w-15} ${y+h-1}l-11 0`,'none',edge,.5);x+=w+4;}}
 return `<defs><clipPath id="${cid}">${p(shape,'#fff')}</clipPath></defs>`+group(stones,'',`clip-path="url(#${cid})" opacity=".15"`);
}
function brocadeSaddle(id:string){let s=e(0,11,115,20,'#3b5043')+p('M-104 -16L-82 -92L64 -100L102 -32L65 9L-84 19Z','#a98e60','#e4c995',1.5)+p('M-90 -14L-73 -82L57 -89L86 -34L59 -3L-75 9Z','#795d43');s+=rep(12,i=>{const xx=-73+i*12;return p(`M${xx} -77l7 12l-7 12l-7 -12ZM${xx} -46l7 12l-7 12l-7 -12Z`,'none','#b79159',1)});s+=p('M-72 -60Q-80 -96 -58 -108Q-35 -88 -31 -67Q8 -60 40 -77Q42 -118 64 -116Q88 -92 67 -65L55 -30Q-8 -14 -61 -32Z',fill(id+'gold'),'#654e36',2)+p('M-61 -79Q-15 -33 56 -64L55 -35Q-2 -19 -61 -38Z','#9c623f')+p('M-58 -75Q-13 -43 52 -65M-58 -38Q-5 -24 50 -38','none','#d7b87a',1.5)+rep(16,i=>e(-52+i*6.5,-37+Math.sin(i/15*Math.PI)*8,1.3,1.3,'#e3c688'))+p('M-45 -38Q-73 10 -40 30Q-13 37 -20 -8M39 -42Q60 -12 34 24Q12 25 18 3','none','#d0b77b',4)+p('M-43 4q-17 7 -13 21h29q2 -12 -16 -21M32 0q-16 5 -13 18h26q3 -10 -13 -18','none','#6b5840',3)+G(porcelainMedallion(),-5,-49,.28);return s;}
function ironBench(id:string){let s='';for(let i=0;i<5;i++)s+=p(`M-104 ${-52+i*8}L107 ${-61+i*8}L110 ${-55+i*8}L-105 ${-46+i*8}Z`,fill(id+'gold'));s+=p('M-91 -56V17M91 -64V9M-109 -9Q-145 -60 -110 -68Q-81 -67 -94 -44Q-103 -35 -113 -46M108 -17Q144 -68 111 -76Q83 -76 94 -52Q105 -43 116 -54M-91 17l-16 9M91 9l17 9','none',fill(id+'metal'),4)+p('M-98 -11L112 -20L123 -9L-109 2Z','#9c8e70','#c4b895',1)+rep(8,i=>ln(-95+i*28,-10,-85+i*28,0,'#5d715f',1));return s;}

function yuan():SceneArt{
 const id='ly',c:Paint={sky:'#999c8c',horizon:'#ebc698',ink:'#354f47',light:'#f2dbac',accent:'#b87e4f',water:'#667a66',stone:'#a39869',roof:'#677057',gold:'#c39756'};
 const far=sky(id,c,L('sun-and-high-cloud',e(397,275,395,300,fill(id+'halo'))+e(397,275,61,61,fill(id+'sun'))+cloud(1080,207,910,'#f1d8b1',.31)+cloud(80,315,810,'#e6cfaa',.37)+group(p('M-40 333Q448 242 913 300T1940 262','none','#c1c5a9',.65),'','opacity=".25"')))
 +L('gold-cloud-banks',cloudBank(-140,371,1130,109,'#f5d9aa',.33)+cloudBank(1309,371,809,118,'#d8bf96',.24))
 +L('altai-distant-ridges',etchedMountain(id,'a1',246,397,650,313,'#6d8c7c','#c1b99b',17)+etchedMountain(id,'a2',680,364,570,347,'#658575','#b8b498',22)+etchedMountain(id,'a3',1426,180,730,480,'#537a72','#c9c5a5',39)+etchedMountain(id,'a4',1840,327,520,369,'#446e67','#a4b095',47))
 +L('mountain-strata',p('M1376 218L1426 180Q1460 174 1484 199L1535 219L1542 288L1482 246L1450 275L1427 232L1401 272L1364 301Z','#d9d4b5')+p('M1401 272L1427 232L1422 291L1380 354L1343 372Z','#8fa291')+mistRibbon(820,514,1100,id)+mistRibbon(-90,603,990,id))
 +L('distant-grass-waves',p('M-100 661Q250 513 593 583Q870 668 1220 518Q1600 422 2020 601V1080H-100Z','#798467')+p('M-100 710Q320 556 690 678Q1011 741 1339 607Q1649 553 2020 675V1080H-100Z','#9c9b66')+p('M-100 764Q332 682 719 719T1478 677T2020 754V1080H-100Z','#c3ad70')+p('M-100 838Q320 751 744 786Q1130 812 1520 739Q1790 715 2020 771V1080H-100Z','#96865a'))
 +L('wind-shadow',p('M-40 710Q310 625 605 681Q250 687 -40 742ZM826 731Q1363 542 1960 668Q1358 633 1094 748Z','#456c5e')+p('M-30 801Q381 749 615 773M1004 764Q1460 644 1980 724','none','#c2bc7d',2))+L('wind-combed-meadow',group(rep(175,i=>{const rng=rand(460+i),x=rng()*1920,y=740+rng()*98;return p(`M${x} ${y}q-7 -6 -16 -5M${x+3} ${y+1}q-5 -4 -9 -4`,'none',i%3?'#cbb579':'#e2c58a',.7)}),'','opacity=".55"'));
 function tent(x:number,y:number,k:number){let s=p('M-160 -13L-158 -125Q-118 -174 0 -220Q119 -176 158 -125L162 -13Q11 18 -160 -13Z',fill(id+'felt'))+p('M0 -220Q84 -182 158 -125L162 -13Q94 9 57 5L53 -129Z','#6d826f')+p('M-158 -125Q0 -85 158 -125M-160 -111Q0 -70 158 -111M-161 -31Q0 -3 160 -31','none','#785f49',6)+p('M-158 -128Q-90 -177 0 -220Q78 -184 156 -128','none','#e7d3a9',2);s+=rep(13,i=>{const u=(i-6)/6;return p(`M${u*12} -213Q${u*90} -160 ${u*150} -122L${u*155} -25`,'none','#b0a582',1.2)});s+=rep(19,i=>p(`M${-144+i*16} -108l8 9l8 -7M${-146+i*16} -33l8 8l8 -6`,'none','#c4a779',1));s+=rep(15,i=>{const x=-139+i*19;return p(`M${x} -103v-8h8v8h-4v-4h-9M${x} -33v-8h8v8h-4v-4h-9`,'none','#dbc293',.9)});s+=rep(9,i=>{const x=-131+i*32;return p(`M${x} -90q-4 19 0 28t1 36`,'none','#c4b58e',.75)});s+=p('M-31 2V-81Q0 -103 31 -81V2Z','#243f3c','#b9955b',4)+p('M-23 -75L-8 -84V-7H-23ZM8 -84L23 -75V-7H8Z','#976e46')+lattice(-20,-65,40,51,'#4b5743','#b4a06f')+r(-37,-3,74,7,'#5c5543')+e(0,-220,24,7,'#766d52')+p('M-21 -224L-8 -237H10L23 -224Z','#c6b590');s+=ln(-145,-116,-189,7,'#a1a284',1.2)+ln(144,-117,189,7,'#a1a284',1.2)+ln(-190,-3,-190,13,'#5a614b',3)+ln(190,-3,190,13,'#5a614b',3);return G(s,x,y,k);}
 function horse(x:number,y:number,k:number){return G(p('M-44 -20Q-64 -42 -40 -51Q-8 -60 21 -43L35 -77L59 -80L70 -68L54 -58L47 -34L43 -19L38 0H31L31 -21L17 -21L10 0H3L6 -24L-26 -25L-38 0H-45L-36 -29L-43 -29L-54 -3H-62Z','#283f38')+p('M-44 -43Q-61 -36 -61 -15M35 -69L47 -62L53 -65','none','#b59d70',2)+p('M-23 -50L-18 -29L12 -28L20 -45Z','#9f6b42','#d1aa6c',2)+ln(56,-67,15,-45,'#c5ab77',1.3)+e(58,-73,1.5,1.5,'#ded0a1'),x,y,k);}
 const mid=L('distant-caravan',rep(7,i=>horse(195+i*68,715+Math.sin(i)*8,.36))+person(690,718,.45,'#456357','pole'))
 +L('station-platform',p('M1050 802L1120 758L1839 730L2000 792V849L1061 838Z','#687258')+p('M1095 803Q1490 747 1971 795','none','#bbb184',2))
 +L('felt-pavilion',tent(1480,787,1.1)+tent(1841,768,.61)+tent(1142,774,.45))
 +L('banner-and-tack',ln(1181,789,1181,436,'#7f7554',5)+ln(1181,437,1288,443,'#a39c70',3)+p('M1187 442Q1239 452 1282 443L1274 552L1249 541L1224 558L1187 542Z','#8c6445')+p('M1201 459v73M1212 459v69M1223 461v68M1234 460v70','none','#c9b386',1)+p('M1251 470l13 19l-13 18l-13 -18Z','none','#dfc18b',2)+ln(1181,432,1190,422,'#d8c08b',2)+horse(1330,822,.88)+person(1376,819,1.1,'#344c3d','pole'))
 +L('travel-luggage',rep(5,i=>{const x=1695+i*25,y=804+(i%2)*8;return r(x,y-19,31,22,i%2?'#8e7952':'#5a6953',3)+ln(x+7,y-19,x+7,y+3,'#c4b27e',2)+ln(x+22,y-19,x+22,y+3,'#c4b27e',1.5)})+lantern(id,1640,774,.6))
 +L('cairn-and-prayer-ribbons',p('M38 807L73 756L91 734L117 758L152 805Z','#63766b')+rep(13,i=>{const x=63+(i%4)*21,y=792-Math.floor(i/4)*14;return p(`M${x} ${y}l7 -10l15 3l2 9Z`,i%2?'#a1a48a':'#7a8873')})+ln(91,746,91,648,'#877650',3)+p('M93 656Q140 641 181 668L170 687Q121 660 93 671Z','#b8c9c1')+p('M95 680Q143 683 155 710L145 721Q123 693 95 690Z','#ba8a4d'));
 const near=L('riding-trail',commonRoad(id,c,'M-80 865Q350 819 772 862Q1260 905 2000 829V1080H-80Z'))
 +L('trail-ruts',p('M-80 924Q436 851 886 916Q1292 973 2010 885M-80 944Q449 883 883 940Q1355 1004 2010 913','none','#b1a06b',2)+p('M-20 1050Q500 944 1010 1026','none','#4e654e',10))
 +L('grass-strata',grasses(96,936,'#435b44',125)+grasses(99,998,'#b7a770',90)+grasses(43,832,'#b9ad6e',66,true))
 +L('ground-minerals',pebbles(17,908,'#94926c',64)+pebbles(22,990,'#2e5044',40))
 +L('leather-saddle-and-woven-rug',G(brocadeSaddle(id),204,1027,1.12))
 +L('close-foxtails',rep(22,i=>{const x=i<11?i*17:1733+(i-11)*19,y=987+(i%4)*14,h=90+(i%6)*17;return p(`M${x} ${y}q24 ${-h*.5} 17 ${-h}`,'none','#c7b572',1.4)+p(`M${x+17} ${y-h}q-17 -37 -5 -59q17 21 5 59Z`,'#d0b97b') }));
 return stagePlates('yuan',id,c,far,mid,near,'暮金草海，毡帐与驿马穿过山脊的余晖');
}

function ming():SceneArt{
 const id='lm',c:Paint={sky:'#a8c3cd',horizon:'#ecedda',ink:'#19445f',light:'#f5edd8',accent:'#4e92aa',water:'#73a8b2',stone:'#93b4ad',roof:'#2b6179',gold:'#c5a766'};
 let far=sky(id,c,L('morning-sea-haze',e(390,300,510,400,fill(id+'halo'))+cloud(-60,317,810,'#f3efdd',.38)+cloud(1000,223,990,'#f3efdd',.37)+cloud(450,475,1140,'#d9e4d3',.3)))
 +L('clouds-above-port',cloudBank(-140,413,1100,97,'#eff2e2',.44)+cloudBank(1180,300,960,99,'#eff2e2',.37))
 +L('islands-of-blue',etchedMountain(id,'coast1',221,431,503,300,'#487986','#96b3a4',15)+etchedMountain(id,'coast2',657,616,340,116,'#6a9494','#9bb4a6',16)+etchedMountain(id,'coast3',1056,604,340,125,'#588a91','#a0b8a7',17)+etchedMountain(id,'coast4',1774,411,553,322,'#3b7480','#99b4a4',18)+mistRibbon(-30,649,1110,id))
 +L('porcelain-sea',r(0,724,1920,356,fill(id+'water'))+ripple(30,735,1080,'#a8c9b9',110)+reflection(82,388,729,260,95,'#c7dbc6'))
 +L('terraced-port-cliff',cliffs(id,'M1590 803L1608 664L1668 635L1654 536L1733 500L1738 424L1802 410L1845 469L1880 454L1935 505V875Z',[
 ['M1738 424L1802 410L1788 541L1713 586L1708 663L1608 722L1608 664L1668 635L1654 536L1733 500Z','#92b1a2'],['M1802 410L1845 469L1823 568L1875 655L1835 799H1723L1743 682L1713 586L1788 541Z','#568489'],['M1880 454L1935 505V875L1835 799L1875 655L1823 568Z','#28596c']
 ],['M1768 438l-12 71l-43 25l-20 89l-46 28','M1792 585l-14 59l26 69l-19 66','M1885 510l-27 44l39 63','M1660 740l49 -31l-12 74']))
 +L('cliff-town',pavilion(id,1801,465,150,83,2)+pavilion(id,1740,582,171,80)+pavilion(id,1870,658,201,99)+pavilion(id,1628,716,115,67)+p('M1694 604L1777 604L1777 617L1686 617L1686 635H1633','none','#c4c9b0',4))
 +L('harbor-distant-sails',rep(7,i=>{const x=475+i*107,y=708+(i%3)*5,h=39+(i%4)*14;return ln(x,y,x,y-h,'#457887',1)+p(`M${x-3} ${y-h+2}Q${x-41} ${y-h*.6} ${x-32} ${y-8}L${x-3} ${y-5}Z`,'#b0c1b0')+p(`M${x-42} ${y}q37 9 72 -2l-10 7h-48Z`,'#3c6d77') }));
 function sail(x:number,y:number,w:number,h:number){let s=p(`M0 0Q${-w*.6} ${h*.05} ${-w*.69} ${h*.5}Q${-w*.76} ${h*.81} ${-w*.46} ${h}Q${w*.13} ${h*.92} ${w*.48} ${h*.78}Q${w*.28} ${h*.41} ${w*.2} ${h*.06}Z`,fill(id+'sail'),'#8bb0ac',1.6);s+=rep(10,i=>{const yy=h*(.08+i*.092),ww=w*(.41+Math.sin(i/10*Math.PI)*.27);return p(`M${-ww} ${yy}Q${-w*.12} ${yy+10} ${w*(.2+i*.028)} ${yy-17}`,'none','#476e80',2)});s+=p(`M${-w*.1} 5Q${-w*.12} ${h*.56} ${-w*.12} ${h*.96}`,'none','#c2cbb4',2);s+=group(porcelainMedallion(),`translate(${-w*.13} ${h*.53}) scale(${w/260})`);s+=rep(13,i=>p(`M${-w*.46+i*w*.065} ${h*.91-i*1.9}l2 -5l4 4`,'none','#69959e',.7));return G(s,x,y);}
 let ship=p('M1088 696Q1313 754 1762 672L1739 779Q1441 854 1154 767Z',fill(id+'roof'),'#c1be98',2)+p('M1112 715Q1410 780 1752 698L1740 726Q1420 806 1130 737Z','#447687')+p('M1144 758Q1411 824 1738 753L1733 778Q1434 844 1154 770Z','#244e64');
 ship+=rep(7,i=>p(`M${1122+i*6} ${725+i*8}Q1410 ${795+i*7} ${1750-i*2} ${709+i*11}`,'none',i%2?'#8da69a':'#5a8992',1.1));
 ship+=rep(25,i=>{const x=1170+i*22,y=773+Math.sin((i/24)*Math.PI)*22-i*.65;return p(`M${x} ${y-9}l2 18M${x+5} ${y+2}h10`,'none','#c3b78d',1)+e(x+11,y-8,3.4,3.4,'#183b4c','#9aac98',1)});
 ship+=p('M1088 697Q1056 664 1081 651L1109 660L1125 644L1140 653L1120 670L1141 716Z',fill(id+'gold'))+p('M1081 652l-20 -10l15 -5l19 16M1113 652l9 -19l9 7','none','#d5c895',2)+e(1093,659,3,3,'#244a58')+p('M1075 662q-15 5 -5 16q6 6 15 -1M1088 674q-5 14 8 23l11 -1M1112 674q-10 9 -2 18M1096 652q6 -16 18 -17q-5 9 1 16M1077 649q-21 -8 -32 4M1083 687q-24 0 -30 20','none','#d6c79a',1.2)+rep(6,i=>p(`M${1118+i*6} ${705+i*2}q3 -7 9 -3`,'none','#cebb87',1.1));
 ship+=p('M1657 690V611L1737 587L1780 611V690Z','#6d8a82')+lattice(1668,633,61,39,'#315b64','#d4c28e')+p('M1650 610L1735 580L1794 610L1766 620L1734 600L1660 622Z',fill(id+'roof'),'#b6c0a0',1)+p('M1675 613V568L1727 549L1761 570V601Z','#9bac92')+tiles(id,1722,531,95,40);
 ship+=rep(3,i=>{const x=[1280,1480,1635][i],y=[336,259,381][i];return ln(x,729,x,y-24,'#526958',7)+ln(x-2,719,x-2,y-20,'#c2bd90',2)+sail(x,y,[224,264,169][i],[334,381,271][i])+ln(x,y-17,1145,711,'#afb695',1)+ln(x,y-17,1741,692,'#afb695',1)+p(`M${x} ${y-18}q42 -17 77 1l-26 14l-50 -4Z`,'#a6c0b4')});
 ship+=p('M1151 707Q1410 758 1733 679','none','#d0cca7',3)+rep(24,i=>{const x=1151+i*25,y=708+Math.sin(i/23*Math.PI)*25-i*1.1;return ln(x,y,x,y-21,'#c7c2a0',2)})+person(1390,727,.7)+person(1538,712,.65)+person(1705,691,.6);
 const mid=L('quay-left',p('M-70 806L-70 721L128 690L356 733L523 813Z','#5e8a87')+pavilion(id,157,736,228,131,2)+pavilion(id,364,788,164,92)+p('M-30 799L483 799L485 828H-30Z','#9eaa91')+rep(21,i=>ln(i*24,802,i*24+9,825,'#527e7d',1)))
 +L('sail-ship-reflection',reflection(63,1413,811,219,355,'#86b0ab')+reflection(9,1491,815,180,130,'#d4cfad'))
 +L('treasure-ship',ship)+L('harbor-trade',skiff(id,542,811,.65,true)+skiff(id,945,793,.36)+rep(5,i=>person(26+i*56,796,.63,'#315b5c',i===2?'pole':'none')));
 const near=L('promenade-stone',commonRoad(id,c,'M-50 858Q404 830 878 872Q1343 929 1980 860V1080H-50Z'))
 +L('ceramic-pavement',dressedStone(id,'portpaving',32,'M-50 858Q404 830 878 872Q1343 929 1980 860V1080H-50Z',890,'#7f9e98','#b3c1ae'))
 +L('wooden-wharf',p('M-30 925L351 877L475 1080H-30Z','#345b60')+rep(15,i=>ln(-30,932+i*12,355+i*8,885+i*13,'#93a393',1))+rep(3,i=>p(`M${49+i*147} ${928+i*8}v-87q11 -12 23 0v84Z`,'#6f8a7c','#c1c4a2',1))+p('M60 853Q128 891 206 865T363 880','none','#c1b991',4))
 +L('foreground-boat',skiff(id,218,1000,1.6,true))
 +L('blue-and-white-cargo',G(p('M-24 -93Q-20 -74 -35 -58Q-58 -35 -47 -5Q-42 19 -25 23H25Q47 15 50 -12Q55 -41 34 -60Q20 -74 24 -93Z',fill(id+'sail'),'#a2bdb5',1)+e(0,-94,25,6,'#326b84','#cbdbcb',1)+p('M-33 -61Q0 -53 33 -61M-43 -46Q0 -38 43 -46M-28 16Q0 23 28 16','none','#376f8a',2)+rep(11,i=>p(`M${-33+i*6} -58l3 7l3 -7`,'none','#386f87',1))+G(porcelainMedallion(),0,-16,.42)+p('M-34 -37Q-44 -13 -28 9','none','#eaf1db',2.3),1798,1024,1.42)+G(p('M-35 -49Q-44 -14 -29 9Q0 19 29 9Q45 -14 35 -49Z',fill(id+'sail'))+e(0,-49,35,8,'#abc8c1','#376f8a',2)+p('M-33 -34Q0 -24 33 -34M-28 4Q0 12 28 4','none','#376f8a',2)+rep(7,i=>p(`M${-25+i*8} -23q-6 -9 0 -10q6 1 0 10q-6 9 0 10q6 -1 0 -10`,'none','#376f8a',1.1)),1892,1043,1.25))
 +L('rope-and-shells',rep(7,i=>e(1730,1015,26+i*5,8+i*1.6,'none','#b3b191',1.7))+pebbles(81,1024,'#789a93',30));
 return stagePlates('ming',id,c,far,mid,near,'青花晨雾，宝船的帆骨托起海港天光');
}

function qing():SceneArt{
 const id='lq',c:Paint={sky:'#394e59',horizon:'#9eafa2',ink:'#173b42',light:'#e2d6ad',accent:'#97b6a2',water:'#315e61',stone:'#809b8e',roof:'#3b6c68',gold:'#b9a16e'};
 const far=sky(id,c,L('garden-moon',moon(id,1545,166,62)+stars(39,113,407)+cloud(180,240,706,'#c2d4ba',.09)+cloud(1330,293,720,'#d7dec4',.12)))
 +L('distant-jade-peaks',etchedMountain(id,'garden1',194,412,533,331,'#557e78','#8fab98',91)+etchedMountain(id,'garden2',641,503,486,240,'#5f8780','#a9bc9f',94)+etchedMountain(id,'garden3',1202,467,496,276,'#477775','#9ab49c',95)+etchedMountain(id,'garden4',1802,467,590,276,'#3d6a6d','#93ad96',96)+mistRibbon(-30,630,1970,id)+mistRibbon(305,699,1210,id))
 +L('lake-silk',r(0,737,1920,343,fill(id+'water'))+ripple(71,742,1080,'#b5cbbb',100)+reflection(24,1535,749,260,101,'#c2cbae'))
 +L('far-temple',pavilion(id,1660,662,180,98,3)+p('M1518 699Q1630 666 1761 689L1830 736H1480Z','#3d6766')+pine(1786,704,.57,id)+pine(1531,713,.47,id))
 +L('garden-mist',p('M-50 675Q550 636 1020 686T1970 646V779Q1530 739 1113 764T-50 761Z',fill(id+'mist')));
 function taihu(x:number,y:number,k:number){const d='M-86 6L-77 -42L-52 -69L-66 -100L-35 -126L-29 -185L-4 -205L17 -191L10 -150L37 -135L61 -92L42 -50L75 -23L83 7ZM-25 -119Q-41 -111 -36 -85Q-23 -73 -12 -91Q1 -115 -25 -119ZM12 -59Q-1 -37 21 -29Q40 -33 34 -54Q29 -67 12 -59Z';return G(`<path d="${d}" fill="${fill(id+'rock')}" fill-rule="evenodd"/>`+p('M-29 -185L-4 -205L-10 -157L-37 -142L-51 -101L-66 -100L-35 -126ZM17 -145L37 -135L61 -92L42 -50L31 -76L40 -96Z','#b0ba9b')+p('M-73 -38L-54 -41L-37 -64M-11 -148L5 -139L9 -107M-15 -71L-30 -52L-22 -15M43 -43L59 -21L44 -4','none','#54766c',2)+p('M-77 4L-56 -16L-43 -9M-5 -194L-11 -174M40 -113L46 -94','none','#d4c9a6',1.1)+p('M-25 -119Q-41 -111 -36 -85M12 -59Q-1 -37 21 -29','none','#234d50',4)+p('M-19 -174q13 8 9 23M-45 -65q8 18 0 35M46 -31q-8 8 -2 18M-55 -103l6 16M2 -129l7 7M29 -87l-7 13','none','#91aa92',1),x,y,k);}
 let gate=p('M1061 810V544Q1100 511 1146 537L1170 804Z',fill(id+'wall'))+p('M1610 803V525Q1766 505 1926 563V833Z',fill(id+'wall'));
 gate+=`<path d="M1137 809V430Q1380 289 1623 430V809ZM1199 584a181 181 0 1 0 362 0a181 181 0 1 0 -362 0Z" fill="${fill(id+'wall')}" fill-rule="evenodd"/>`;
 gate+=`<path d="M1169 584a211 211 0 1 0 422 0a211 211 0 1 0 -422 0ZM1199 584a181 181 0 1 0 362 0a181 181 0 1 0 -362 0Z" fill="${fill(id+'stone')}" fill-rule="evenodd"/>`;
 gate+=rep(64,i=>{const a=i*Math.PI/32;return ln(n(1380+183*Math.cos(a)),n(584+183*Math.sin(a)),n(1380+209*Math.cos(a)),n(584+209*Math.sin(a)),'#718e7f',.8)});
 gate+=e(1380,584,182,182,'none','#ddd2b0',2)+e(1380,584,214,214,'none','#617f73',2)+p('M1120 437Q1380 276 1640 437l-6 15Q1380 298 1128 451Z',fill(id+'roof'),'#a3b398',1.3)+p('M1047 545Q1100 502 1143 532M1623 522Q1788 499 1937 558','none','#3b625c',9)+p('M1051 537Q1100 496 1144 527M1623 517Q1788 494 1937 552','none','#b2bda0',1.5);
 gate+=G(porcelainMedallion(),1173,462,.24)+G(porcelainMedallion(),1589,462,.24)+rep(8,i=>ln(1148,450+i*44,1180,450+i*44,'#91a18a',.7))+lattice(1689,577,73,114,'#486c62','#587e73')+lattice(1791,586,73,114,'#486c62','#587e73')+r(1669,774,231,10,'#789382')+p('M1190 802Q1380 789 1578 801L1629 833L1133 833Z','#a7af92')+p('M1212 810Q1380 802 1554 810','none','#dfd4ad',1.6);
 const mid=L('through-gate-path',p('M1298 786Q1340 694 1451 665Q1559 643 1636 674L1666 712Q1489 673 1443 738L1402 817Z','#9da98f')+p('M1308 788Q1354 706 1457 682','none','#c4c7a7',2)+pavilion(id,1451,691,103,63)+pine(1525,727,.34,id)+p('M1392 697Q1450 681 1516 700L1517 711H1388Z','#668773'))
 +L('moongate-and-lattice',group(gate,'translate(1380 584) skewY(-2) scale(.96 1.03) translate(-1380 -584)'))
 +L('moon-gate-terrace',rep(5,i=>{const x=1178-i*15,y=807+i*8,w=402+i*30;return p(`M${x} ${y}h${w}l14 6h${-w-28}Z`,'#acb697')+p(`M${x-14} ${y+6}h${w+28}v4h${-w-28}Z`,'#617e71')+ln(x+2,y+1,x+w-2,y+1,'#d4ccb0',.9)})+p('M1080 812L1127 802L1157 852L1102 862Z',fill(id+'rock'))+p('M1620 803L1674 816L1647 861L1589 854Z',fill(id+'rock')))
 +L('island-pavilion',p('M-40 810Q130 761 356 798L475 845H-40Z','#547f70')+pavilion(id,178,795,231,133,2)+pine(40,826,.92,id)+taihu(394,831,.65))
 +L('scholar-rocks',taihu(1708,815,.94)+taihu(1873,834,.56))
 +L('small-bridge',p('M376 855Q494 740 620 850L620 867Q493 774 376 874Z','#8da38b','#bfc4a6',1)+p('M383 843Q492 746 612 841','none','#d0c6a4',4)+rep(12,i=>{const x=384+i*20,y=842-Math.sin(i/11*Math.PI)*48;return ln(x,y,x,y-21,'#c2c2a2',3)})+p('M384 819Q494 723 605 819','none','#adbaa0',3))
 +L('garden-visitors',person(1530,794,.7,'#425f53')+person(1495,798,.6,'#857963')+lantern(id,1135,553,.56)+lantern(id,1621,549,.56));
 function lotus(x:number,y:number,k:number,flower=false){let s=p('M0 22Q11 -8 0 -36','none','#648d70',2);if(flower){for(let j=0;j<7;j++){const a=(j-3)*22;s+=group(p('M0 -16Q-25 -36 0 -61Q27 -35 0 -16Z',j%2?'#dcc9bd':'#eee0c7','#b9bca5',.8),`rotate(${a} 0 -16)`)}s+=p('M-22 -13Q0 -1 22 -13Q6 -24 0 -22Q-7 -23 -22 -13Z','#93a986');}else{s+=p('M-50 -17Q-34 -48 -7 -35L0 -14L3 -39Q35 -50 53 -19Q58 -2 24 5Q4 12 -20 3Q-56 3 -50 -17Z','#477b70','#9bb297',1)+rep(7,j=>{const a=(j-3)*.43;return p(`M0 -14Q${Math.sin(a)*23} ${-24+Math.cos(a)*12} ${Math.sin(a)*49} ${-26+Math.cos(a)*21}`,'none','#7f9e86',.8)});}return G(s,x,y,k);}
 const near=L('stone-walkway',commonRoad(id,c,'M-40 868Q495 830 963 879Q1395 918 1970 854L1970 971Q1333 1013 946 967Q418 915 -40 980Z'))
 +L('walkway-inlay',dressedStone(id,'gardenpaving',33,'M-40 868Q495 830 963 879Q1395 918 1970 854L1970 971Q1333 1013 946 967Q418 915 -40 980Z',874,'#839883','#c3c4a7')+p('M-40 952Q420 888 949 947Q1398 993 1970 946','none','#aeb99b',.6))
 +L('lotus-pond',p('M-40 1003Q420 932 937 990Q1407 1045 1970 972V1080H-40Z','#1b4d53')+ripple(73,993,1080,'#8aac95',61))
 +L('lotus-leaves',rep(21,i=>lotus(i*101-42,1010+(i%3)*35,.65+(i%4)*.15))+lotus(184,1019,1.1,true)+lotus(1672,1039,1.25,true)+lotus(1815,1009,.73,true))
 +L('willow-at-frame',droopingWillow())
 +L('close-limestone',taihu(-25,1080,1.15));
 return stagePlates('qing',id,c,far,mid,near,'月门借景，珐琅般的荷池收住一园微光');
}

function repScene():SceneArt{
 const id='lr',c:Paint={sky:'#183643',horizon:'#66766e',ink:'#17323d',light:'#e0c99d',accent:'#ae8060',water:'#355660',stone:'#637971',roof:'#3a4d53',gold:'#c69d62'};
 const far=sky(id,c,L('rain-cloud-ceiling',cloud(-150,175,1240,'#97aba0',.1)+cloud(783,293,1200,'#bdc2a4',.1)+e(1450,363,630,460,fill(id+'halo'))))
 +L('industrial-silhouette',p('M-30 749V532H21V480H38V532H88V490H154V441L192 405L234 443V590H306V529L359 492L413 525V598H466V472H488V407H500V471H520V636H596V579H644V619H712V507L736 482L752 505V633H828V555H890V600H982V517L1026 490L1069 520V613H1131V570H1202V456H1222V370H1236V457H1268V617H1349V576H1409V676H1553V581H1653V626H1788V569H1827V512H1901V611H1950V1080H-30Z','#385762'))
 +L('far-neighborhood',urbanDistance(id)+cloudBank(788,404,1090,85,'#80958b',.14))
 +L('distant-masonry',rep(60,i=>{const x=30+i*33,y=615+(i%5)*15;return r(x,y,4,10,i%7?'#6e8e87':'#bea97d')}))
 +L('wet-road-depth',p('M0 798Q717 737 998 764Q1415 729 1920 797V1080H0Z',fill(id+'water'))+reflection(33,1490,790,280,190,'#bdac7b')+reflection(35,290,818,250,110,'#ba956c'));
 function archedWindow(x:number,y:number,w:number,h:number,lit=true){let s=p(`M${x-4} ${y+h+1}V${y+w*.5}a${w*.5+4} ${w*.5+4} 0 0 1 ${w+8} 0V${y+h+1}`,'none','#bbc0a5',3)+p(`M${x} ${y+h}V${y+w*.5}a${w*.5} ${w*.5} 0 0 1 ${w} 0V${y+h}Z`,lit?fill(id+'window'):'#41636a','#6a857c',2)+p(`M${x+w*.4} ${y-3}v-6h${w*.2}v6Z`,'#b7bba0');s+=group(p(`M${x+4} ${y+h-3}V${y+w*.5+2}Q${x+w*.25} ${y+5} ${x+w*.41} ${y+4}V${y+h-3}Z`,'#efd5a0'),'','opacity=".2"')+ln(x+w/2,y+3,x+w/2,y+h,'#40555a',2)+ln(x+1,y+h*.46,x+w-1,y+h*.46,'#40555a',2)+ln(x+1,y+h*.74,x+w-1,y+h*.74,'#40555a',1.3)+r(x-4,y+h+2,w+8,5,'#99a48e');return s;}
 function shikumen(x:number,y:number,w:number,h:number,seed:number){let s=p(`M${x} ${y}V${y-h}L${x+w*.7} ${y-h-18}L${x+w} ${y-h+27}V${y}Z`,fill(id+'wall'))+p(`M${x+w*.7} ${y-h-18}L${x+w} ${y-h+27}V${y}H${x+w*.7}Z`,'#465f60');s+=rep(Math.floor(h/13),j=>{const yy=y-h+j*13;return ln(x,yy,x+w*.69,yy,'#627a72',.7)+rep(5,i=>ln(x+i*w*.14+(j%2)*9,yy,x+i*w*.14+(j%2)*9,yy+13,'#758b7c',.65))});s+=p(`M${x-14} ${y-h}L${x+w*.33} ${y-h-61}L${x+w*.72} ${y-h-24}L${x+w+12} ${y-h+23}L${x+w*.97} ${y-h+34}L${x+w*.69} ${y-h-11}L${x} ${y-h+10}Z`,fill(id+'roof'),'#9da78d',1.3)+rep(18,i=>{const t=i/17;return ln(x-14+(w*.69+14)*t,y-h-11*t,x+w*.33+w*.39*t,y-h-61+37*t,'#7b9390',.7)});s+=rep(3,i=>archedWindow(x+22+i*w*.19,y-h+43,w*.13,h*.23,i%2===seed%2));s+=p(`M${x+w*.23} ${y}V${y-102}L${x+w*.33} ${y-122}L${x+w*.49} ${y-122}L${x+w*.59} ${y-102}V${y}H${x+w*.52}V${y-91}H${x+w*.3}V${y}Z`,'#b4b9a0','#62796d',1)+p(`M${x+w*.3} ${y}V${y-91}H${x+w*.52}V${y}Z`,'#344d50')+ln(x+w*.41,y-91,x+w*.41,y,'#91a088',2)+r(x+w*.29,y-132,w*.24,7,'#6f8276')+archedWindow(x+w*.77,y-h+65,w*.12,h*.24,false)+ln(x,y-147,x+w*.7,y-155,'#b2b79e',4);const by=y-h+51+h*.23;s+=p(`M${x+13} ${by}h${w*.6}l8 6h${-w*.6-16}Z`,'#bcc0a1')+ln(x+13,by-19,x+w*.6+13,by-19,'#506961',2)+rep(15,i=>{const xx=x+14+i*w*.041;return ln(xx,by-19,xx,by,'#516b64',1)+p(`M${xx} ${by-17}q7 2 0 10q-6 -4 0 -10Z`,'none','#718976',.7)})+p(`M${x+w*.55} ${y-h-37}V${y-h-102}h${w*.08}V${y-h-34}Z`,fill(id+'wall'))+r(x+w*.535,y-h-104,w*.11,7,'#8fa18d')+rep(5,i=>ln(x+w*.55,y-h-45-i*10,x+w*.63,y-h-45-i*10,'#7e9180',.8));return s;}
 let tower=p('M1448 801V416L1490 371H1596L1638 417V801Z',fill(id+'wall'))+p('M1596 371L1638 417V801H1596Z','#3a555a')+p('M1440 418L1478 386H1607L1649 418Z','#3f565c','#b3b69b',2);
 tower+=rep(28,j=>{const y=425+j*13;return ln(1450,y,1596,y,'#75887b',.7)+rep(7,i=>ln(1451+i*22+(j%2)*8,y,1451+i*22+(j%2)*8,y+12,'#8b9985',.6))});
 tower+=p('M1482 386V320L1510 292H1574L1603 320V386Z','#9ca68d')+p('M1473 324L1502 281L1509 247H1575L1582 281L1611 324Z',fill(id+'roof'),'#b7baa1',1.5)+p('M1509 247L1542 216L1575 247Z','#5c7775')+ln(1542,218,1542,188,'#b2b79d',2)+e(1542,184,4,4,'#c6c09e');
 tower+=e(1542,356,36,36,'#d8cda4','#5c7268',4)+e(1542,356,30,30,'none','#8e997e',1)+rep(12,i=>{const a=i*Math.PI/6;return ln(1542+25*Math.sin(a),356-25*Math.cos(a),1542+29*Math.sin(a),356-29*Math.cos(a),'#486467',1.5)})+ln(1542,356,1542,337,'#344f54',2)+ln(1542,356,1558,365,'#344f54',2)+e(1542,356,3,3,'#344f54');
 tower+=rep(15,i=>r(1448,431+i*24,14,10,'#b6b89c')+r(1583,431+i*24,13,10,'#a3ab90'))+p('M1485 401h115M1490 407h104','none','#b8b89b',1.2);tower+=archedWindow(1474,458,43,100,true)+archedWindow(1537,458,43,100,true)+archedWindow(1474,602,43,86,false)+archedWindow(1537,602,43,86,true)+p('M1510 800V746a34 34 0 0 1 68 0V800Z','#293f45')+r(1439,568,169,11,'#a4ae94')+r(1439,703,169,9,'#a4ae94')+r(1430,794,221,12,'#657e70');
 function tram(x:number,y:number,k:number){let s=p('M-145 -21L-144 -103Q-140 -117 -119 -119H116Q139 -115 146 -99L153 -18Z',fill(id+'metal'),'#bac6b1',1.5)+r(-142,-49,292,24,'#8a6b4a')+r(-132,-15,272,9,'#263d47')+rep(7,i=>r(-129+i*38,-98,31,43,'#c8b782',3)+ln(-114+i*38,-98,-114+i*38,-55,'#5b746e',2))+p('M-148 -111Q0 -133 141 -111','none','#354b54',7)+p('M-31 -122L-10 -156L18 -122M-10 -156L32 -173','none','#7f9991',2)+rep(3,i=>e(-93+i*94,-9,12,12,'#223e49','#9caa92',2))+e(-132,-36,5,5,'#f2d9a1')+e(137,-36,5,5,'#f2d9a1')+ln(-137,-23,146,-23,'#b8b493',1);return G(s,x,y,k);}
 const mid=L('left-shikumen-row',shikumen(-71,821,284,308,1)+shikumen(218,818,223,249,0))
 +L('right-stone-buildings',shikumen(1660,820,320,334,1))
 +L('clock-tower',tower)
 +L('overhead-tram-wires',p('M-40 443Q780 544 1960 451M-20 516Q720 603 1960 501M1051 357L1051 766','none','#638079',1)+p('M1029 399Q1158 385 1315 407','none','#86968a',2))
 +L('electric-tram',tram(1263,812,.82))
 +L('newspaper-stall',G(p('M-43 0V-38H43V0Z','#6c7e6c','#b8b499',1)+p('M-49 -41L-36 -59H35L49 -41Z','#677d70','#bfba96',1.2)+rep(6,i=>{const x=-36+i*13;return p(`M${x} -37l3 -14h11l-3 14Z`,'#c5c5a5')+rep(4,j=>ln(x+4,-47+j*2,x+10,-47+j*2,'#7b8d7b',.5))})+e(-30,5,8,8,'#28474a','#a6ae91',1)+e(30,5,8,8,'#28474a','#a6ae91',1)+ln(-48,-32,-59,-21,'#879c82',2),398,820)+person(438,824,.67,'#37544c'))
 +L('street-life',person(1005,816,.95,'#243e45','umbrella')+person(1073,808,.8,'#394c4a','umbrella')+person(1716,829,.93,'#263f43','umbrella')+person(484,824,.87,'#2c484b')+r(347,754,34,51,'#425d55',4)+p('M343 753h42l-8 -7h-28Z','#a3ad91')+lattice(238,743,48,69,'#435c56','#bdad82'));
 function lamp(x:number,y:number,k:number){return G(p('M-10 0L-8 -23L-3 -29V-227H3V-29L8 -23L10 0Z',fill(id+'metal'))+p('M0 -220Q-4 -267 34 -264','none','#8d9d8a',3)+e(34,-243,58,72,fill(id+'lamp'))+p('M19 -265H49L44 -231H25Z','#d8c69a','#516f69',2)+p('M14 -269L25 -278H44L54 -269Z','#3a5559')+ln(34,-265,34,-231,'#647f71',1.3),x,y,k);}
 const near=L('rain-polished-road',p('M-40 855Q633 830 1030 857Q1440 884 1960 844V1080H-40Z',fill(id+'water')))
 +L('cobblestone-perspective',dressedStone(id,'rainpaving',93,'M-40 855Q633 830 1030 857Q1440 884 1960 844V1080H-40Z',867,'#36585b','#738b7e'))
 +L('tram-rails',p('M863 1080Q1066 921 1228 816M995 1080Q1131 930 1290 816','none','#173c45',8)+p('M866 1080Q1068 923 1229 816M998 1080Q1134 930 1291 816','none','#b0b6a2',1.8))
 +L('window-reflections',reflection(72,250,856,216,135,'#beac81')+reflection(51,1587,859,220,111,'#cfb379')+reflection(48,1795,851,205,78,'#b9bd95')+reflection(96,1265,849,171,109,'#c8b483'))
 +L('street-lamps',lamp(97,947,1.28)+lamp(1836,890,1.09))
 +L('wrought-iron-bench',G(ironBench(id),207,1016,1.15)+e(206,1051,153,22,fill(id+'lamp')))
 +L('folded-evening-paper',G(p('M-65 -15L0 -27L64 -12L50 35L-8 21L-70 31Z','#d3c6a2','#9da68b',.8)+p('M0 -27L-8 21L50 35L64 -12Z','#b5b99a')+ln(0,-27,-8,21,'#7a8d7b',.8)+rep(12,i=>{const y=-12+i*3;return ln(-57,y,-17,y-4,'#748978',.55)+ln(9,y-4,48-(i%3)*6,y+4,'#738676',.55)})+r(13,-16,11,7,'#a5795c'),1645,1021,1.15,-10))
 +L('curbs-and-drain',p('M-30 930L450 850L473 861L-30 958Z','#6a7e70')+p('M1658 853L1960 934V965L1629 867Z','#829181')+rep(15,i=>ln(1680+i*17,888+i*4,1693+i*17,882+i*4,'#304f50',3)))
 +L('rain-in-lamplight',group(rep(115,i=>{const rng=rand(180+i),x=rng()*1920,y=330+rng()*730;return ln(n(x),n(y),n(x-4),n(y+17+rng()*12),'#bdd1bf',.65,.14+rng()*.18)}),'','opacity=".8"'));
 return stagePlates('rep',id,c,far,mid,near,'雨把钟声磨亮，石库门、电车与暖窗相逢');
}

function modern():SceneArt{
 const id='ld',c:Paint={sky:'#738482',horizon:'#e4b17e',ink:'#203f45',light:'#f0cfa0',accent:'#bb835b',water:'#557b79',stone:'#879181',roof:'#6b6c58',gold:'#bf9d67'};
 const far=sky(id,c,L('evening-sun',e(448,250,330,330,fill(id+'halo'))+e(448,250,87,87,fill(id+'sun'))+cloud(52,292,820,'#efc89a',.26)+cloud(1115,216,1020,'#dac4a1',.21)+group(cloud(113,361,1750,'#d4bb9b',.16),'','opacity=".5"')))
 +L('sunlit-cumulus',cloudBank(-190,434,1370,145,'#e9c6a0',.32)+cloudBank(1300,348,820,115,'#dbba98',.25))
 +L('city-hills',etchedMountain(id,'urban1',283,552,534,155,'#839a84','#beBD97',141)+etchedMountain(id,'urban2',816,570,627,139,'#76947f','#b5b893',142)+etchedMountain(id,'urban3',1480,520,689,189,'#779380','#b7b790',143)+p('M-40 708Q230 605 551 658T1070 641T1580 625T1960 657V1080H-40Z','#5f8278')+mistRibbon(-40,598,2010,id))
 +L('riverside-industry',p('M-30 736V649L86 625L187 653V607H226V540H241V607H294V659H340L386 629L434 649L476 619L522 639L568 610L614 637V744Z','#68877b')+p('M1521 731V578L1573 540L1625 580V622L1676 592L1726 621V666H1820V601H1876V529H1898V599H1950V762Z','#5d7c72')+rep(12,i=>r(24+i*49,684,21,12,'#c3b38a')))
 +L('cylindrical-silos',rep(4,i=>{const x=1583+i*58;return p(`M${x} 672V549Q${x+26} 529 ${x+53} 549V672Z`,fill(id+'metal'))+p(`M${x+41} 544V671`,'none','#486e6b',5)+e(x+26,550,26,7,'#9bac97')+ln(x+6,560,x+6,664,'#bec4a7',1)}))
 +L('river-of-evening',r(0,744,1920,336,fill(id+'water'))+reflection(9,442,748,326,146,'#e1c99a')+ripple(40,754,1080,'#c3c9aa',100));
 const deckY=(x:number)=>{const u=(Math.sqrt(928*928+200*(x-972))-928)/100;return 767-292*u+206*u*u;};
 const archPoint=(t:number)=>({x:1020+800*t+115*t*t,y:750-990*t+910*t*t});
 let bridge=p('M1055 731Q1455 240 1970 653','none','#577d71',14)+p('M1055 731Q1455 240 1970 653','none','#c4bb94',1.5)+rep(17,i=>{const t=.02+i*.06,{x,y}=archPoint(t);return ln(x,y,x+35,731-982*t+904*t*t,'#638574',4)})+p('M972 767Q1436 621 1950 681L1950 712Q1445 661 972 792Z','#a9ae90')+p('M1006 771Q1443 645 1950 696','none','#d8cba4',2)+p('M1020 750Q1420 255 1935 670','none','#2b5556',21)+p('M1020 745Q1420 250 1935 665','none','#a3ac8b',3);
 bridge+=rep(16,i=>{const t=.025+i*.95/15,{x,y}=archPoint(t),base=deckY(x)+8,next=archPoint(Math.min(.99,t+.95/15));return ln(x,y,x,base,'#5b7564',6)+ln(x+1,y,x+1,base,'#c3b691',1.1)+e(x,y,3.2,3.2,'#b4ac88')+e(x,base-4,3.2,3.2,'#c7b792')+(i<15?ln(x,y,next.x,deckY(next.x)+8,'#44675f',3):'')});
 bridge+=rep(3,i=>{const x=1127+i*307,y=deckY(x)+26;return p(`M${x-21} ${y}l-16 168h73l-16 -168Z`,fill(id+'stone'))+p(`M${x-15} ${y+17}l-13 143h18l7 -145Z`,'#bac1a0')});bridge+=p('M972 743Q1436 597 1950 657','none','#d6c49a',3)+rep(49,i=>{const x=985+i*20,y=deckY(x)-2;return ln(x,y,x,y-22,'#657c67',1.4)});
 function bike(x:number,y:number,k:number,ride=true){let s=e(-20,-3,17,17,'none','#354e4b',2)+e(24,-3,17,17,'none','#354e4b',2)+e(-20,-3,14,14,'none','#b8bea2',.8)+e(24,-3,14,14,'none','#b8bea2',.8)+rep(8,i=>{const a=i*Math.PI/4;return ln(-20,-3,-20+15*Math.sin(a),-3+15*Math.cos(a),'#75938a',.5)+ln(24,-3,24+15*Math.sin(a),-3+15*Math.cos(a),'#75938a',.5)})+p('M-20 -3L-8 -27L6 -3H-20L15 -27L24 -3M-11 -29H-2M15 -27L14 -35H23','none','#a7a384',2)+e(5,-3,3,3,'#d1c39b');if(ride)s+=e(-1,-60,5,6,'#415749')+p('M-2 -53L9 -36L15 -35M0 -51L-9 -34L4 -21L-1 -5','none','#506e61',7)+p('M-5 -31L11 -17L6 -3','none','#354f49',4);if(!ride)s+=p('M-28 -27L-36 -27V-15H-11V-27Z','#966f48','#c6ac75',.8)+p('M-33 -23h18M-33 -19h18','none','#5a5d46',.6)+p('M-29 -28v-7q9 -7 15 0v7','none','#ceb886',1)+e(26,-28,4,4,fill(id+'gold'))+p('M-21 -3L4 -3M-21 -6L4 -6','none','#718a78',1)+e(5,-3,6,6,'none','#aab396',1);return G(s,x,y,k);}
 let shop=p('M-30 836V567L214 528L409 586V836Z',fill(id+'wall'))+p('M214 528L409 586V836H214Z','#9e9f7c')+p('M-50 568L204 489L429 573L412 591L213 547L-30 586Z',fill(id+'roof'),'#d0bd90',1.5)+rep(21,i=>{const t=i/20;return ln(-43+252*t,568-21*t,204+208*t,491+78*t,'#a5a47e',.7)});shop+=rep(3,i=>lattice(16+i*63,603,42,72,'#5d7567','#d7c18e'))+rep(2,i=>lattice(244+i*68,630,46,69,'#697e68','#c3bc8a'))+p('M-16 727L206 714L212 735L-10 749Z','#698375')+p('M-12 749L206 735L206 767L-12 780Z','#c9ba8e')+rep(12,i=>p(`M${-9+i*18} ${749-i*1.14}v30`,'none','#7e8a6d',8))+r(9,780,65,56,'#4c6b62')+r(88,776,66,60,'#a3ad86')+ln(120,777,120,837,'#527064',3)+r(241,750,69,86,'#687d67')+r(328,758,63,78,'#bdad7e');shop+=p('M-21 706L207 693V704L-20 719Z','#bfc09c')+rep(18,i=>ln(i*12,695-i*.4,i*12,712-i*.4,'#5f7c6c',1.3));
 shop+=rep(8,i=>ln(-20,586+i*15,210,553+i*15,'#738875',.65,.38))+rep(4,i=>{const x=26+i*46;return p(`M${x} 704l3 12h16l3 -12Z`,'#987c57')+p(`M${x+7} 704q-15 -19 -5 -26q8 5 6 23q0 -23 10 -22q5 11 -7 25Z`,'#4b7760')})+p('M221 548v190q0 11 11 11','none','#78876e',3)+ln(-17,723,207,710,'#d9c291',1.3);
 const mid=L('steel-arch-bridge',bridge)
 +L('riverside-block',shop+pavilion(id,482,815,130,86))
 +L('waterside-quay',p('M-20 837Q430 806 911 835Q1453 859 1960 792V866Q1467 919 920 879Q414 858 -20 884Z','#617b67')+p('M-20 837Q430 806 911 835Q1453 859 1960 792','none','#c4bc92',4))
 +L('cycling-home',rep(11,i=>bike(1000+i*73,853-i*3,.48+(i%3)*.04))+bike(370,844,.62)+bike(507,844,.6)+person(278,842,.75,'#4e6251'))
 +L('bridge-light-poles',rep(8,i=>{const x=1120+i*108,y=deckY(x)-2;return ln(x,y,x,y-67,'#7a8d75',2)+p(`M${x} ${y-62}q12 -11 21 -8`,'none','#8f9c7f',2)+e(x+22,y-70,8,3,'#eed1a0')}))
 +L('river-boats',skiff(id,1796,812,.38,true)+skiff(id,867,812,.23));
 const near=L('road-and-kerb',commonRoad(id,c,'M-30 876Q464 847 959 890Q1480 928 1960 857V1080H-30Z'))
 +L('road-inlaid-stone',dressedStone(id,'modernpaving',74,'M-30 876Q464 847 959 890Q1480 928 1960 857V1080H-30Z',889,'#6a8478','#b1b794'))
 +L('parked-commuter-bicycle',bike(176,998,1.8,false)+G(r(-38,-50,32,24,'#a1aa86',3)+rep(5,i=>ln(-36,-47+i*5,-9,-47+i*5,'#566f60',1))+ln(-38,-50,-38,-29,'#d3c29b',1.5)+p('M-34 -60v-10q16 -13 30 0v10','none','#bac09c',2),176,998,1.8))
 +L('lamp-post-and-planter',G(p('M-13 0H13L8 -20L4 -23V-284H-4V-23L-9 -20Z',fill(id+'metal'))+p('M0 -283Q29 -309 60 -288','none','#a2ae91',4)+e(58,-278,45,47,fill(id+'lamp'))+p('M44 -293H74L69 -266H49Z','#e3cda1','#768c75',2),1811,933)+p('M1762 1007L1752 951H1859L1847 1007Z','#7c8d73')+grasses(77,929,'#406d57',16,true))
 +L('sunlit-leaves',rep(38,i=>{const rng=rand(960+i),x=rng()*390,y=951+rng()*126;return p(`M${n(x)} ${n(y)}q20 -13 31 -3q-12 10 -31 3Z`,i%3?'#b5ac75':'#d2be86')}));
 return stagePlates('modern',id,c,far,mid,near,'晚霞落在钢梁上，千轮穿过有温度的街巷');
}

function today():SceneArt{
 const id='lt',c:Paint={sky:'#102f48',horizon:'#7395a1',ink:'#123c50',light:'#d7e4da',accent:'#739fb0',water:'#245369',stone:'#71939a',roof:'#295a70',gold:'#b2baa0'};
 const far=sky(id,c,L('deep-star-field',stars(90,240,625,'#e3e6d8')+moon(id,354,228,53)))
 +L('nebula-silk',group(p('M-70 236Q447 40 920 144Q1414 252 1990 57L1990 112Q1403 296 917 190Q414 84 -70 286Z','#6895a5')+p('M-90 235Q436 53 938 159Q1415 253 1980 82','none','#b1c7c2',1.5)+p('M-90 277Q483 87 978 209Q1436 303 1980 130','none','#82a4ae',2),'','opacity=".12"'))
 +L('orbital-arcs',p('M1056 -70Q1900 36 2113 730M1110 -70Q1918 62 2067 707','none','#9ab8bd',.75)+e(1672,109,3,3,'#dee9dc')+e(1838,244,2,2,'#dee9dc'))
 +L('coastal-islands',etchedMountain(id,'island1',325,622,710,160,'#3f7082','#7da0a2',61)+etchedMountain(id,'island2',1028,704,630,82,'#3b6a7f','#769b9e',62)+etchedMountain(id,'island3',1659,648,758,137,'#34657b','#759b9f',63)+p('M-40 793Q245 717 520 751T1052 749T1540 720T1959 755V1080Z','#285a70'))
 +L('quiet-ocean',r(0,778,1920,302,fill(id+'water'))+ripple(87,787,1080,'#a2c7c8',95)+reflection(88,352,785,294,85,'#b6d0d0'))
 +L('offshore-energy',rep(6,i=>{const x=73+i*135,y=760-(i%3)*9,h=35+(i%2)*9;return ln(x,y,x,y-h,'#88a9ae',1)+p(`M${x} ${y-h}l-18 -14M${x} ${y-h}l22 -8M${x} ${y-h}l-3 23`,'none','#8faeb1',1)}));
 function glassFin(x:number,y:number,w:number,h:number,lean=0){let s=p(`M${x} ${y}Q${x+w*.03} ${y-h*.57} ${x+w*.56+lean} ${y-h}Q${x+w*.95} ${y-h*.54} ${x+w} ${y}Z`,fill(id+'glass'))+p(`M${x+w*.56+lean} ${y-h}Q${x+w*.48} ${y-h*.44} ${x+w*.56} ${y}H${x+w}Q${x+w*.95} ${y-h*.54} ${x+w*.56+lean} ${y-h}Z`,'#295c73');s+=rep(11,i=>{const t=(i+1)/12,yy=y-h*t,left=x+w*.35*t*t,right=x+w-w*.34*t;return p(`M${left} ${yy}Q${x+w*.5} ${yy-4} ${right} ${yy}`,'none','#89aeba',.9)})+p(`M${x+5} ${y}Q${x+w*.03+8} ${y-h*.57} ${x+w*.56+lean} ${y-h}M${x+w*.56+lean} ${y-h}Q${x+w*.48} ${y-h*.44} ${x+w*.56} ${y}`,'none','#d2dfd1',1.5);const clip=id+'fin'+x;return `<defs><clipPath id="${clip}">${p(`M${x} ${y}Q${x+w*.03} ${y-h*.57} ${x+w*.56+lean} ${y-h}Q${x+w*.95} ${y-h*.54} ${x+w} ${y}Z`,'#fff')}</clipPath></defs>`+group(s,'',`clip-path="url(#${clip})"`);}
 let architecture=glassFin(1576,784,155,438,16)+glassFin(1759,792,148,345,-23)+glassFin(1098,787,103,213,0);
 architecture+=p('M1245 803Q1272 501 1510 405Q1417 552 1543 802Z',fill(id+'metal'))+p('M1510 405Q1417 552 1543 802L1476 803Q1392 597 1510 405Z','#3d7185')+rep(22,i=>{const t=i/21;return p(`M${1247+t*232} 800Q${1290+t*114} ${605-t*16} ${1510-t*10} ${406+t*9}`,'none',i%4?'#7fa6ad':'#d2ded2',i%4?1:2)})+p('M1244 803Q1272 501 1510 405','none','#dce5d6',2);
 architecture+=p('M-40 813Q129 566 382 742Q232 713 146 814Z',fill(id+'metal'))+p('M-40 813Q129 566 382 742Q217 647 -40 813Z','#9db7b4')+rep(15,i=>p(`M${i*23-30} 813Q${130+i*5} ${634+i*4} 382 742`,'none','#4d8192',1.2));
 let rail=p('M886 687Q1321 595 1956 739L1956 758Q1333 619 886 706Z','#789ca3')+p('M886 686Q1321 595 1956 738','none','#dae4d5',2)+rep(6,i=>{const x=1016+i*170,t=(Math.sqrt(870*870+800*(x-886))-870)/400,y=687-184*t+236*t*t+18;return p(`M${x-7} ${y}L${x-15} 817H${x+18}L${x+7} ${y}Z`,fill(id+'metal'))});
 let train=p('M1129 653Q1143 631 1178 629Q1316 620 1467 639L1668 676Q1707 684 1723 701L1692 706L1460 661Q1302 641 1142 674Z',fill(id+'sail'),'#93b4b7',1)+p('M1157 650Q1300 628 1471 647L1648 679L1654 689L1467 655Q1318 638 1154 659Z','#2b5c73')+p('M1150 666Q1305 645 1468 660L1691 701','none','#648f9c',1.6)+rep(16,i=>{const x=1180+i*29,y=650+Math.max(0,i-7)*3;return ln(x,y-8,x+1,y+3,'#9cbdbb',2.1)});
 const mid=L('sculpted-skyline',architecture+p('M1226 804Q1377 749 1557 794V815Q1375 774 1226 829Z','#568693')+p('M1226 805Q1377 750 1557 795M1234 815Q1380 765 1551 805','none','#b5d0c8',1)+rep(26,i=>{const x=1237+i*12,y=807-Math.sin(i/25*Math.PI)*20;return ln(x,y,x,y+12,'#416e82',1)}))
 +L('shore-promenade',p('M-20 825Q272 775 596 809Q1066 853 1464 799Q1683 771 1950 813V852Q1536 834 1287 866Q923 898 526 849Q256 821 -20 862Z','#416e7b')+p('M-20 825Q272 775 596 809Q1066 853 1464 799Q1683 771 1950 813','none','#adc8c4',2))
 +L('viaduct-structure',rail)+L('high-speed-train',train)
 +L('curtainwall-interior-lights',rep(22,i=>{const x=1611+(i%4)*21,y=505+Math.floor(i/4)*40;return ln(x,y,x+12,y+3,i%3?'#92b3b6':'#d6d5af',1.3,.65)})+rep(18,i=>{const x=1797+(i%3)*25,y=588+Math.floor(i/3)*29;return ln(x,y,x+13,y+1,'#a8c5c4',1,.7)}))
 +L('water-reflected-architecture',reflection(24,1400,845,234,142,'#94bbc0')+reflection(93,1655,842,232,77,'#c4d5cb')+reflection(29,1820,846,206,48,'#9ec1c0'))
 +L('quiet-shore-visitors',person(1778,842,.65,'#aec3b7')+person(1810,846,.72,'#527f86')+person(457,850,.69,'#9bb7b3'));
 const near=L('basalt-walk',p('M-30 878Q450 839 882 883Q1344 932 1970 860V1080H-30Z',fill(id+'road')))
 +L('curving-boardwalk-seams',dressedStone(id,'futurepaving',76,'M-30 878Q450 839 882 883Q1344 932 1970 860V1080H-30Z',898,'#5e8286','#92aea5'))
 +L('recessed-floor-lights',rep(18,i=>{const x=i*116-25,y=898+Math.sin(i/17*Math.PI)*20;return p(`M${x} ${y}h22l2 3h-24Z`,'#d2d6bc')+ln(x,y+6,x+26,y+6,'#1e5261',2)}))
 +L('shoreline-grasses',grasses(54,982,'#345e61',45,true)+grasses(71,1018,'#81a397',42,true))
 +L('water-worn-rocks',p('M-30 1080V1005L28 968L73 977L115 1037L157 1080Z',fill(id+'stone'))+p('M1742 1080L1793 1021L1822 1018L1854 975L1929 987V1080Z',fill(id+'stone'))+p('M1793 1021L1836 1046L1822 1018L1854 975L1853 1044L1900 1080','none','#bbc9b6',1.2))
 +L('ribbed-seaside-bench',G(p('M-146 19Q-110 -58 -29 -65Q82 -77 147 -7L126 16Q40 -37 -31 -27Q-96 -17 -124 30Z',fill(id+'metal'))+p('M-124 30Q-96 -17 -31 -27Q40 -37 126 16L125 28Q40 -21 -31 -14Q-96 -5 -111 35Z','#2d596a')+rep(19,i=>{const t=i/18;return p(`M${-129+t*265} ${16-Math.sin(t*Math.PI)*63}l-3 13q-1 8 -6 15`,'none','#aac6c1',1)})+p('M-146 19Q-110 -58 -29 -65Q82 -77 147 -7','none','#d9e4d4',1.5),183,1031,.95))
 +L('ocean-glass-inlays',rep(22,i=>{const rng=rand(880+i),x=rng()*1920,y=1012+rng()*65;return p(`M${n(x)} ${n(y)}l8 -4l11 4l-4 4Z`,i%2?'#789a93':'#a6bab0')}));
 return stagePlates('today',id,c,far,mid,near,'星河泊在海上，高铁驶过安静的银色弧线');
}

function epi():SceneArt{
 const id='le',c:Paint={sky:'#112e43',horizon:'#668a8b',ink:'#123842',light:'#e5d4a9',accent:'#b3aa76',water:'#245667',stone:'#789589',roof:'#3a655f',gold:'#d3aa69'};
 const far=sky(id,c,L('final-moon-and-stars',moon(id,1377,224,92)+stars(171,226,609)+cloud(1049,336,910,'#c9d2b9',.12)+cloud(-100,219,855,'#b9c9b2',.07)))
 +L('blue-mountain-amphitheatre',etchedMountain(id,'return1',230,207,451,559,'#3c6870','#8aa498',261)+etchedMountain(id,'return2',577,359,431,406,'#486f74','#91a89a',262)+etchedMountain(id,'return3',1194,530,418,233,'#4a7578','#8da99b',263)+etchedMountain(id,'return4',1757,274,454,490,'#3d6b70','#93ab9b',264)+etchedMountain(id,'return5',1999,388,332,400,'#315e69','#819f93',265))
 +L('illuminated-rock-facets',etchedMountain(id,'return6',31,478,396,321,'#285762','#698e83',266)+etchedMountain(id,'return7',1527,583,277,203,'#37676b','#7fa08e',267))
 +L('mountain-brush-ridges',mistRibbon(-40,562,719,id)+mistRibbon(1351,612,697,id)+mistRibbon(-30,700,2020,id))
 +L('silver-waterfalls',group(p('M286 399Q278 457 294 483Q303 512 287 560Q272 614 306 656Q327 681 320 737','none','#bbd2bc',4)+p('M292 401Q282 460 298 484Q308 514 294 558Q279 615 312 653Q334 682 326 736','none','#e4e3c7',1.2)+p('M1835 489Q1825 540 1842 573Q1862 624 1839 690L1837 749','none','#a5c2b0',2.4)+e(321,738,64,15,fill(id+'halo'))+e(1837,749,50,13,fill(id+'halo')),'','opacity=".51"'))
 +L('river-of-return',p('M563 741Q1046 660 1532 735Q1759 779 1920 824V1080H0V844Q206 781 563 741Z',fill(id+'water'))+ripple(266,747,1080,'#9fbfb2',128)+reflection(249,1373,747,332,159,'#c3cbb4'))
 +L('mist-beyond-bridge',p('M-30 665Q492 596 940 680T1950 627V791Q1433 719 992 770T-30 786Z',fill(id+'mist')))
 +L('crane-flight-at-moon',p('M1272 255Q1293 229 1315 249Q1323 258 1333 258Q1354 228 1384 229Q1353 239 1341 267L1326 273L1312 264Q1293 248 1272 255Z','#d8d8c1')+p('M1334 267L1363 278L1370 278M1319 268L1311 287M1324 269L1319 289','none','#c7cdb7',1.2)+p('M1455 324q13 -14 26 0q18 -18 35 -14M1518 353q9 -10 21 -1q12 -12 25 -10','none','#b3c6b8',1.5));
 let rock=cliffs(id,'M1445 813L1475 708L1517 690L1502 622L1574 591L1586 533L1665 511L1718 579L1725 644L1770 682L1804 817Z',[
 ['M1586 533L1665 511L1640 588L1574 623L1581 704L1517 752L1475 813H1445L1475 708L1517 690L1502 622L1574 591Z','#96ac94'],['M1665 511L1718 579L1694 633L1725 644L1770 682L1804 817H1694L1641 700L1664 646L1640 588Z','#4c7978']
 ],['M1554 625l-13 54l-21 19','M1605 598l-11 57l15 48l-25 52','M1698 703l-11 50l31 48']);
 rock+=p('M1498 812L1524 785L1570 783L1570 762L1544 762L1544 740L1595 740L1595 716L1634 716L1634 687L1611 687L1611 657L1648 657','none','#c6bf9b',4)+rep(9,i=>ln(1497+i*8,813-i*3,1520+i*8,813-i*3,'#6f8e7a',.8));
 // Historic body is unchanged. Replace the old sine-spaced balusters with
 // separate far/near rails sharing the EXACT quadratic contact centerline.
 let bridge=L('epi-original-arch',p('M901 818Q1138 630 1419 810L1419 858Q1128 706 901 863Z',fill(id+'stone'),'#afb89b',1.5)+p('M901 845Q1128 688 1419 840L1419 858Q1128 706 901 863Z','#315c60'));
 bridge+=rep(17,i=>{const x=916+i*490/16,y=surfaceLocal('epi',x).y+21;return p(`M${x} ${y-3}l5 22`,'none','#6b8b79',1)});
 bridge+=L('epi-deck-middle',p(surfaceRibbonLocal('epi',878,1453,10,10),'#a1ad8f','#c9c5a2',1.2));
 let rear=p(surfacePathLocal('epi',901,1419,-36),'none','#a8b594',2.4);
 let bridgeFront=p(surfacePathLocal('epi',901,1419,-16),'none','#b8bb97',3);
 for(let x=901;x<=1419;x+=16.7){const y=surfaceLocal('epi',x).y;rear+=ln(x,y-36,x,y-10,'#a7b197',1.8)+e(x,y-38,2.3,2.3,'#c9c5a4');bridgeFront+=ln(x,y-16,x,y+9,'#c8c2a0',2.5)+e(x,y-18,3,3,'#c6b58a');}
 bridge+=L('epi-far-balustrade',rear);
 bridgeFront=L('epi-near-balustrade',bridgeFront)+L('epi-deck-front-lip',p(surfacePathLocal('epi',878,1453,10),'none','#d3c5a0',3));
 const mid=L('bridge-abutments',p('M835 882L859 834L900 809L938 816L961 861L978 906Z',fill(id+'stone'))+p('M1377 856L1407 804L1445 780L1498 784L1537 832L1532 870Z',fill(id+'stone'))+p('M855 852L884 837L899 850L918 839M1421 816L1454 805L1482 822M1406 849L1437 833L1482 845','none','#abb89b',1.2))
 +L('temple-crag',rock)
 +L('temple-of-return',pavilion(id,1631,591,215,114,3)+pine(1746,714,.78,id)+pine(1473,784,.52,id))
 +L('western-pine-isle',p('M-40 811Q87 763 251 769L310 738L375 759L454 836L-40 880Z',fill(id+'stone'))+p('M-30 810L117 789L162 824L256 783L331 787L394 837','none','#a6b197',2)+pavilion(id,201,775,140,84)+pine(92,808,1.16,id)+pine(375,833,.81,id))
 +L('arched-lantern-bridge',bridge)
 +L('lantern-bridge-procession',rep(17,i=>{const x=922+i*476/16,y=surfaceLocal('epi',x).y;return lantern(id,x,y-34,.38)})+rep(5,i=>{const x=1014+i*63;return person(x,surfaceLocal('epi',x).y-11,.49,'#3b5b50')}))
 +L('boats-homeward',skiff(id,1287,884,.79,true)+lantern(id,1331,846,.54)+skiff(id,1831,887,.49)+lantern(id,1843,863,.32)+skiff(id,686,790,.24))
 +L('river-lanterns',rep(49,i=>{const rng=rand(1668+i),x=440+rng()*1480,y=817+rng()*261,k=.2+(y-817)/450;return lantern(id,x,y,k)+reflection(820+i,x,y+10,14+k*29,7+k*14,'#dab57b')}))
 +L('rising-wishes',rep(21,i=>{const rng=rand(2010+i),x=994+rng()*872,y=389+rng()*351,k=.14+rng()*.14;return lantern(id,x,y,k)}));
 const near=L('pilgrim-path',p('M-40 882Q379 801 734 855Q902 882 1003 936L928 1080H-40Z',fill(id+'road')))
 +L('curving-stone-rim',p('M-40 881Q379 802 734 855Q902 882 1003 936L992 957Q883 902 731 878Q390 825 -40 910Z',fill(id+'stone'),'#a9b499',1.3)+rep(29,i=>{const t=i/28,x=-25+t*1014,y=892-35*Math.sin(t*Math.PI)+t*t*43;return ln(x,y,x-6,y-18,'#6b8a76',1)}))
 +L('path-inlay',dressedStone(id,'homepaving',78,'M-40 901Q379 823 734 876Q902 905 987 954L928 1080H-40Z',900,'#658276','#a2b096'))
 +L('near-reeds',grasses(198,991,'#305d53',67,true)+grasses(199,1041,'#8aa27e',33,true))
 +L('paired-paper-lamps',lantern(id,106,971,2.1)+lantern(id,909,1040,.93)+reflection(94,909,1065,15,47,'#d5b27a'))
 +L('foreground-river-boat',skiff(id,1730,1051,1.03,true)+lantern(id,1790,1009,.75))
 +L('pale-feather-on-stone',G(p('M-38 15Q-33 -15 5 -31Q35 -44 53 -39Q40 -13 1 7Q-22 18 -38 15Z','#d8d7bd')+p('M-42 19Q-1 -9 51 -38','none','#8ba294',1.2)+rep(12,i=>p(`M${-28+i*6} ${9-i*3}l-3 -12M${-25+i*6} ${7-i*3}l14 0`,'none','#b4c0a9',.8)),468,1027,.85,-14));
 return stagePlates('epi',id,c,far,mid,near,'灯河入梦，山湖与一轮明月接住所有归途',bridgeFront);
}

export function scenesLate():SceneArt[]{return [yuan(),ming(),qing(),repScene(),modern(),today(),epi()];}
