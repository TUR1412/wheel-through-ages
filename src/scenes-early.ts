import { type SceneArt as BaseSceneArt, type Palette, svg, path, rect, ellipse, line, group, linear, radial, rand, waves, windowGrid } from './art';
import { SCENE_SURFACES, surfaceLocal, surfacePathLocal, surfaceRibbonLocal } from './stage-surfaces';
type SceneArt = BaseSceneArt & {occlusion?:string};

// 1920 × 1080. Contact geometry now lives in stage-surfaces.ts; mid/occlusion
// are fixed source space. Only the scene boundaries meet the old y=850 datum.
const skyGradient=(id:string,p:Palette)=>linear(id+'sky',id.startsWith('tan')?[[0,'#0c263a'],[.52,'#224b55'],[1,'#9d946d']]:id.startsWith('bro')?[[0,'#102d37'],[.48,'#2e565b'],[1,'#a5a17b']]:id.startsWith('daw')?[[0,'#30444f'],[.48,'#8b938b'],[1,'#e8c896']]:id.startsWith('qin')?[[0,'#4c5e64'],[.5,'#91a194'],[1,'#c6c19e']]:id.startsWith('han')?[[0,'#8ca6a1'],[.65,'#c7c9aa'],[1,'#eee1b5']]:id.startsWith('wei')?[[0,'#bfcbbb'],[.55,'#d7dec9'],[1,'#a6bda8']]:id.startsWith('son')?[[0,'#c2cfb9'],[.62,'#e2e5ca'],[1,'#b6c9ac']]:[[0,'#617f76'],[.58,'#a5b59b'],[1,'#d0d6b3']],0,0,0,1);
const commonDefs=(id:string,p:Palette,extra='')=>skyGradient(id,p)+linear(id+'stone',[p.light,p.accent,p.ink],0,0,1,1)+radial(id+'gold',['#f7e8bf','#cfaa6e','#6e4934'])+linear(id+'water',[p.ink,p.sky,p.light],0,0,0,1)+
  linear(id+'haze',[[0,p.sky],[.65,p.light],[1,p.sky]],0,0,0,1)+
  linear(id+'jade',[[0,'#d9d2a5'],[.43,'#60877b'],[1,'#193c3d']],.1,0,.9,1)+
  radial(id+'sun',[[0,'#fff7d9'],[.48,p.light],[1,p.accent]],.45,.42,.62)+
  `<pattern id="${id}grainP" width="31" height="27" patternUnits="userSpaceOnUse"><circle cx="4" cy="7" r=".8" fill="${p.light}" opacity=".32"/><circle cx="22" cy="17" r=".55" fill="${p.ink}" opacity=".25"/><path d="M12 23l3-1" stroke="${p.light}" stroke-width=".65" opacity=".25"/></pattern>`+
  `<pattern id="${id}tileP" width="25" height="12" patternUnits="userSpaceOnUse"><path d="M0 11Q6 1 12 11Q18 1 25 11M0 11h25" fill="none" stroke="${p.light}" stroke-width="1" opacity=".53"/></pattern>`+
  `<filter id="${id}mist"><feGaussianBlur stdDeviation="16"/></filter><filter id="${id}soft"><feGaussianBlur stdDeviation="4"/></filter>${extra}`;
const texture=(seed:number,x0:number,x1:number,y0:number,y1:number,n:number,color:string,sw=1.2,opacity=.5)=>{const r=rand(seed);let s='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),w=5+r()*48,dy=(r()-.5)*10;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(w*.35).toFixed(1)} ${dy.toFixed(1)} ${(w*.7).toFixed(1)} 0" fill="none" stroke="${color}" stroke-width="${(sw*(.35+r())).toFixed(2)}" opacity="${(.16+r()*opacity).toFixed(2)}" stroke-linecap="round"/>`;}return s;};
const cloudBands=(id:string,color:string,seed:number,count=12)=>{const r=rand(seed);let s='';for(let i=0;i<count;i++){const x=r()*1880-30,y=90+r()*390,w=65+r()*255,h=8+r()*22;s+=`<path d="M${x} ${y}q${w*.15} ${-h} ${w*.3} 0q${w*.15} ${-h*.45} ${w*.3} 0q${w*.15} ${h*.45} ${w*.4} 0" fill="none" stroke="${color}" stroke-width="${1+r()*3}" opacity="${.12+r()*.27}"/>`;}return s;};
const stars=(id:string,seed:number,n=48,yMax=430)=>{const r=rand(seed);let s='';for(let i=0;i<n;i++){const x=r()*1920,y=r()*yMax,rr=.7+r()*2.4;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${i%5===0?'#fff2c8':'#d8d8bf'}" opacity="${(.17+r()*.62).toFixed(2)}"/>`;}return s;};
const bronzeDisc=(x:number,y:number,r:number)=>{let s=`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#broearth)" opacity=".93"/><circle cx="${x}" cy="${y}" r="${r*.88}" fill="none" stroke="#315953" stroke-width="${r*.075}"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="none" stroke="#e3cb91" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r*.51}" fill="none" stroke="#264742" stroke-width="${r*.04}"/><circle cx="${x}" cy="${y}" r="${r*.27}" fill="#c78c51" stroke="#e7d09a" stroke-width="3"/>`;for(let i=0;i<24;i++){const a=i*Math.PI/12,ir=r*.72,or=r*.81,xx=x+Math.cos(a)*ir,yy=y+Math.sin(a)*ir;s+=`<path d="M${(x+Math.cos(a)*or).toFixed(1)} ${(y+Math.sin(a)*or).toFixed(1)}L${xx.toFixed(1)} ${yy.toFixed(1)}" stroke="#253d3a" stroke-width="${i%2?2:5}" opacity=".8"/>`;}for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=ellipse(x+Math.cos(a)*r*.42,y+Math.sin(a)*r*.42,5,5,'#f2dc9e');}return s;};
const pagodaSmall=(x:number,base:number,s:number)=>{let q='';for(let i=0;i<5;i++){const w=s*(1-i*.12),y=base-i*s*.22;q+=rect(x-w*.29,y-s*.22,w*.58,s*.22,'#b57653')+path(`M${x-w*.66} ${y-s*.22}Q${x-w*.5} ${y-s*.32} ${x-w*.38} ${y-s*.42}L${x+w*.38} ${y-s*.42}Q${x+w*.52} ${y-s*.32} ${x+w*.66} ${y-s*.22}Q${x} ${y-s*.32} ${x-w*.66} ${y-s*.22}Z`,'#344946','#e4bf82',1.5);}return q+line(x,base-s*1.3,x,base-s*1.48,'#e7c789',3);};
// Detailed landscape vocabulary. Every texture is clipped to a designed form.
function dougong(x:number,y:number,w:number,c:string){return path(`M${x} ${y+20}v-15m${-w*.34} -4h${w*.68}m${-w*.58} -6v8q${w*.24} 9 ${w*.48} 0v-8m${-w*.66} -4q${w*.09} 15 ${w*.18} 0m${w*.48} 0q${w*.09} 15 ${w*.18} 0`,'none',c,2.2)+rect(x-4,y+5,8,9,c,1);}
function lattice(x:number,y:number,w:number,h:number,c:string,bg:string){
 let mesh='';for(let j=0;j<4;j++)for(let k=0;k<3;k++){const xx=x+j*w/4,yy=y+k*h/3;mesh+=`M${xx} ${yy+h/6}l${w/8} ${-h/6}l${w/8} ${h/6}l${-w/8} ${h/6}Z`;}
 return rect(x,y,w,h,bg)+path(mesh,'none',c,.8)+path(`M${x-2} ${y-2}h${w+4}v${h+4}h${-w-4}Z`,'none',c,1.5);
}
const bamboo=(x:number,base:number,h:number,w:number,color:string,light:string,seed:number)=>{
 const r=rand(seed);let s='';for(let j=0;j<3;j++){const xx=x+(j-1)*w*.33,bend=(r()-.5)*w*.6,top=base-h*(.8+r()*.2),uid='bamb'+seed+'_'+j;
 s+=path(`M${xx} ${base}Q${xx+bend*.75} ${base-h*.45} ${xx+bend} ${top}`,'none',color,w*.055)+path(`M${xx-2} ${base}Q${xx+bend*.75-2} ${base-h*.45} ${xx+bend-2} ${top}`,'none',light,1.1);
 for(let k=1;k<=6;k++){const t=k/7,yy=base+(top-base)*t,bx=xx+bend*t;
 s+=path(`M${bx-w*.04} ${yy}q${w*.04} 3 ${w*.08} 0`,'none',light,1.7);
 const sign=k%2?1:-1,ex=bx+sign*w*(.5+r()*.3),ey=yy-h*.08;
 s+=path(`M${bx} ${yy}Q${bx+sign*w*.22} ${yy-h*.07} ${ex} ${ey}`,'none',color,1.1);
 for(let leaf=0;leaf<7;leaf++){const u=(leaf+1)/8,lx=bx+(ex-bx)*u,ly=yy+(ey-yy)*u-h*.025*Math.sin(u*Math.PI),dx=sign*(w*.13+r()*w*.08),dy=(leaf%2?1:-1)*(h*.03+r()*h*.018);
 s+=path(`M${lx} ${ly}q${dx*.6} ${dy*.1} ${dx} ${dy}q${-dx*.9} ${-dy*.1} ${-dx} ${-dy}Z`,leaf%3?color:light);}
 }}return s;
};
const rock=(x:number,y:number,s:number,fill:string,edge:string)=>{
 const id='r'+Math.round(x)+'_'+Math.round(s),d=`M${x-s} ${y}Q${x-s*.92} ${y-s*.27} ${x-s*.73} ${y-s*.37}L${x-s*.65} ${y-s*.6}Q${x-s*.33} ${y-s*.64} ${x-s*.18} ${y-s*.86}L${x+s*.09} ${y-s*.8}Q${x+s*.16} ${y-s*.64} ${x+s*.4} ${y-s*.69}L${x+s*.62} ${y-s*.51}Q${x+s*.64} ${y-s*.19} ${x+s} ${y}Z`;
 let a=`<defs>${linear(id,[edge,fill,'#253d3b'],0,0,1,1)}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`+path(d,`url(#${id})`,fill,1.6);
 a+=path(`M${x-s*.65} ${y-s*.6}Q${x-s*.33} ${y-s*.64} ${x-s*.18} ${y-s*.86}L${x+s*.09} ${y-s*.8}Q${x-s*.17} ${y-s*.5} ${x-s*.15} ${y-s*.28}L${x-s*.36} ${y-s*.12}L${x-s*.73} ${y-s*.18}Z`,edge);
 let f='';for(let k=0;k<12;k++){const xx=x-s*.8+k*s*.13;f+=path(`M${xx} ${y-s*.6+k%3*s*.06}q${s*.1} ${s*.17} ${s*.06} ${s*.35}t${s*.14} ${s*.3}`,'none',k%3?fill:edge,.8);}
 a+=group(f,'',`clip-path="url(#${id}c)" opacity=".58"`);a+=path(`M${x-s*.66} ${y-s*.53}l${s*.19} ${-s*.09}l${s*.23} ${-s*.19}`,'none','#ead5ab',1.3);return a;
};
const bridge=(x:number,base:number,w:number,h:number,pass:'back'|'front'|'all'='all')=>{
 const L=x-w/2,R=x+w/2;
 // Preserve the historic arch/body exactly. Its top is the NEAR deck lip, not
 // the wheel line; a 24px paved deck now provides a genuine middle contact.
 let back=group(path(`M${L} ${base}Q${x} ${base-h*1.88} ${R} ${base}L${R+12} ${base+24}Q${x} ${base-h*1.5} ${L-12} ${base+24}Z`,'#5d665a','#d2c3a2',2),'','data-layer="song-original-arch"');
 const ordinate=(t:number)=>base-h*1.88*2*t*(1-t);
 for(let i=0;i<=31;i++){const t=i/31,xx=L+w*t,yy=ordinate(t),slope=(2*t-1)*h*1.88/w;back+=path(`M${xx} ${yy}l${-slope*25} 24`,'none','#e0d5b8',1.2);}
 // The final 124px becomes a tangent/curvature matched landing to ground850.
 back+=group(path(surfaceRibbonLocal('song',944,1920,12,12),'#a7a88a','#cfc9a6',1.2),'','data-layer="song-deck-middle"');
 let rear=path(surfacePathLocal('song',1009,1916,-42),'none','#ad9b76',3);
 let front=path(surfacePathLocal('song',1009,1916,-17),'none','#9b8261',6)+path(surfacePathLocal('song',1009,1916,-17),'none','#ead9b7',1.6);
 for(let xx=1009;xx<=1916;xx+=27.5){const yy=surfaceLocal('song',xx).y;
  rear+=line(xx,yy-42,xx,yy-13,'#b6a88a',2.2)+ellipse(xx,yy-42,2.5,2.5,'#ded0ac');
  front+=line(xx,yy-18,xx,yy+10,'#b6a07e',3.3)+ellipse(xx,yy-18,3.4,3.4,'#ddcba6');
 }
 back+=group(rear,'','data-layer="song-far-balustrade"');
 let people='';for(let i=0;i<10;i++){const xx=L+w*(.1+i*.083),yy=surfaceLocal('song',xx).y-13;people+=ellipse(xx,yy-18,3,4,'#344642')+path(`M${xx-3} ${yy-14}h6l4 14h-13Z`,i%3?'#55665b':'#b27e51');}
 back+=group(people,'','data-layer="song-rear-procession"');
 front=group(front,'','data-layer="song-near-balustrade"')+group(path(surfacePathLocal('song',944,1920,12),'none','#e8d7b4',3),'','data-layer="song-deck-front-lip"');
 return pass==='back'?back:pass==='front'?front:back+front;
};
function willow(x:number,y:number,s:number,sign=1){let a=path(`M${x} ${y}q${sign*s*.12} ${-s*.55} ${sign*s*.35} ${-s*.9}q${sign*s*.05} ${-s*.13} ${sign*s*.03} ${-s*.24}`,'none','#314b45',s*.035);const r=rand(Math.round(x));for(let i=0;i<19;i++){const xx=x+sign*s*(.12+i*.024),yy=y-s*(.5+Math.sin(i/19*Math.PI)*.51),len=s*(.2+r()*.3);a+=path(`M${x+sign*s*.3} ${y-s*.88}Q${xx} ${yy-s*.13} ${xx+sign*len*.13} ${yy+len}`,'none','#7b9875',1.6);for(let j=0;j<8;j++){const ly=yy+j*len/8,lx=xx+sign*len*.13*(j/8);a+=path(`M${lx} ${ly}q${-sign*11} 4 ${-sign*7} 19q${sign*8} -8 ${sign*7} -19Z`,j%3?'#536d54':'#a8af7f');}}return a;}
function palm(x:number,y:number,h:number){let s=path(`M${x-4} ${y}Q${x+16} ${y-h*.4} ${x+4} ${y-h*.78}L${x+12} ${y-h*.78}Q${x+25} ${y-h*.35} ${x+7} ${y}Z`,'#79623e','#c4aa70',1);for(let i=0;i<9;i++){const a=(i-4)*.29,ex=x+Math.sin(a)*h*.4,ey=y-h*.78-Math.cos(a)*h*.19;s+=path(`M${x+7} ${y-h*.78}Q${ex} ${ey-h*.13} ${ex+Math.sin(a)*h*.14} ${ey+h*.23}`,'none','#475c3e',3);for(let k=1;k<9;k++){const u=k/9,px=x+7+(ex-x)*u,py=y-h*.78+(ey-(y-h*.78))*u;s+=path(`M${px} ${py}l${-h*.07} ${h*.1}m${h*.07} ${-h*.1}l${h*.06} ${h*.12}`,'none',k%2?'#697b4a':'#b1a76a',1.3);}}return s;}
function reeds(x:number,y:number,w:number,h:number,seed:number){const r=rand(seed);let a='';for(let i=0;i<19;i++){const xx=x+r()*w,hh=h*(.4+r()*.6),dx=(r()-.5)*h*.5;a+=path(`M${xx} ${y}q${dx*.6} ${-hh*.5} ${dx} ${-hh}`,'none','#345347',1.3)+path(`M${xx+dx} ${y-hh}q-5 -13 0 -21q5 10 0 21Z`,'#c6ae77');}return a;}
function peony(x:number,y:number,s:number,seed:number){const r=rand(seed);let a='';for(let j=0;j<3;j++)for(let i=0;i<8;i++){const angle=i*Math.PI/4+j*.35,rr=s*(.52-j*.14),cx=x+Math.cos(angle)*rr,cy=y+Math.sin(angle)*rr*.6;a+=`<ellipse cx="${cx}" cy="${cy}" rx="${s*(.32-j*.05)}" ry="${s*(.21-j*.03)}" transform="rotate(${angle*180/Math.PI} ${cx} ${cy})" fill="${['#843637','#c6665b','#e69e7c'][j]}" stroke="#e4ae83" stroke-width=".8"/>`;}a+=ellipse(x,y,s*.13,s*.09,'#d9b868');return a;}
function fineRoof(x:number,y:number,w:number,h:number,ink:string,lit:string,tile:string){
 const id='roof'+Math.round(x)+'_'+Math.round(y)+'_'+Math.round(w),d=`M${x-w*.58} ${y+h*.83}Q${x-w*.43} ${y+h*.81} ${x-w*.31} ${y+h*.12}Q${x-w*.3} ${y} ${x-w*.24} ${y}H${x+w*.24}Q${x+w*.3} ${y} ${x+w*.31} ${y+h*.12}Q${x+w*.43} ${y+h*.81} ${x+w*.58} ${y+h*.83}L${x+w*.54} ${y+h*.96}Q${x} ${y+h*.73} ${x-w*.54} ${y+h*.96}Z`;
 let s=`<defs>${linear(id,['#71836d',ink,'#193335'],0,0,0,1)}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`+path(d,`url(#${id})`,'#506c5c',1);
 let tiles='';for(let i=0;i<37;i++){const u=i/36-.5,xx=x+u*w*.48,xb=x+u*w*1.12;tiles+=path(`M${xx} ${y+3}Q${xx+u*w*.07} ${y+h*.51} ${xb} ${y+h*(.72+u*u*.45)}`,'none',i%2?'#2a4640':'#9eab82',i%2?1.9:.8);}
 for(let k=1;k<6;k++){const t=k/6;tiles+=path(`M${x-w*(.24+t*t*.33)} ${y+h*t*.86}Q${x} ${y+h*(t*.85-.06)} ${x+w*(.24+t*t*.33)} ${y+h*t*.86}`,'none','#9eab82',.65);}
 s+=group(tiles,'',`clip-path="url(#${id}c)" opacity=".57"`)+path(`M${x-w*.58} ${y+h*.84}Q${x} ${y+h*.64} ${x+w*.58} ${y+h*.84}`,'none','#152f32',8)+path(`M${x-w*.58} ${y+h*.84}Q${x} ${y+h*.64} ${x+w*.58} ${y+h*.84}`,'none','#b1ad7c',1.6);
 s+=path(`M${x-w*.25} ${y+1}q-11 3-18-11q3 16 14 20M${x+w*.25} ${y+1}q11 3 18-11q-3 16-14 20`,'none',lit,2.4)+line(x-w*.25,y+2,x+w*.25,y+2,'#c1b27a',1.6);
 for(const sign of [-1,1])s+=path(`M${x+sign*w*.55} ${y+h*.82}q${sign*13} -3 ${sign*15} -16q${sign*5} 11 ${-sign*2} 21`,'none','#c4b17a',1.7);
 return s;
}
const pavilion=(x:number,base:number,w:number,h:number,p:Palette,levels=2)=>{
 const roofH=h*.2,bodyH=h*.34,night=p.accent==='#bd5442',uid='hall'+Math.round(x)+'_'+Math.round(base);
 let s=`<defs>${linear(uid+'wood',['#b58155','#815337','#364940'],0,0,1,1)}${linear(uid+'light',night?['#ead59b','#c59354','#a46e3c']:['#b9b28b','#8a9573','#516a58'],0,0,1,1)}</defs>`;
 s+=path(`M${x-w*.52} ${base}l${w*.07} ${-h*.11}h${w*.9}l${w*.14} ${h*.11}Z`,'#737c65','#bdba90',1.3);
 for(let k=0;k<4;k++)s+=line(x-w*(.52-k*.012),base-k*3,x+w*(.59-k*.012),base-k*3,'#aeb18b',.9);
 for(let level=0;level<levels;level++){
 const ww=w*(1-level*.25),by=base-h*.08-level*h*.36,yy=by-bodyH,ry=yy-roofH*.77;
 s+=path(`M${x-ww*.43} ${yy}h${ww*.86}v${bodyH}h${-ww*.86}Z`,`url(#${uid}wood)`)+path(`M${x+ww*.43} ${yy}l${ww*.1} 13v${bodyH-13}h${-ww*.1}Z`,'#203e3c');
 s+=rect(x-ww*.41,yy+12,ww*.82,bodyH-18,'#233e3a');
 for(let b=0;b<5;b++){const xx=x-ww*.37+b*ww*.155;
 s+=lattice(xx,yy+bodyH*.23,ww*.12,bodyH*.57,night?'#665c3d':'#73896c',`url(#${uid}light)`)+rect(xx,yy+bodyH*.23,ww*.12,bodyH*.08,'#2a433a');
 s+=rect(xx-ww*.025,yy,ww*.028,bodyH,'#9e6042')+rect(xx-ww*.025,yy,ww*.007,bodyH,'#d4a06d')+rect(xx-ww*.005,yy,ww*.008,bodyH,'#4c5140');
 s+=rect(xx-ww*.032,by-8,ww*.044,7,'#b2af85',1)+dougong(xx-3,yy+10,ww*.12,'#aa9c6c');
 }
 s+=rect(x-ww*.46,yy-2,ww*.92,13,'#8c754a')+line(x-ww*.45,yy+3,x+ww*.45,yy+3,'#b9ae7b',1.5);
 for(let b=0;b<8;b++)s+=path(`M${x-ww*.43+b*ww*.116} ${yy+9}q${ww*.027} 7 ${ww*.055} 0t${ww*.055} 0`,'none','#c3ac72',.8);
 s+=path(`M${x-ww*.42} ${yy+11}h${ww*.84}v14l${-ww*.84} -4Z`,'#1b3636');
 s+=fineRoof(x,ry,ww,roofH,'#284841','#b9ab76','#607565');
 if(level){s+=rect(x-ww*.5,by-16,ww,6,'#a38d5e');for(let k=0;k<16;k++)s+=line(x-ww*.49+k*ww/15,by-20,x-ww*.49+k*ww/15,by,'#9b8b60',1.6);}
 }
 return s;
};
function moonBody(x:number,y:number,r:number,id:string){
 const uid=id+'moon',d=`M${x-r*.42} ${y-r*.45}q${r*.16} ${-r*.2} ${r*.3} ${r*.02}q${r*.05} ${r*.14} ${r*.26} ${r*.12}q${r*.26} ${r*.02} ${r*.22} ${r*.21}q${-r*.07} ${r*.25} ${-r*.3} ${r*.12}q${-r*.14} ${-r*.06} ${-r*.19} ${r*.1}q${-r*.08} ${r*.1} ${-r*.21} ${-r*.04}q${-r*.14} ${-r*.12} ${-r*.02} ${-r*.26}q${-r*.21} ${-r*.02} ${-r*.06} ${-r*.27}Z`;
 return `<defs>${radial(uid,['#f6e8bc','#e0cca0','#c4b68c'],.3,.3,.85)}</defs>`+ellipse(x,y,r,r,`url(#${uid})`)+group(path(d,'#908e70'),'','opacity=".12"')+group(path(d,'#8c9276'),`translate(${r*.19} ${r*.16}) scale(.97)`,'opacity=".04"')+ellipse(x-r*.45,y-r*.45,r*.04,r*.04,'#f4e7c1')+ellipse(x+r*.28,y+r*.39,r*.11,r*.08,'#c9c09a');
}
function pine(x:number,y:number,h:number,seed:number){
 const r=rand(seed);let s=path(`M${x-4} ${y}Q${x+h*.2} ${y-h*.3} ${x+h*.04} ${y-h*.52}Q${x-h*.06} ${y-h*.69} ${x+h*.06} ${y-h*.92}`,'none','#30473c',h*.037)+path(`M${x-6} ${y}Q${x+h*.2-3} ${y-h*.3} ${x+h*.04-3} ${y-h*.52}Q${x-h*.06-2} ${y-h*.69} ${x+h*.06-2} ${y-h*.92}`,'none','#a59d75',1.8);
 for(let b=0;b<6;b++){const side=b%2?1:-1,xx=x+side*h*(.12+r()*.15),yy=y-h*(.35+b*.107),ww=h*(.21+(6-b)*.028);
 s+=path(`M${x+h*.05} ${yy+h*.09}q${side*h*.09} ${-h*.06} ${xx-x-h*.05} ${-h*.02}`,'none','#354a3d',h*.018);
 for(let c=0;c<5;c++){const cx=xx+(c-2)*ww*.24,cy=yy-Math.sin(c/4*Math.PI)*h*.034,rr=ww*(.27+r()*.08);
 const d=`M${cx-rr} ${cy}q${-rr*.2} ${-rr*.35} ${rr*.24} ${-rr*.38}q${rr*.02} ${-rr*.39} ${rr*.36} ${-rr*.22}q${rr*.2} ${-rr*.38} ${rr*.48} ${-rr*.13}q${rr*.42} ${-rr*.04} ${rr*.51} ${rr*.3}q${rr*.46} ${rr*.13} ${rr*.34} ${rr*.43}q${-rr*.88} ${rr*.28} ${-rr*1.93} 0Z`;
 s+=path(d,c%2?'#436a50':'#587857','#758961',.7);
 let needles='';for(let k=0;k<5;k++){const fx=cx+(k-2)*rr*.34,fy=cy-(.1+Math.sin(k/5*Math.PI)*.28)*rr;needles+=`M${fx} ${fy+rr*.12}l${-rr*.15} ${-rr*.2}m${rr*.15} ${rr*.2}v${-rr*.24}m0 ${rr*.24}l${rr*.18} ${-rr*.18}`;}s+=path(needles,'none','#8fa578',.65);
 }}return s;
}
function cave(x:number,base:number,w:number,h:number,color:string){
 const outer=`M${x-w*.65} ${base}V${base-h*.52}Q${x-w*.57} ${base-h*.92} ${x} ${base-h}Q${x+w*.57} ${base-h*.92} ${x+w*.65} ${base-h*.52}V${base}Z`;
 let s=path(outer,color,'#bdad80',2)+path(`M${x-w*.49} ${base}V${base-h*.5}Q${x-w*.45} ${base-h*.82} ${x} ${base-h*.86}Q${x+w*.45} ${base-h*.82} ${x+w*.49} ${base-h*.5}V${base}Z`,'#223f3b','#887f5e',3);
 for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI,xx=x+Math.cos(a)*w*.57,yy=base-h*.48+Math.sin(a)*h*.44;s+=line(xx,yy,xx+Math.cos(a)*7,yy+Math.sin(a)*8,'#d1bf8b',1);}
 const sy=base-h*.14,sh=h*.62;
 s+=ellipse(x,sy-sh*.64,w*.16,sh*.27,'#8f895b','#b7aa71',1)+ellipse(x,sy-sh*.67,w*.09,sh*.16,'#b4a06b','#d3bf88',1.1)+path(`M${x-w*.075} ${sy-sh*.56}q${-w*.12} ${sh*.06} ${-w*.13} ${sh*.27}l${-w*.13} ${sh*.12}q${w*.07} ${sh*.17} ${w*.34} ${sh*.12}q${w*.27} ${sh*.05} ${w*.34} ${-sh*.12}l${-w*.13} ${-sh*.12}q${-w*.01} ${-sh*.21} ${-w*.13} ${-sh*.27}Z`,'#a59161','#d0ba81',1.2)+path(`M${x-w*.06} ${sy-sh*.51}q${-w*.03} ${sh*.17} ${w*.13} ${sh*.26}q${-w*.21} ${sh*.03} ${-w*.15} ${sh*.14}M${x-w*.24} ${sy-sh*.1}q${w*.21} ${-sh*.03} ${w*.44} ${sh*.03}`,'none','#d5bd82',1)+ellipse(x,sy-sh*.8,w*.055,sh*.037,'#49574a')+path(`M${x-w*.035} ${sy-sh*.67}h${w*.018}m${w*.035} 0h${w*.018}`,'none','#6f7051',.8);
 s+=ellipse(x,sy+4,w*.34,6,'#8b865d','#c5b684',1.2);return s;
}

// ---------------------------------------------------------------------------
// Final scene paintings. A chapter owns its composition, not a recolored template.
const opt=(s:string)=>{
 s=s.replace(/-?\d+\.\d{3,}/g,n=>String(Math.round(Number(n)*10)/10)).replace(/ stroke-linejoin="round"| stroke-linecap="round"/g,'');
 const styles=new Map<string,{count:number,name:string}>();
 const styleOf=(attrs:string)=>[...attrs.matchAll(/ (?:fill|stroke|stroke-width|opacity)="[^"]*"/g)].map(m=>m[0]).join('');
 for(const m of s.matchAll(/<(?:path|rect|ellipse|circle)([^>]*?)\/>/g)){const key=styleOf(m[1]);if(!key)continue;const v=styles.get(key);if(v)v.count++;else styles.set(key,{count:1,name:'s'+styles.size});}
 let css='path{stroke-linejoin:round;stroke-linecap:round}';for(const [key,v]of styles){if(v.count>2)css+='.'+v.name+'{'+key.trim().replace(/([a-z-]+)="([^"]*)"/g,'$1:$2;').replace(/ /g,'')+'}';}
 s=s.replace(/<(path|rect|ellipse|circle)([^>]*?)\/>/g,(all,tag,attrs)=>{const key=styleOf(attrs),v=styles.get(key);return v&&v.count>2?'<'+tag+attrs.replace(/ (?:fill|stroke|stroke-width|opacity)="[^"]*"/g,'')+' class="'+v.name+'"/>':all;});
 return s.replace('<defs>','<defs><style>'+css+'</style>');
};
function ridingRoad(key:string,p:Palette){
 const spec=SCENE_SURFACES[key],colors:Record<string,string>={dawn:'#af815e',bronze:'#778568',phil:'#8c9c80',qin:'#afa27d',han:'#c3ad7e',wei:'#849e82',tang:'#7b7e63'},color=colors[key];
 if(!color)return '';
 let q=path(surfaceRibbonLocal(key,0,1920,spec.roadHalfWidth,spec.roadHalfWidth),color)+group(path(surfacePathLocal(key,0,1920,-spec.roadHalfWidth),'none',p.light,1.35)+path(surfacePathLocal(key,0,1920,spec.roadHalfWidth),'none',p.ink,1.1),'','opacity=".38"');
 for(let x=48;x<1900;x+=53){const y=surfaceLocal(key,x).y;q+=line(x,y+9,x+16,y+8,p.light,.8,.18)+line(x+12,y-11,x+25,y-12,p.ink,.65,.13);}
 return group(q,'',`data-layer="${key}-contact-road"`);
}
function finish(id:string,p:Palette,s:string,extra=''){
 const routeId:Record<string,string>={dawm:'dawn',brom:'bronze',phim:'phil',qinm:'qin',hanm:'han',weim:'wei',tanm:'tang'};
 if(routeId[id])s+=ridingRoad(routeId[id],p);
 const colorSet=new Set<string>();s=s.replace(/fill="(#[a-fA-F0-9]{6})"/g,(all,c)=>{colorSet.add(c);return 'fill="url(#'+id+'mat'+c.slice(1)+')"';});
 const tone=(c:string,t:number)=>'#'+[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(t>0?v+(255-v)*t:v*(1+t)).toString(16).padStart(2,'0');}).join('');
 for(const c of colorSet)extra+=linear(id+'mat'+c.slice(1),[[0,tone(c,.12)],[.35,c],[1,tone(c,-.2)]],0,0,1,1);
 return opt(svg(s,commonDefs(id,p,extra)));
}
function sky(id:string,p:Palette,night=false){return rect(0,0,1920,1080,`url(#${id}sky)`)+`<path d="M0 680Q320 594 644 650T1238 621T1920 637V1080H0Z" fill="${p.light}" opacity="${night?'.05':'.13'}"/>`;}
function veil(d:string,color:string,width=30,alpha=.16){return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${alpha}" stroke-linecap="round"/>`;}
function meadow(id:string,p:Palette,fill:string){return path('M0 851Q230 807 481 832T963 838T1422 808T1920 833V1080H0Z',fill)+path('M0 853Q230 809 481 834T963 840T1422 810T1920 835','none',p.light,2.3)+path('M0 985Q306 921 593 941T1041 951T1500 917T1920 957V1080H0Z',p.ink)+group(path('M0 985Q306 921 593 941T1041 951T1500 917T1920 957','none',p.light,2.5),'','opacity=".38"');}
function mineral(id:string,d:string,shades:string[],ridges:string[],colors:string[],seed:number){
 let s=`<defs>${linear(id+'g',colors,0,0,1,1)}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`+path(d,`url(#${id}g)`);
 let marks='';shades.forEach((shade,i)=>{marks+=group(path(shade,i%2?'#e7c68b':'#113f42'),' ',`opacity="${i%2?'.3':'.42'}"`);});
 ridges.forEach((d,i)=>{marks+=path(d,'none',i%2?'#dfc59b':'#567870',i%2?1.5:2.5);});
 const rnd=rand(seed);for(let i=0;i<220;i++){const x=rnd()*1920,y=260+rnd()*630,len=8+rnd()*42;marks+=`<path d="M${x} ${y}q${rnd()*9} ${len*.24} ${-6+rnd()*14} ${len*.54}t${-6+rnd()*14} ${len*.45}" fill="none" stroke="${i%3?'#e8ce9b':'#173b3b'}" stroke-width="${.55+rnd()*.7}" opacity="${.07+rnd()*.18}"/>`;}
 s+=group(marks,'',`clip-path="url(#${id}c)"`);return s;
}
function scrollCloud(x:number,y:number,w:number,color:string){return group(path(`M${x} ${y}q${w*.1} ${-w*.08} ${w*.2} ${-w*.04}q${w*.02} ${-w*.13} ${w*.15} ${-w*.08}q${w*.08} ${-w*.05} ${w*.16} ${w*.04}q${w*.1} ${-w*.04} ${w*.17} ${w*.04}q${w*.12} ${-w*.01} ${w*.25} ${-w*.04}q${-w*.13} ${w*.09} ${-w*.36} ${w*.07}q${-w*.19} ${-w*.06} ${-w*.32} ${w*.02}q${-w*.14} ${w*.04} ${-w*.25} ${-w*.01}Z`,'none',color,1.3)+path(`M${x+w*.25} ${y-w*.05}q${-w*.05} ${-w*.08} ${w*.03} ${-w*.08}q${w*.06} 0 ${w*.04} ${w*.04}M${x+w*.42} ${y-w*.06}q${w*.05} ${-w*.04} ${w*.07} ${w*.02}`,'none',color,1),'','opacity=".34"');}
function heron(x:number,y:number,s:number){return path(`M${x} ${y}q${s*.14} ${-s*.3} ${s*.3} ${-s*.1}q${-s*.14} ${s*.18} ${-s*.3} ${s*.1}l${-s*.07} ${s*.22}m${s*.26} ${-s*.26}q${s*.08} ${-s*.4} ${s*.18} ${-s*.37}l${s*.16} ${s*.02}m${-s*.24} ${s*.44}l${s*.01} ${s*.2}`,'none','#d4dbc5',1.7);}
function person(x:number,y:number,s:number,c:string,action=0){let a=ellipse(x,y-s*.88,s*.065,s*.08,'#d0b18a')+path(`M${x-s*.07} ${y-s*.8}q${s*.08} ${-s*.04} ${s*.15} .5l${s*.04} ${s*.35}l${s*.12} ${s*.35}q${-s*.19} ${s*.06} ${-s*.32} 0l${s*.08} ${-s*.35}Z`,c)+path(`M${x-s*.04} ${y-s*.45}l${-s*.035} ${s*.4}m${s*.17} ${-s*.4}l${s*.03} ${s*.39}`,'none','#33433e',1.5);a+=path(`M${x-s*.05} ${y-s*.75}q${-s*.16} ${s*.18} ${action?s*.1:-s*.15} ${s*.3}M${x+s*.08} ${y-s*.75}l${s*.12} ${s*.27}`,'none',c,s*.075);return a;}
function twigs(x:number,y:number,w:number,seed:number){const r=rand(seed);let s='';for(let j=0;j<24;j++){const xx=x+r()*w,yy=y+r()*25,h=7+r()*24;s+=path(`M${xx} ${yy}q5 ${-h*.5} 2 ${-h}m-2 ${h*.65}l-6 ${-h*.3}m8 ${h*.04}l5 ${-h*.4}`,'none','#927c58',.9);}return s;}
function sideground(id:string,p:Palette,color:string){let s=path('M0 1016Q145 979 309 1007Q440 1030 622 1045Q1000 1063 1337 1047Q1490 1039 1594 1004Q1760 971 1920 1009V1080H0Z',color)+path('M0 1016Q145 979 309 1007M1594 1004Q1760 971 1920 1009','none',p.light,1.6);s+=rock(74,1090,104,color,'#b8b18a')+rock(1839,1108,130,color,'#b2ac82')+twigs(10,1027,350,41)+twigs(1570,1016,340,42);return s;}
function hut(x:number,y:number,w:number,h:number,seed:number){let s=path(`M${x-w*.38} ${y}v${-h*.48}l${w*.76} -3v${h*.48}Z`,'#996e50','#c29a69',1)+path(`M${x-w*.58} ${y-h*.43}Q${x-w*.24} ${y-h*.7} ${x} ${y-h}Q${x+w*.22} ${y-h*.7} ${x+w*.58} ${y-h*.43}Z`,'#8a7650','#dab879',2);for(let i=0;i<47;i++){const t=i/46-.5;s+=path(`M${x+t*w*.2} ${y-h*.88+Math.abs(t)*h*.19}Q${x+t*w*.62} ${y-h*.62} ${x+t*w*1.11} ${y-h*.42}`,'none',i%3?'#c2a579':'#574a35',i%3?.9:1.1);}s+=path(`M${x-w*.11} ${y}v${-h*.26}q${w*.11} ${-h*.11} ${w*.22} 0v${h*.26}Z`,'#403e35')+line(x+w*.23,y-h*.4,x+w*.25,y,'#d9ad76',2);return s;}
function clayKiln(x:number,y:number,w:number,h:number,id:string,seed:number){const d=`M${x-w*.52} ${y}Q${x-w*.6} ${y-h*.61} ${x-w*.34} ${y-h*.84}Q${x-w*.14} ${y-h*1.03} ${x+w*.18} ${y-h*.93}Q${x+w*.58} ${y-h*.76} ${x+w*.52} ${y}Z`;let s=`<defs>${radial(id+'clay',['#e9bc82','#b96d48','#60433b'],.26,.24,.9)}${radial(id+'fire',['#fff1ad','#ed9752','#6a3229'],.5,.7,.6)}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`+path(d,`url(#${id}clay)`,'#785343',2);
 let t='';for(let i=0;i<10;i++){const yy=y-h*(.06+i*.085);t+=path(`M${x-w*.56} ${yy}q${w*.5} ${-h*.1} ${w*1.1} 1`,'none','#6f4c3c',1.4)+path(`M${x-w*.56} ${yy-3}q${w*.5} ${-h*.1} ${w*1.1} 1`,'none','#e4b27a',1);for(let j=0;j<5;j++){const xx=x-w*.45+j*w*.22+(i%2)*w*.11;t+=path(`M${xx} ${yy-8}l-3 ${-h*.07}`,'none','#8e533b',1);}}
 t+=texture(seed,x-w*.55,x+w*.55,y-h,y,110,'#f2c38a',.8,.28);s+=group(t,'',`clip-path="url(#${id}c)"`);
 s+=path(`M${x-w*.25} ${y}V${y-h*.33}Q${x-w*.24} ${y-h*.57} ${x} ${y-h*.6}Q${x+w*.24} ${y-h*.57} ${x+w*.25} ${y-h*.33}V${y}Z`,'#3c342d','#e1ad6e',4)+path(`M${x-w*.18} ${y-3}v${-h*.23}q${w*.03} ${-h*.21} ${w*.18} ${-h*.22}q${w*.19} ${h*.03} ${w*.19} ${h*.22}v${h*.23}Z`,`url(#${id}fire)`)+ellipse(x,y-9,w*.2,10,'#efa964');
 for(let i=0;i<6;i++)s+=path(`M${x-w*.17+i*w*.065} ${y-8}q-8 -24 5 -51q-2 25 9 36`,'none',i%2?'#ffcf70':'#d96437',2);
 s+=path(`M${x-w*.14} ${y-h*.9}l-4 ${-h*.18}q${w*.12} ${-h*.04} ${w*.24} 0l-4 ${h*.18}`,'#b27851','#e3b37a',2)+ellipse(x-w*.02,y-h*1.08,w*.12,h*.025,'#534137','#d9ac75',1.8);
 s+=`<path d="M${x-w*.02} ${y-h*1.1}q-40 -80 6 -143t-11 -109" fill="none" stroke="#d5c9af" stroke-width="18" opacity=".13"/><path d="M${x-w*.02} ${y-h*1.1}q-40 -80 6 -143t-11 -109" fill="none" stroke="#dfd2b8" stroke-width="5" opacity=".23"/>`;return s;}
function vessel(x:number,y:number,w:number,h:number,seed:number){const id='pot'+seed;let a=`<defs>${radial(id,['#edbd7f','#ae6945','#704b3a'],.28,.2,.85)}</defs>`+path(`M${x-w*.24} ${y-h*.93}q-2 ${h*.16} ${-w*.18} ${h*.3}q${-w*.23} ${h*.31} 0 ${h*.58}q${w*.42} ${h*.1} ${w*.84} 0q${w*.23} ${-h*.27} 0 ${-h*.58}q${-w*.16} ${-h*.14} ${-w*.18} ${-h*.3}Z`,`url(#${id})`,'#704a38',1.4)+ellipse(x,y-h*.93,w*.25,h*.055,'#5b3e30','#e0aa6c',2);for(let k=0;k<3;k++)a+=path(`M${x-w*(.42-k*.02)} ${y-h*(.26+k*.1)}q${w*.4} ${h*.08} ${w*(.84-k*.04)} 0`,'none',k===1?'#503b2e':'#e5b67a',2);for(let k=0;k<5;k++){const xx=x-w*.35+k*w*.16;a+=path(`M${xx} ${y-h*.53}q${w*.05} ${-h*.11} ${w*.13} 0q${-w*.05} ${h*.1} ${-w*.13} 0Z`,'none','#694732',1.4);}return a;}

function dawnFar(p:Palette){const id='dawf';let s=sky(id,p)+moonBody(385,238,123,id)+cloudBands(id,'#e4bc99',43,7);
s+=mineral('dawfmesas','M-80 720L-40 482Q91 445 146 471L188 454L255 480L312 466Q390 487 422 550L498 559L577 620Q770 689 938 672Q1130 661 1266 545L1331 520L1386 479L1486 492L1528 460Q1660 456 1720 507L1779 500Q1880 520 1960 596V900H-80Z',['M0 481Q192 526 326 500L462 642L206 779H0Z','M1266 545L1386 479L1486 492L1536 656L1416 789L1260 753Z'],['M0 511Q195 555 353 528L427 591M0 539Q214 581 369 559L475 637M0 576Q215 605 411 602M0 627Q251 640 447 632','M1316 562L1399 528L1499 537M1286 603L1396 566L1538 582M1238 639Q1440 582 1640 644M1130 704Q1510 634 1910 706'],['#b89674','#9c715a','#53605a'],22);
s+=path('M0 774Q250 695 480 747T880 745Q1087 671 1250 700Q1120 776 973 818T670 898L0 959Z','#617d75')+path('M0 807Q285 722 515 780T958 780Q1091 722 1207 717','none','#e3cba6',3)+veil('M0 743Q284 704 501 741T987 745T1480 696T1920 737','#efd3aa',36,.14)+texture(4,0,1920,720,912,45,'#e5c79a',1,.2);return finish(id,p,s);}
function dawnMid(p:Palette){const id='dawm';let s=meadow(id,p,'#ad7c58');
// Terraced red earth exposes different sediment seams around the working kiln village.
s+=path('M981 969Q1047 927 1084 837Q1142 737 1295 759T1563 752T1920 785V1019Q1770 978 1573 985Q1374 1008 1200 994Q1070 1004 981 969Z','#a46649')+path('M1057 863Q1233 812 1381 833T1718 815T1920 849','none','#d7a16a',7)+path('M1068 895Q1233 847 1412 868T1758 850T1920 884','none','#704e3f',4)+path('M1060 929Q1213 888 1412 900T1758 889T1920 924','none','#c88f60',5);
s+=ellipse(1479,846,222,18,'#655844')+ellipse(1810,856,151,15,'#655844')+ellipse(1180,855,75,9,'#675c45');
s+=hut(119,791,257,222,1)+hut(354,797,177,158,2)+hut(1046,813,168,139,3)+clayKiln(1462,840,365,327,'kilnA',11)+clayKiln(1807,847,250,230,'kilnB',12);
s+=vessel(1174,852,110,138,1)+vessel(1280,875,75,96,2)+vessel(1655,862,81,101,3)+vessel(1886,904,129,153,4);
// Reed lattice drying shelves, woven baskets, stacked greenware, and one potter.
s+=path('M1087 811v-117h205v117M1087 731h205M1087 776h205','none','#5c4836',5)+path('M1092 699h195M1092 738h195M1092 783h195','none','#c7a474',2);for(let i=0;i<7;i++){s+=ellipse(1106+i*27,726,9,4,'#caa373','#805b43',1)+ellipse(1106+i*27,771,9,4,'#cba575','#805b43',1);}
s+=person(1220,831,57,'#4f6455',1)+person(1765,847,46,'#c4a173',1)+person(311,794,40,'#536356');
s+=path('M1213 830l42 3M1260 849h47M1260 850v14M1306 850v14','none','#bfa076',3)+ellipse(1284,842,27,7,'#77533c','#dfb77b',2)+vessel(1284,839,28,30,5);
// Nets and a dugout at the water margin tell the story beyond the architecture.
s+=path('M18 868Q176 894 334 861L297 889Q152 915 57 894Z','#3b4b40','#c9b18b',2)+path('M184 850v-88m0 0l-48 92m48-92l83 80','none','#b39569',3);for(let i=0;i<8;i++)s+=path(`M${142+i*17} ${853-i*2}l${39-i*5} ${-72+i*6}`,'none','#d6bd8e',.8);
s+=texture(33,0,1920,865,1027,86,'#e3bc85',1,.25)+twigs(923,906,260,21);return finish(id,p,s);}
function dawnNear(p:Palette){const id='dawn';let s=sideground(id,p,'#3f4b40')+reeds(10,1066,260,138,11)+vessel(1872,1094,173,176,91)+vessel(1733,1089,86,99,92)+rock(318,1081,71,'#716248','#c59c6b');s+=path('M1515 1068q145-37 301-9','none','#d2ae78',1.6);return finish(id,p,s);}

function cloudBronze(id:string){let s=scrollCloud(85,205,492,'#a6bbab')+scrollCloud(492,380,378,'#c5b383');s+=`<g fill="none" stroke="#b8b68c" opacity=".24"><circle cx="351" cy="316" r="139"/><circle cx="351" cy="316" r="119"/><path d="M192 316h318M351 157v318M253 218l196 196M253 414l196-196"/></g>`;for(let i=0;i<18;i++){const a=i/18*Math.PI*2;s+=ellipse(351+Math.cos(a)*139,316+Math.sin(a)*139,2,2,'#dac995');}return s;}
function bronzeFar(p:Palette){const id='brof';let s=sky(id,p,true)+stars(id,202,101,610)+cloudBronze(id);s+=path('M0 718Q120 653 221 680T461 650Q599 593 747 652T1010 612Q1126 530 1244 603T1500 536Q1620 488 1743 552T1920 525V1080H0Z','#24474b')+path('M0 782Q233 699 437 749T874 716T1311 678T1920 694V1080H0Z','#355955')+veil('M0 772Q229 735 440 766T920 743T1410 711T1920 732','#b2b8a0',40,.1);return finish(id,p,s);}
function taotie(x:number,y:number,w:number,h:number,c:string){let s='';for(const side of [-1,1])s+=path(`M${x+side*w*.06} ${y+h*.09}h${side*w*.3}v${h*.17}h${-side*w*.21}v${h*.17}h${side*w*.27}v${h*.32}h${-side*w*.33}v${-h*.16}h${side*w*.15}v${-h*.08}h${-side*w*.15}M${x+side*w*.13} ${y+h*.35}q${side*w*.19} ${-h*.15} ${side*w*.27} ${h*.04}q${-side*w*.19} ${h*.12} ${-side*w*.27} ${-h*.04}Z`,'none',c,1.7);s+=path(`M${x} ${y}v${h*.76}m-4 0h8m-12 ${-h*.11}h16`,'none',c,2);return s;}
function castBell(x:number,y:number,w:number,h:number,seed:number){const id='bell'+seed;let s=`<defs>${linear(id,['#d1b276','#4e7c6d','#234747','#a38a56'],0,0,1,0)}</defs>`+path(`M${x-w*.36} ${y-h*.84}q${w*.36} ${-h*.11} ${w*.72} 0q-9 ${h*.4} ${w*.18} ${h*.78}q${-w*.54} ${h*.15} ${-w*1.08} 0q${w*.27} ${-h*.38} ${w*.18} ${-h*.78}Z`,`url(#${id})`,'#dcc492',1.8)+path(`M${x-w*.38} ${y-h*.84}q${w*.38} ${-h*.13} ${w*.76} 0M${x-w*.5} ${y-h*.11}q${w*.5} ${h*.13} ${w} 0`,'none','#ead8a7',2)+path(`M${x-5} ${y-h*.88}v${-h*.18}q5 -11 10 0v${h*.18}`,'none','#c4a873',4)+taotie(x,y-h*.72,w*.74,h*.59,'#c6b67c');for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const side of [-1,1])s+=ellipse(x+side*w*(.13+j*.08),y-h*(.73-i*.14),2.7,4,'#e1c88c','#487366',1);s+=texture(seed,x-w*.3,x+w*.3,y-h*.8,y-h*.2,16,'#9cbd99',1.6,.3);return s;}
function bronzeMid(p:Palette){const id='brom';let s=meadow(id,p,'#405849');
s+=`<defs>${radial('broearth',['#c5ae72','#487e70','#1e4445'])}${linear('broBeam',['#916b45','#3c3c32','#755438'],0,0,0,1)}</defs>`;
// The circular solar standard is engraved, asymmetrical in light, and partly obscured by the bell rack.
s+=bronzeDisc(1515,520,236);for(let k=0;k<16;k++){const a=k*Math.PI/8,x=1515+Math.cos(a)*195,y=520+Math.sin(a)*195;s+=group(taotie(0,-17,33,31,'#c9b777'),`translate(${x} ${y}) rotate(${k*22.5+90})`);}
s+=path('M1036 827H1889L1920 859H985Z','#7e8b6d','#b7ad7e',2)+path('M1000 859H1920V892H946Z','#38554a','#aaa879',2)+path('M954 892H1920V924H906Z','#6c7a5c','#aaa879',2);for(let k=0;k<4;k++)s+=line(940-k*8,917+k*8,1918,917+k*8,'#b8b087',1,.6);
// The monumental timber rack is deliberately not a palace: curved double lintels and bronze dragon finials.
s+=path('M1080 819L1094 433Q1100 418 1113 430L1123 819ZM1791 819L1798 433Q1805 419 1819 432L1831 819Z','url(#broBeam)','#c0a675',2)+path('M1047 450Q1449 391 1864 449L1854 482Q1454 431 1059 483Z','url(#broBeam)','#cab078',2)+path('M1071 553Q1449 510 1839 550L1835 576Q1455 540 1074 579Z','url(#broBeam)','#c1a36c',2);
for(let i=0;i<24;i++){const x=1086+i*31;s+=path(`M${x} 450l8-9l9 10l8-8`,'none','#bba973',1.3);}
for(const x of [1050,1859])s+=path(`M${x} 451q-22-12-19-35q15 19 35 9q-5-19 9-27q3 33-3 45Z`,'#446e5d','#d3ba7c',2);
for(let i=0;i<7;i++){const x=1178+i*91,h=150-Math.abs(i-3)*19,y=730-Math.abs(i-3)*12; s+=line(x,470,x,y-h*1.04,'#b8b383',2)+castBell(x,y,70,h,80+i);}
for(let i=0;i<5;i++){const x=1220+i*107,h=72,y=620; s+=line(x,552,x,y-h*1.05,'#c9b787',1.5)+castBell(x,y,43,h,90+i);}
// Tripod ding with cast masks, patterned handles and blue-green corrosion.
s+=path('M1566 820q-21-44-16-90h189q5 47-18 90q-73 31-155 0Z','url(#broearth)','#c4af79',2)+ellipse(1645,730,97,21,'#254d46','#d5bd80',3)+path('M1571 745v-66q15-17 26 0v53m100 12v-66q15-17 26 0v53M1583 821l-8 52m70-43v49m62-57l9 50','none','#c1aa72',9)+taotie(1645,753,150,63,'#d2bd81');
s+=path('M91 836L115 683Q171 640 235 683L257 836Z','#6b5140','#b99160',2)+path('M134 826v-68q40-54 80 0v68Z','#a34730')+ellipse(173,798,30,35,'#e29446')+path('M149 810q-7-29 16-50q-3 24 15 34q1-32 19-44q-7 40 8 63Z','#f1be66');
s+=person(989,831,54,'#a29265')+person(1882,845,49,'#b49f71')+person(285,839,52,'#596c50',1)+texture(81,1010,1920,849,931,62,'#c9bc8b',.8,.25);
return finish(id,p,s);}
function bronzeNear(p:Palette){const id='bron';let s=sideground(id,p,'#183d3a')+reeds(4,1078,290,142,51)+reeds(1720,1084,210,112,52);s+=path('M1706 1080q-36-54-27-104h156q3 54-22 104Z','#375d50','#a9ac73',1.7)+taotie(1759,986,115,89,'#b5ac71');return finish(id,p,s);}

function philFar(p:Palette){const id='phif';let s=sky(id,p)+path('M0 638Q110 498 225 524Q335 451 461 530T714 532Q820 494 958 574T1230 564Q1396 447 1522 489T1771 465Q1872 450 1920 508V1080H0Z','#526d63')+path('M0 731Q210 622 369 674T697 643Q844 571 996 643T1355 637T1920 596V1080H0Z','#7b8e76')+veil('M0 702Q271 661 536 703T1032 680T1498 649T1920 665','#dce0c0',60,.23)+scrollCloud(412,283,422,'#d8d2ac');for(let i=0;i<5;i++)s+=group(bamboo(36+i*70,838,610-i*37,65,'#2f5548','#96b08a',500+i),'','opacity=".52"');for(let i=0;i<4;i++)s+=group(bamboo(1640+i*86,802,570+i*18,60,'#3d6753','#afbd92',515+i),'','opacity=".5"');return finish(id,p,s);}
function scholarScreen(x:number,y:number,w:number,h:number){let s=rect(x,y,w,h,'#713e38',2)+rect(x+7,y+8,w-14,h-17,'#9b5b46',1)+path(`M${x+12} ${y+13}h${w-24}v${h-27}h${24-w}Z`,'none','#c6a376',1);s+=path(`M${x+w*.15} ${y+h*.8}q${w*.5} ${-h*.21} ${w*.52} ${-h*.57}q${-w*.2} ${-h*.1} ${-w*.3} ${h*.03}q${w*.22} ${-h*.06} ${w*.28} ${h*.07}q${-w*.2} ${h*.13} ${-w*.15} ${h*.35}m${w*.1} ${-h*.08}q${w*.11} ${-h*.04} ${w*.17} ${h*.11}`,'none','#e0bc81',2);for(let k=0;k<7;k++)s+=path(`M${x+w*.47} ${y+h*.53}q${-w*(.13+k*.025)} ${h*.1} ${-w*(.09+k*.045)} ${h*(.2+k*.015)}`,'none','#c9a879',1);return s;}
function philMid(p:Palette){const id='phim';let s=meadow(id,p,'#6e8063');s+=path('M0 904Q250 842 510 867T964 882Q1137 852 1260 845L1235 930Q844 976 524 935T0 981Z','#406a5e')+waves(505,896,'#c7c7a2',49);
s+=pavilion(1495,820,770,357,p,1)+pavilion(1815,636,267,208,p,1)+path('M1016 827H1919V850H998Z','#9ca385','#d0c59e',2)+path('M1094 851H1920V872H1081Z','#5b6650','#ada783',1.5);
for(let k=0;k<4;k++)s+=scholarScreen(1204+k*139,645,122,174);
s+=path('M1046 814V674h105v140M1053 681h91M1053 727h91M1053 773h91','none','#526047',5);for(let j=0;j<3;j++)for(let i=0;i<8;i++){const xx=1058+i*10,yy=687+j*46;s+=rect(xx,yy,6,30,i%2?'#c6ad76':'#dcbd82',1)+line(xx+2,yy+4,xx+2,yy+25,'#77634a',.8);}
s+=path('M1009 810h167v12h-167M1022 822v22m137-22v22','none','#6c654a',5)+ellipse(1113,805,16,3,'#dfcda2')+path('M1096 805v-7h33v7','none','#b39b68',2);
s+=person(1085,803,58,'#c5c1a0',1)+person(1769,821,60,'#5c6d57',1)+person(1187,830,49,'#ad8361')+rock(1004,865,56,'#657359','#ada884');
s+=pine(1833,798,274,530)+bamboo(1876,852,433,82,'#375b44','#a0ae79',541)+bamboo(42,872,518,84,'#3c5940','#aab780',540)+hut(250,837,125,90,91);
// Low stone stepping path follows the water rather than carving a hard stripe through the courtyard.
for(let i=0;i<7;i++){const x=1124-i*66,y=896+i*7;s+=path(`M${x-18} ${y}l30-7l28 6l-12 9l-44 1Z`,'#b4b294','#6b7b61',1);}
s+=texture(541,0,1920,864,1033,71,'#d7cba1',.9,.22);return finish(id,p,s);}
function philNear(p:Palette){const id='phil';let s=sideground(id,p,'#294b3d')+bamboo(-12,1110,255,60,'#2a4637','#a2a875',551)+bamboo(1921,1100,324,63,'#2a4b3a','#94a473',552)+reeds(0,1080,260,105,553)+rock(1654,1080,78,'#5a7254','#b6b186');return finish(id,p,s);}

function qinFar(p:Palette){const id='qinf';let s=sky(id,p)+scrollCloud(100,225,518,'#cdbda3')+scrollCloud(1030,240,374,'#cdbda3');s+=mineral('qinfcliffs','M0 626L90 598L164 534L279 513L353 529L439 482L541 488L636 568L781 611L860 575L976 603L1064 558L1174 529L1255 530L1373 577L1497 515L1610 470L1696 496L1787 477L1920 571V900H0Z',['M440 483L501 537L527 625L640 785H797L661 566L541 488Z','M1496 518L1610 470L1642 562L1602 648L1695 756L1484 782Z'],['M12 660Q220 569 387 585L488 562M0 702Q271 630 475 632L566 688','M998 635L1168 589L1261 613L1377 642M1432 613L1563 553L1657 577L1738 564'],['#b1a188','#758179','#4f6561'],612)+veil('M0 757Q302 693 572 745T1115 719T1618 704T1920 734','#d9ccb1',56,.16);return finish(id,p,s);}
function masonry(x:number,y:number,w:number,h:number,seed:number){let s='';for(let row=0;row<h/22;row++){const yy=y+row*22;s+=line(x,yy,x+w,yy,'#b8976e',.8,.5);for(let col=0;col<w/51;col++){const xx=x+col*51+(row%2)*24;if(xx<x+w)s+=line(xx,yy,xx+1,Math.min(yy+22,y+h),'#ad8a65',.8,.45);}}return s;}
function qinMid(p:Palette){const id='qinm';let s=meadow(id,p,'#827962');
// The wall runs into the horizon at left and swells into massive defensive terraces at right.
s+=path('M0 718L383 672L641 700L1070 633L1920 661V837H0Z','#7b715d','#c2ae84',1.2)+path('M0 729L383 685L641 714L1070 647L1920 675','none','#d3bd8e',5);s+=masonry(0,749,1920,91,81);
for(let i=0;i<34;i++){const x=i*58,y=721-Math.sin(i/33*Math.PI)*54;s+=rect(x,y-28,40,33,'#9b8566')+line(x+1,y-28,x+39,y-28,'#d2bc8e',2);}
// Steep battered gate piers, door studs and two square timber guard floors.
s+=path('M1132 839L1190 503H1664L1739 839Z','#78654d','#cab17d',2)+path('M1168 839L1216 530H1285L1254 839Z','#a38a61')+path('M1645 534L1697 839H1739L1664 503Z','#3f5149');
s+=masonry(1200,553,465,272,91)+path('M1336 841V688Q1337 624 1419 621Q1503 624 1504 688V841Z','#243b39','#b99a68',3)+path('M1357 838V688Q1360 648 1419 647V838ZM1425 647Q1480 648 1483 688V838H1425Z','#603f31','#ad8a55',1.3);
for(let row=0;row<8;row++)for(let col=0;col<5;col++){const x=1370+col*23,y=683+row*19;s+=ellipse(x,y,2.5,2.5,'#bda272');}
s+=pavilion(1423,559,574,300,p,2)+pavilion(259,720,250,193,p,1)+pavilion(1830,724,253,203,p,1);
s+=path('M1127 822h633v25h-633M1106 847h674v23h-674','none','#c4ac7d',5)+path('M1335 849H1510L1787 1080H654Z','#ada17c')+path('M1335 849L654 1080M1510 849L1787 1080','none','#d3bf92',3);
for(let i=0;i<7;i++){const y=872+i*i*4;s+=path(`M${1287-i*i*8} ${y}h${264+i*i*20}`,'none','#867d61',1.2);}s+=path('M1361 864L953 1080M1479 865L1556 1080','none','#776c52',4);
for(const [x,y] of [[1188,470],[1660,479],[283,628],[1810,626]]){s+=line(x,y-104,x,y+90,'#bda97a',3)+path(`M${x} ${y-98}q45-12 79-1l-15 79l-24-14l-39 12Z`,'#9b4135','#bf9968',1.5)+path(`M${x+14} ${y-88}v46m-7-30h36m-30 22h28`,'none','#d7bb81',1.8)+path(`M${x-6} ${y-111}l6-16l6 16Z`,'#cfb780');}
s+=person(1265,825,56,'#384f48')+person(1582,825,56,'#354c46')+line(1276,827,1276,750,'#b8ab7f',2)+line(1594,828,1594,750,'#b8ab7f',2);
s+=texture(700,0,1100,849,1030,56,'#c8ba8e',1,.24);return finish(id,p,s);}
function qinNear(p:Palette){const id='qin';let s=sideground(id,p,'#334940')+rock(248,1090,92,'#6d7257','#b5a675')+twigs(20,1046,370,730)+twigs(1605,1041,299,731);return finish(id,p,s);}

function hanFar(p:Palette){const id='hanf';let s=sky(id,p)+scrollCloud(1070,247,597,'#e8dfbd')+scrollCloud(1189,412,454,'#e3cf9c')+path('M0 612Q240 525 421 600T819 589T1176 567T1560 612T1920 548V1080H0Z','#9c9e80');
s+=path('M0 747Q268 467 587 669Q880 868 1182 658Q1513 446 1920 670V1080H0Z','#d3b982')+path('M0 747Q268 467 587 669Q880 868 1182 658Q1513 446 1920 670','none','#f0dbac',3)+path('M0 747Q268 593 522 734Q790 898 1182 658Q1350 606 1490 641Q1220 854 887 885T0 970Z','#aa956a')+path('M0 849Q247 725 444 804T823 843T1255 790T1672 756T1920 819V1080H0Z','#c1ad7d');
for(let i=0;i<13;i++)s+=path(`M${-70+i*11} ${777+i*9}Q${211+i*13} ${669+i*11} ${493+i*8} ${797+i*8}`,'none','#e3c898',.9);
s+=veil('M0 636Q238 555 478 631T966 655T1430 568T1920 626','#f1e0b7',35,.15);return finish(id,p,s);}
function queTower(x:number,y:number,w:number,h:number,p:Palette){let s=path(`M${x-w*.43} ${y}l${w*.09} ${-h*.73}h${w*.68}l${w*.09} ${h*.73}Z`,'#9a805d','#e0c595',2)+path(`M${x+w*.12} ${y-h*.73}h${w*.22}l${w*.09} ${h*.73}h${-w*.24}Z`,'#756f51');s+=masonry(x-w*.32,y-h*.69,w*.64,h*.65,2);s+=rect(x-w*.4,y-h*.75,w*.8,h*.085,'#ac9064');for(let i=0;i<5;i++)s+=rect(x-w*(.49-i*.025),y-h*(.79+i*.035),w*(.98-i*.05),h*.025,i%2?'#ceb385':'#5e6250');s+=fineRoof(x,y-h*.98,w*1.15,h*.14,'#536957','#e2c18a','#809077');s+=path(`M${x-w*.19} ${y-h*.52}q${w*.08} ${-h*.12} ${w*.17} ${-h*.05}q${w*.18} ${-h*.03} ${w*.2} ${h*.08}q${-w*.15} ${-h*.05} ${-w*.22} ${h*.08}q${-w*.1} ${h*.07} ${-w*.15} ${-h*.02}m${w*.12} ${h*.01}l${w*.1} ${h*.06}`,'none','#d2b882',2);return s;}
function hanMid(p:Palette){const id='hanm';let s=meadow(id,p,'#b7a275');
s+=path('M0 861Q186 798 368 846T684 879Q458 935 263 923T0 964Z','#457e72')+path('M0 876Q194 819 358 861T608 890','none','#d8d5a7',2.5)+waves(810,894,'#c3c69b',47);
s+=queTower(1211,838,193,440,p)+queTower(1691,838,204,489,p)+queTower(1825,836,89,258,p)+path('M1084 832h728v21h-746Z','#877856','#dfc694',1.6)+pavilion(1855,829,239,195,p,1);
for(const [x,y,h] of [[83,855,352],[243,866,313],[357,859,263],[1822,810,254]])s+=palm(x,y,h);
s+=hut(491,829,129,98,9);
for(let i=0;i<5;i++){const x=1325+i*64,y=854+(i%2)*6;s+=path(`M${x} ${y}q4-23 14-27q10-12 20 0q8 11 17 9l8-30l10-7l14 6l-12 6l-5 34l-10 5l-5 26h-4l-2-26h-21l-9 28h-5l4-29h-16l-6 24h-5l3-29Z`,'#4e5c47','#8f8d65',1)+path(`M${x+13} ${y-22}h20l5 15h-28Z`,'#a96443','#d9b274',1)+line(x+71,y-26,x+88,y-17,'#ad9e74',1);}
s+=person(1300,863,44,'#657257')+texture(811,700,1910,877,1038,70,'#ede0b5',.9,.25)+twigs(526,937,180,92);return finish(id,p,s);}
function hanNear(p:Palette){const id='han';let s=sideground(id,p,'#354f42')+reeds(-20,1090,353,151,815)+palm(-46,1120,277)+vessel(1878,1114,115,142,815);return finish(id,p,s);}

function weiFar(p:Palette){const id='weif';let s=sky(id,p)+path('M0 591Q93 482 164 493L245 454Q280 462 329 566L370 537Q439 566 500 705L642 693Q775 635 859 656Q973 581 1057 624L1121 580Q1186 585 1236 686L1368 612Q1489 502 1578 547L1676 487Q1783 500 1920 627V1080H0Z','#8a9a8c')+path('M0 757Q241 660 477 730T903 716Q1034 638 1190 708T1517 662T1920 687V1080H0Z','#a9b5a0')+veil('M0 697Q226 624 479 702T949 679T1411 637T1920 665','#eee9d0',67,.28)+veil('M0 792Q249 734 521 782T1040 765T1518 744T1920 760','#edead5',41,.3)+scrollCloud(187,258,519,'#e5e3c9');s+=heron(382,383,45)+heron(458,351,37)+heron(533,390,28);return finish(id,p,s);}

function cliffFacet(x:number,y:number,w:number,h:number,seed:number){
 const r=rand(seed),uid='cliff'+seed,shape=`M${x-w*.52} ${y}Q${x-w*.43} ${y-h*.23} ${x-w*.5} ${y-h*.43}L${x-w*.34} ${y-h*.58}Q${x-w*.36} ${y-h*.78} ${x-w*.2} ${y-h*.86}L${x-w*.04} ${y-h*.84}L${x+w*.1} ${y-h}Q${x+w*.28} ${y-h*.97} ${x+w*.34} ${y-h*.75}L${x+w*.48} ${y-h*.7}Q${x+w*.4} ${y-h*.4} ${x+w*.59} ${y-h*.21}L${x+w*.47} ${y}Z`;
 let s=`<defs>${linear(uid,['#a7b685','#709778','#2a5953'],0,0,1,1)}<clipPath id="${uid}c"><path d="${shape}"/></clipPath></defs>`+path(shape,`url(#${uid})`,'#568367',1.1);
 s+=path(`M${x+w*.1} ${y-h}Q${x+w*.1} ${y-h*.75} ${x-w*.04} ${y-h*.6}L${x+w*.13} ${y-h*.45}L${x+w*.06} ${y-h*.2}L${x+w*.2} ${y}H${x+w*.47}L${x+w*.59} ${y-h*.21}Q${x+w*.4} ${y-h*.4} ${x+w*.48} ${y-h*.7}L${x+w*.34} ${y-h*.75}Q${x+w*.28} ${y-h*.97} ${x+w*.1} ${y-h}Z`,'#3e705d');
 let t='';for(let i=0;i<7;i++){const u=i/7,xx=x-w*.43+u*w*.5,yy=y-h*(.73+r()*.12),len=h*(.55+r()*.3);t+=path(`M${xx} ${yy}l${w*(.01+r()*.04)} ${len*.19}l${-w*(.02+r()*.06)} ${len*.14}q${w*.03} ${len*.1} ${w*(.02+r()*.04)} ${len*.26}l${-w*(.01+r()*.05)} ${len*.21}`,'none',i%2?'#bad09c':'#305f50',i%2?.7:1.2);}
 for(let j=0;j<5;j++){const yy=y-h*(.13+j*.15);t+=path(`M${x-w*.49} ${yy}q${w*.16} ${-h*.03} ${w*.3} ${-h*.015}t${w*.22} ${-h*.02}`,'none','#b2bf8b',1.1);}
 s+=group(t,'',`clip-path="url(#${uid}c)" opacity=".47"`);
 s+=path(`M${x-w*.34} ${y-h*.58}Q${x-w*.36} ${y-h*.78} ${x-w*.2} ${y-h*.86}L${x-w*.04} ${y-h*.84}L${x+w*.1} ${y-h}`,'none','#c5ca94',1.3);
 for(let j=0;j<5;j++){const xx=x-w*.32+j*w*.13,yy=y-h*.04-r()*h*.05;s+=ellipse(xx,yy,w*.065,h*.018,j%2?'#557d53':'#78965e');}
 return `<defs><linearGradient id="${uid}fade" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="white"/><stop offset=".57" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="${uid}fadeM"><rect x="${x-w*.7}" y="${y-h}" width="${w*1.4}" height="${h}" fill="url(#${uid}fade)"/></mask></defs>`+group(s,'',`mask="url(#${uid}fadeM)" opacity=".56"`);
}
function scoped(s:string,prefix:string){return s.replace(/\bid="([^"]+)"/g,(_m,id)=>'id="'+prefix+id+'"').replace(/url\(#([^)]+)\)/g,(_m,id)=>'url(#'+prefix+id+')');}

function weiMid(p:Palette){const id='weim';let s=meadow(id,p,'#799281');
s+=mineral('weimcliff','M1017 862L1072 710Q1107 654 1110 588L1148 516L1139 405Q1173 340 1217 362L1260 272L1306 281L1341 248Q1387 263 1404 305L1442 298L1470 353L1531 346L1565 389L1590 379Q1625 396 1669 467L1717 458L1770 546Q1817 582 1844 567L1897 627L1956 608V989H1017Z',['M1260 272L1306 281L1335 384L1304 475L1331 570L1281 644L1309 778L1210 907H1049L1110 588L1148 516L1139 405L1217 362Z','M1387 280L1420 375L1460 402L1441 490L1479 549L1437 659L1475 769L1407 855H1514L1550 660L1512 530L1565 389L1531 346L1470 353L1442 298Z','M1669 467L1717 458L1770 546L1742 645L1817 780L1920 831V983H1644L1610 791L1647 691L1625 576Z'],['M1166 455L1207 418L1259 405L1296 343M1131 568L1193 535L1257 535L1314 488M1110 659L1193 637L1241 661L1303 615M1090 756L1171 726L1277 750','M1343 330L1360 412L1349 491L1381 562L1361 664L1390 719M1425 428L1441 496L1420 561L1443 612M1484 450L1494 535L1468 596L1484 689','M1563 491L1597 545L1579 627L1607 699L1576 796M1679 547L1697 608L1686 654L1730 728M1753 627L1797 652L1787 725L1831 782'],['#bdc38b','#648f68','#1e4c4d'],885);
for(const [x,y,w,h,k]of [[1195,643,156,235,1],[1278,492,148,210,2],[1384,571,176,261,3],[1510,618,157,223,4],[1628,694,174,232,5],[1801,763,209,216,6],[1146,826,147,217,7],[1327,837,176,236,8],[1701,923,190,222,9],[1844,940,216,242,10]])s+=cliffFacet(x,y,w,h,1200+k);
// The shrine is small, embedded into the cliff, with the rock still dominating its silhouette.
s+=cave(1531,789,181,184,'#a08f6b')+path('M1409 789h246v14h-246M1429 803h205v14h-205','none','#c8bc92',3)+pavilion(1815,768,184,127,p,1);
s+=path('M1281 491Q1295 582 1263 654Q1247 698 1265 733Q1281 779 1241 854L1251 857Q1292 779 1275 733Q1257 698 1273 654Q1306 582 1292 493Z','#c9dcc2')+path('M1285 493Q1299 582 1268 654Q1251 698 1270 733Q1286 779 1246 854','none','#f4f0d4',2)+path('M1240 853Q1183 882 1106 894Q985 915 869 913Q650 945 447 938Q209 931-30 982L-30 1014Q232 962 441 964Q672 977 884 938Q1081 937 1170 906Q1232 889 1256 858Z','#7caa96')+path('M1245 857Q1145 907 1027 909Q871 908 771 935T467 952Q183 947-20 994','none','#d1dfc0',1.8)+waves(1210,946,'#b4d0b3',40);
s+=ellipse(1245,856,28,7,'#bfdbbe')+rock(1175,900,37,'#537f5b','#adb686')+rock(1134,916,29,'#4b7657','#a9b485');
s+=pine(1317,317,153,892)+pine(1439,427,122,893)+pine(1747,571,171,894)+pine(1073,795,143,895)+pine(1885,845,170,896);
s+=rock(177,870,140,'#58765d','#abb48b')+pine(137,843,307,901)+pavilion(281,814,181,147,p,1)+person(1140,874,43,'#d1ceb0')+person(1180,859,39,'#8f967c');
s+=rock(1088,982,82,'#598263','#a0ad7e')+rock(1211,996,70,'#4b765a','#9aab7c')+rock(1458,1001,94,'#426a56','#8d9e74');
s+=veil('M1000 820Q1260 779 1489 825T1920 795','#d7dfc5',35,.14)+texture(905,0,1000,894,1038,69,'#d3dac0',.9,.2);return finish(id,p,s);}
function weiNear(p:Palette){const id='wei';let s=sideground(id,p,'#244a3e')+pine(17,1090,223,910)+rock(1632,1097,88,'#4b7355','#b5be8f')+pine(1938,1082,259,911)+reeds(60,1086,295,111,912);return finish(id,p,s);}

function tangFar(p:Palette){const id='tanf';let s=sky(id,p,true)+moonBody(374,249,103,id)+stars(id,920,112,661)+scrollCloud(113,433,492,'#b8b7a2')+scrollCloud(1002,235,665,'#c0b08b');
// Distant palace terraces make a city horizon; mountain silhouettes are deliberately absent.
for(let j=0;j<3;j++){const base=729+j*50;let q='';for(let i=0;i<9;i++){const x=i*261-95+(j%2)*75,w=190+(i%3)*46,h=62+(i%4)*22;q+=rect(x-w*.39,base-h*.5,w*.78,h*.5,j===0?'#264b52':'#3a5b56')+path(`M${x-w*.6} ${base-h*.44}Q${x-w*.35} ${base-h*.65} ${x-w*.24} ${base-h}H${x+w*.24}Q${x+w*.35} ${base-h*.65} ${x+w*.6} ${base-h*.44}Z`,j===0?'#234951':'#345650','#738571',1);for(let k=0;k<7;k++)q+=rect(x-w*.31+k*w*.1,base-h*.39,w*.035,h*.22,'#dbbd7f',1);}s+=group(q,'',`opacity="${.44+j*.12}"`);}
s+=pagodaSmall(892,726,107)+veil('M0 794Q304 745 610 783T1209 772T1920 764','#d8b579',38,.12);return finish(id,p,s);}
function silkLantern(x:number,y:number,r:number){const id='lan'+Math.round(x)+'_'+Math.round(y);return `<defs>${radial(id,['#ffe6a0','#e6a457','#a64b35'],.45,.4,.8)}</defs>`+ellipse(x,y,r,r*1.3,`url(#${id})`,'#e8c183',1.2)+path(`M${x-r*.6} ${y-r*1.12}h${r*1.2}M${x-r*.6} ${y+r*1.12}h${r*1.2}M${x} ${y+r*1.3}v${r*.9}`,'none','#bf8b51',1.8)+path(`M${x-r*.25} ${y-r}q${-r*.35} ${r} 0 ${r*2}M${x+r*.25} ${y-r}q${r*.35} ${r} 0 ${r*2}`,'none','#e7b276',.8);}
function marketShop(x:number,y:number,w:number,h:number,seed:number,p:Palette){let s=pavilion(x,y,w,h,p,1);s+=path(`M${x-w*.45} ${y-h*.23}q${w*.42} 10 ${w*.9} 0l${w*.07} ${h*.14}q${-w*.5} 19 ${-w*1.04} 0Z`,seed%2?'#ad5e47':'#d0aa6e','#dcc48a',1.3);for(let i=0;i<5;i++)s+=path(`M${x-w*.4+i*w*.2} ${y-h*.22}l-4 ${h*.13}`,'none','#e2c38b',1.4);s+=rect(x-w*.4,y-h*.08,w*.8,h*.04,'#aa8153')+silkLantern(x-w*.43,y-h*.28,8)+silkLantern(x+w*.43,y-h*.28,8);for(let k=0;k<7;k++)s+=ellipse(x-w*.3+k*w*.095,y-h*.09,5,3,k%2?'#d0ae70':'#c67a4e');return s;}
function tangMid(p:Palette){const id='tanm';let s=meadow(id,p,'#59685c');
// A horizontal palace ensemble, nested terraces, rich tile roofs and inhabited galleries.
s+=path('M1244 489H1751L1791 677H1194Z','#4f6555','#9fa982',1.5)+path('M1257 554H1740V607H1234Z','#839474','#b3bb91',1.4)+masonry(1242,557,505,67,115)+pavilion(1501,550,514,275,p,2)+pavilion(1495,798,868,359,p,1)+pavilion(1083,829,247,218,p,1)+pavilion(1856,829,261,228,p,1);
s+=path('M1065 802H1920V828H1022Z','#aa9b78','#d9c48e',1.5)+path('M1025 829H1920V855H982Z','#617465','#bcb792',1.5)+path('M988 856H1920V883H942Z','#9a9374','#d5c393',1.5);
for(let i=0;i<22;i++){const x=1012+i*44;s+=path(`M${x} 833v28m-6-20h12m-6-17v-10`,'none','#d1bb88',2)+ellipse(x,813,3,3,'#e1ca90');}
s+=marketShop(103,838,243,251,1,p)+marketShop(322,844,184,179,2,p)+marketShop(481,844,136,133,3,p);
// Multiple hanging lamps remain attached to roofs; sparse floating lights never form a neon ring.
s+=path('M24 661Q282 772 538 745M1021 611Q1431 781 1900 647','none','#b9a06d',1.5);for(let i=0;i<10;i++){const t=i/9,x=1040+t*824,y=616+114*4*t*(1-t)+t*28;s+=line(x,y,x,y+17,'#bd9b68',1.2)+silkLantern(x,y+31,10+i%2*2);}for(let i=0;i<8;i++){const t=i/7,x=40+490*t,y=670+4*t*(1-t)*40+t*70;s+=line(x,y,x,y+17,'#b99961',1)+silkLantern(x,y+28,8);}
for(let i=0;i<16;i++){const x=1110+i*48,y=820+(i%3)*9;s+=person(x,y,31+i%3*3,['#b69c6e','#d0b78b','#56796a','#b77555'][i%4],i%2);}s+=person(263,858,43,'#ceb48a')+person(344,863,41,'#8cba98',1)+person(426,859,34,'#c19067');
s+=path('M0 932Q221 867 447 907T885 914T1379 883T1920 914','none','#c9b883',2)+texture(930,0,1920,871,1033,79,'#d5bc86',.9,.27);
// Warm pools of reflected lamplight lie on wet paving at the edge of the main route.
for(let i=0;i<17;i++){const x=i<8?48+i*58:1101+(i-8)*90,y=900+(i%3)*16;s+=ellipse(x,y,19+(i%4)*7,3,'#c7a66a');}
return finish(id,p,s);}
function tangNear(p:Palette){const id='tang';let s=sideground(id,p,'#243d38')+reeds(-10,1100,270,125,941)+peony(89,1011,57,1)+peony(189,1046,37,2)+peony(1834,1034,52,3)+peony(1756,1061,38,4);s+=path('M90 1080l-4-50M1834 1080v-37','none','#48674e',4);return finish(id,p,s);}

function songFar(p:Palette){const id='sonf';let s=sky(id,p)+path('M0 589Q194 492 347 551T671 560T982 544Q1156 452 1330 539T1641 505T1920 535V1080H0Z','#9aaea2')+path('M0 684Q215 617 399 669T789 652T1153 641T1491 618T1920 646V1080H0Z','#acbdb0')+veil('M0 628Q260 596 536 635T1103 604T1650 582T1920 609','#edf0d8',65,.4);
for(let j=0;j<2;j++){let q='';for(let i=0;i<10;i++){const x=i*211-50+(j%2)*70,y=739+j*52,w=130+(i%3)*32;q+=rect(x,y-49,w,85,'#6d9284')+path(`M${x-9} ${y-46}L${x+w*.22} ${y-83}L${x+w*.71} ${y-87}L${x+w+10} ${y-49}Z`,'#5b8178','#bdcbb4',1)+windowGrid(x+8,y-35,w-12,65,4,2,'#9caa92','#d1ccb0');}s+=group(q,'',`opacity="${.24+j*.12}"`);}
s+=veil('M0 783Q281 755 545 781T1114 757T1665 735T1920 766','#e6e8cf',30,.28);for(let i=0;i<31;i++){const x=(i*143)%1920,y=100+(i*71)%580;s+=line(x,y,x-18,y+50,'#eff0d6',.8,.18);}return finish(id,p,s);}
function riverHouse(x:number,y:number,w:number,h:number,seed:number,p:Palette){let s=path(`M${x-w*.43} ${y}V${y-h*.68}h${w*.86}V${y}Z`,seed%2?'#a8ac8a':'#bcb591','#738b77',1.5)+path(`M${x+w*.43} ${y-h*.68}l${w*.13} 17v${h*.68-17}h${-w*.13}Z`,'#597c70');s+=fineRoof(x,y-h*.91,w,h*.25,'#4e726b','#bfd0b3','#788f7a');s+=rect(x-w*.44,y-h*.32,w*.88,7,'#5b7967')+rect(x-w*.44,y-9,w*.88,9,'#7c9075');for(let j=0;j<2;j++)for(let i=0;i<3;i++){const xx=x-w*.34+i*w*.24,yy=y-h*(.6-j*.32);s+=lattice(xx,yy,w*.17,h*.2,'#778e73',i===1?'#bcb18b':'#708e79');}for(let k=0;k<4;k++)s+=line(x-w*.43+k*w*.286,y-h*.66,x-w*.43+k*w*.286,y-8,'#66836e',3);s+=path(`M${x-w*.46} ${y-h*.29}l${w*.92} 0l${w*.08} ${h*.15}q${-w*.5} 6 ${-w*1.08} 0Z`,seed%2?'#a9976d':'#b3b08b','#d9d0ab',1.3);for(let i=0;i<9;i++)s+=line(x-w*.42+i*w*.105,y-h*.29,x-w*.48+i*w*.12,y-h*.14,'#617966',.8,.6);return s;}
function sampan(x:number,y:number,w:number,p:Palette,covered=true){let s=path(`M${x-w*.53} ${y-4}Q${x} ${y+w*.04} ${x+w*.53} ${y-7}L${x+w*.37} ${y+w*.1}Q${x} ${y+w*.18} ${x-w*.37} ${y+w*.1}Z`,'#456659','#b2b393',1.5)+path(`M${x-w*.48} ${y+1}Q${x} ${y+w*.09} ${x+w*.47} ${y-1}`,'none','#d2c9a5',1);if(covered){s+=path(`M${x-w*.24} ${y-3}q${-w*.01} ${-w*.34} ${w*.24} ${-w*.34}q${w*.25} 0 ${w*.24} ${w*.34}Z`,'#9ba584','#c8c3a0',1.5);for(let k=0;k<8;k++)s+=path(`M${x-w*.21+k*w*.06} ${y-4}q-3 ${-w*.31} 10 ${-w*.29}`,'none','#5d7966',.9);}s+=person(x+w*.35,y-2,w*.29,'#5f7864',1)+line(x+w*.36,y-w*.18,x+w*.68,y+w*.16,'#a9ad88',1.6);return s;}
function songMid(p:Palette){const id='sonm';let s=meadow(id,p,'#94a78d');
s+=path('M0 837Q260 794 497 837T919 849T1355 815T1920 831V1080H0Z','#698f80')+path('M0 874Q288 829 523 874T941 883T1380 852T1920 868','none','#c5cead',2)+waves(960,846,'#d5d9ba',91);
// Water street is present on both banks, at several scales and with working awnings.
s+=riverHouse(78,826,207,341,1,p)+riverHouse(291,842,222,247,2,p)+riverHouse(444,837,129,158,3,p)+riverHouse(1823,774,225,286,4,p)+riverHouse(1615,754,172,208,5,p)+riverHouse(1432,756,162,178,6,p)+riverHouse(1255,774,156,157,7,p);
s+=group(scoped(riverHouse(78,826,207,341,1,p)+riverHouse(291,842,222,247,2,p),'reflection'),'translate(0 1210) scale(1 -.45)','opacity=".14"');
s+=group(bridge(1438,879,858,229).replace(/data-layer="/g,'data-layer="reflection-'),'translate(0 1280) scale(1 -.46)','opacity=".11"');
s+=path('M0 827Q242 833 540 848L532 870Q236 852 0 851ZM1166 785L1920 780V806H1154Z','#5b7d6b','#c1c3a0',1.4);
// The stone quay grows into a supported approach; the old water paintings stay.
s+=group(path(surfaceRibbonLocal('song',0,1009,25,27),'#9da486','#c3c5a5',1.1)+path(surfacePathLocal('song',0,1009,27),'none','#536f60',9),'','data-layer="song-quay-approach"');
for(const xx of [630,790,925]){const yy=surfaceLocal('song',xx).y+27;s+=path(`M${xx-9} ${yy}v${Math.max(10,980-yy)}h22V${yy}Z`,'#667d67','#afba98',1);}
s+=bridge(1438,879,858,229,'back');
// Interlocking timber ribs under the arch, drawn with the same parabola as the deck.
for(let i=0;i<15;i++){const t=.07+i*.06,xx=1009+858*t,yy=879-229*1.88*2*t*(1-t);s+=path(`M${xx} ${yy+8}l24 34l${-46} -16m22 16l29-32`,'none','#8f9d7d',2.4);}
s+=sampan(1351,956,192,p,true)+sampan(1631,1011,151,p,false)+sampan(1048,915,126,p,true)+sampan(372,922,137,p,true);
s+=path('M0 982Q255 948 510 985T943 1001T1391 969T1920 993V1080H0Z','#526f60')+path('M0 982Q255 948 510 985T943 1001T1391 969T1920 993','none','#a7b694',2.2);
for(let i=0;i<9;i++){const x=27+i*49,y=852+i%3*5;s+=person(x,y,31+i%2*5,i%3?'#728a6b':'#b7a075',i%2);}s+=path('M37 852h342v13H37m18 0l-24 16h327l21-16M75 882v26m236-26v26','none','#8ea284',3)+rect(146,836,29,27,'#9eab86')+path('M146 836l29 27m-29 0l29-27','none','#708767',1.3)+rect(185,845,24,18,'#9da981')+ellipse(233,858,14,5,'#6d8767','#c9c7a0',1.2);
s+=person(1802,804,38,'#c7bc94')+person(1882,803,35,'#6e856a');
s+=path('M222 717v72m0-70q28-8 52 0v68q-26 8-52 0','none','#647c65',2)+path('M229 731h38m-38 11h38m-38 11h38m-38 11h38','none','#c2be94',1);
s+=willow(-36,854,548,1)+willow(1962,851,405,-1)+reeds(11,919,190,87,970)+texture(975,0,1920,890,1033,56,'#d0d4b3',.9,.2);return finish(id,p,s);}
function songNear(p:Palette){const id='song';let s=sideground(id,p,'#2f5143')+reeds(18,1084,253,135,981)+reeds(1688,1082,233,112,982)+rock(305,1102,81,'#56765c','#b4bc91')+heron(1781,1031,86);return finish(id,p,s);}

export function scenesEarly():SceneArt[]{
const palettes:Record<string,Palette>={
 dawn:{sky:'#474d56',ink:'#273a38',light:'#f0cc8e',accent:'#c57b4c'},bronze:{sky:'#142f3b',ink:'#1c3638',light:'#e6cf96',accent:'#a96342'},phil:{sky:'#647f79',ink:'#263d39',light:'#e2d5ae',accent:'#994e42'},qin:{sky:'#4d5659',ink:'#2b3438',light:'#edb879',accent:'#a94c3c'},han:{sky:'#8fa5a2',ink:'#294c43',light:'#f3d39a',accent:'#49a090'},wei:{sky:'#9caaa0',ink:'#2b403b',light:'#ede6d0',accent:'#8e7373'},tang:{sky:'#112c40',ink:'#292d38',light:'#f1cf8d',accent:'#bd5442'},song:{sky:'#bec4af',ink:'#304647',light:'#ece5d0',accent:'#98735b'}};
const makers:Record<string,(p:Palette)=>[string,string,string]>={dawn:p=>[dawnFar(p),dawnMid(p),dawnNear(p)],bronze:p=>[bronzeFar(p),bronzeMid(p),bronzeNear(p)],phil:p=>[philFar(p),philMid(p),philNear(p)],qin:p=>[qinFar(p),qinMid(p),qinNear(p)],han:p=>[hanFar(p),hanMid(p),hanNear(p)],wei:p=>[weiFar(p),weiMid(p),weiNear(p)],tang:p=>[tangFar(p),tangMid(p),tangNear(p)],song:p=>[songFar(p),songMid(p),songNear(p)]};
const captions:Record<string,string>={dawn:'曙光入陶：河谷、窑火与彩陶聚落',bronze:'星祭青铜：日轮、钟阵与铸铜祭台',phil:'竹林问道：漆屏书院与层叠修篁',qin:'驰道初成：秦城阙、夯土长墙与旌旗',han:'丝路玉关：汉阙、沙海与绿洲驿路',wei:'山水玄思：石窟崖壁、飞泉与层峦',tang:'盛唐月市：重檐宫阙、坊市灯海与朱红牡丹',song:'烟雨汴河：虹桥、水巷、茶坊与舟楫'};
return Object.entries(makers).map(([id,make])=>{const palette=palettes[id],layers=make(palette);return{id,palette,far:layers[0],mid:layers[1],near:layers[2],...(id==='song'?{occlusion:finish('sonocc',palette,bridge(1438,879,858,229,'front'))}:{}),caption:captions[id]};});
}
