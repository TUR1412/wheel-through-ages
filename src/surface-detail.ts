// R7 asset painters. Coordinates are those of the cut SVG (not viewport
// coordinates). The caller preserves the source alpha after shading every part.
import {hash,rgba,mix,clamp,smooth,oval,line,poly,gradient,TAU,type Point} from './fx-kit';
import {ramp,radiance,blend} from './film-paint';
import type {CreatureProfile} from './creature-profiles';
export const finishes:Record<string,[string,string,string,string,number]>={
 // cavity, half tone, edge, reflected light, shine
 default:['#203954','#719da9','#fff5cb','#7cc5cb',.28],dawn:['#411922','#b04427','#ffd88a','#da6345',.48],
 bronze:['#042437','#0f6762','#ffe09c','#52b697',.98],phil:['#101831','#196254','#ffcc75','#ae4a34',.66],
 qin:['#212435','#707369','#ffe2a3','#c78f55',.45],han:['#004044','#48a38e','#fff7ad','#1da6a9',.78],
 wei:['#123044','#538f8c','#fff3ca','#8fc9a7',.32],tang:['#521127','#a52221','#ffe39b','#ef6430',.85],
 song:['#112e42','#427b81','#fff4d0','#64c3c0',.29],yuan:['#351b21','#8b4f2a','#ffde8c','#e6a351',.32],
 ming:['#0d2355','#245894','#fff9db','#4a93be',.83],qing:['#081e31','#127069','#ffe3a0','#10af8b',.95],
 rep:['#132338','#416079','#ffe4a0','#88b7c1',1],modern:['#0c2d4c','#31789a','#fff1c4','#83bcad',.8],
 today:['#142454','#276caf','#eeffff','#60e6fc',1],epi:['#344760','#93a6a1','#fff2bb','#9ae2df',.38]
};
const rgb=(s:string)=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5),16)];
// 3-4 chamfer transform and a bevel normal from the silhouette. Flat central
// facets keep the original painted values. Fillets shade the real cut edge.
export function sculpt(g:any,p:CreatureProfile,part:any,box:number[]){
 const {width:w,height:h}=g.canvas,N=w*h,im=g.getImageData(0,0,w,h),b=im.data,D=new Float32Array(N),z=w/box[2];
 const kind=part.kind,body=kind==='body',wheel=kind==='wheel',vehicle=wheel||kind.startsWith('chassis'),vanes=kind==='wingFeather'||kind==='tailFeather'||kind==='wingCover',id=p.id;
 const [dark,medium,edge,refl,spec]=finishes[id],depth=rgb(dark),metal=rgb(edge),bounce=rgb(refl);
 const gold=['default','dawn','bronze','phil','qin','tang','qing','yuan','epi'].includes(id);
 let rand=0x1548742+id.length*379+Math.round(box[1])*51+(part.index||0),seed=rand;
 const rng=()=>{rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296;};
 const lut=new Float32Array(16384);for(let i=0;i<lut.length;i++)lut[i]=rng();
 function field(x:number,y:number){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,t=u*u*(3-2*u),k=v*v*(3-2*v),i=(a+b*128)&16383;return mix(mix(lut[i],lut[(i+1)&16383],t),mix(lut[(i+128)&16383],lut[(i+129)&16383],t),k);}
 const alpha=new Uint8Array(N);let far=0,tip:Point=[0,0],pivot=part.pivot;
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
  const a=b[4*k+3];alpha[k]=a;if(a<96)continue;
  D[k]=x===0||y===0?1:Math.min(999,D[k-1]+1,D[k-w]+1,D[k-w-1]+1.414,x+1<w?D[k-w+1]+1.414:999);
  if(vanes&&pivot&&a>180){const xx=box[0]+x/z,yy=box[1]+y/z,d=(xx-pivot[0])**2+(yy-pivot[1])**2;if(d>far){far=d;tip=[xx,yy];}}
 }
 for(let y=h-1,k=N-1;y>=0;y--)for(let x=w-1;x>=0;x--,k--){if(D[k])D[k]=x===w-1||y===h-1?1:Math.min(D[k],D[k+1]+1,D[k+w]+1,D[k+w+1]+1.414,x?D[k+w-1]+1.414:999);}
 const bevel=(vehicle?4.3:vanes?3.4:body?8:3.1)*z,round=(body?56:vehicle?13:11)*z,step=Math.max(1,Math.round(z*1.23));
 const shine=vehicle?.86:spec,porous=id==='dawn'||id==='qin';
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
  const a=alpha[k];if(a<3)continue;
  const X=x/z+box[0],Y=y/z+box[1],d=D[k],q=4*k,u=x/w,v=y/h;
  const dx=(x+step<w?D[k+step]:0)-(x>=step?D[k-step]:0),dy=(y+step<h?D[k+step*w]:0)-(y>=step?D[k-step*w]:0);
  const norm=1/Math.sqrt(dx*dx+dy*dy+1),key=(dx*.48+dy*.87)*norm,fill=(dx*.84-dy*.54)*norm;
  const gate=body?1-.76*smooth(p.jaw.hinge[0]-98,p.jaw.hinge[0]-12,X)*(1-smooth(p.jaw.polygon[2][1]-6,p.jaw.polygon[2][1]+79,Y)):kind==='jaw'?.57:1;
  const roll=clamp(1-d/round)*gate,lip=clamp(1-d/bevel)*gate,lit=Math.max(0,key),cut=Math.max(0,-key);
  const pattern=field(X*.049,Y*.049)*.67+field(X*.28,Y*.28)*.33,grain=rng()+rng()-1;
  let value=.985+grain*(porous?.078:.028)+(pattern-.5)*(porous?.19:.05);
  let rim=lit*lit*lip*(.33+.36*shine)+lit*roll*.19,shadow=cut*(roll*.37+lip*.23)+roll*.10,ambient=Math.max(0,fill)*roll*.20;
  if(body){shadow+=.18*smooth(.6,.99,v);rim+=.09*(1-smooth(.27,.72,v));ambient+=.15*smooth(.73,.93,v);}
  if(id==='bronze'||id==='rep'||id==='qing'){
   const pat=field(X*.019+pattern*.42,Y*.023)*.5+pattern*.5;
   if(id==='bronze')ambient+=smooth(.49,.76,pat)*(.39+grain*.2);
   value+=grain*.032+.023*Math.sin(.33*X+Y*4);shadow+=.135;
  }
  if(id==='han'){const vein=field(.008*X, .018*Y+pattern*.35)+pattern*.091;ambient+=.27*smooth(.42,.83,vein);rim+=.21*Math.exp(-((vein-.54)**2)*1250);shadow+=.04;}
  if((id==='phil'||id==='wei'||id==='yuan'||id==='dawn')&&vehicle){const fib=field(X*.024,Y*.41+field(X*.017,Y*.02)*3);value+=.19*(fib-.5);shadow+=.1;}
  if(id==='today'){ambient+=.14*smooth(.11,.99,u);const facet=(.31*X-.83*Y)*.036;rim+=Math.max(0,Math.cos(facet+.4))**24*.13;shadow+=.11;}
  if(id==='ming'||id==='modern'||id==='tang'){const angle=(X+.39*Y)*.023;rim+=Math.max(0,Math.cos(angle))**19*.115;shadow+=.06;}
  if(vanes){shadow+=.05*(1-lit);value+=.026*Math.sin(X*1.95+Y*.97);}
  if(vehicle){shadow+=.13;value+=.035*grain;rim+=shine*lip*.13;}
  if(wheel){const rr=Math.hypot(X,Y)/part.r;value+=.045*Math.sin(rr*186);if(rr>.91)shadow+=.06;}
  const gray=b[q]*.27+b[q+1]*.55+b[q+2]*.18;
  for(let channel=0;channel<3;channel++){
   let src=(b[q+channel]-gray)*(vehicle?1.22:1.14)+gray;src=(src-123)*1.1+123;
   const tone=wheel&&gold?[32,26,23][channel]:depth[channel];
   src=mix(src*value,tone,clamp(shadow));src=mix(src,bounce[channel],clamp(ambient*.70));src=mix(src,metal[channel],clamp(rim));
   b[q+channel]=src;
  }
 }
 g.putImageData(im,0,0);return {alpha,tip,length:Math.sqrt(far)};
}
export function stroke(g:any,c:string,w:number,fn:(ctx:any)=>void){g.beginPath();fn(g);g.strokeStyle=c;g.lineWidth=w;g.stroke();}
function tuft(g:any,x:number,y:number,L:number,w:number,ang:number,dark:string,light:string,opacity:number,seed:number){
 g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha*=opacity;
 g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.24,-w,L*.73,-w*.86,L,-w*.18);g.bezierCurveTo(L*.7,w*.2,L*.27,w*1.13,0,0);g.fillStyle=ramp(g,-w*.72,w*.58,rgba(dark,.26),rgba(light,.74),rgba(dark,.55));g.fill();
 stroke(g,rgba(light,.86),.76,b=>{b.moveTo(L*.15,-.3);b.quadraticCurveTo(L*.59,-.1*w,L*.97,-.19*w)});
 for(let j=0;j<5;j++){const u=.21+j*.122;stroke(g,rgba(j%2?light:dark,.33),.46,b=>{b.moveTo(L*u,-.06*w);b.quadraticCurveTo(L*(u+.09),-.12*w,L*(u+.2),(-.21-.21*hash(seed+j))*w);});}
 g.restore();
}
function featherRows(g:any,p:CreatureProfile){
 const [dark,mid,light]=finishes[p.id];const [ex,ey]=p.eye;
 const desc:Record<string,number[]>={default:[549,357,155,123,7],song:[570,408,174,56,4],wei:[520,365,120,73,5],epi:[569,362,151,97,6],yuan:[597,344,136,130,8],modern:[575,366,130,120,6]};
 const [cx,cy,w,h,n]=desc[p.id];const bronze=p.id==='yuan',modern=p.id==='modern';
 for(let j=n-1;j>=0;j--){for(let i=0;i<11;i++){
  const u=i/10,v=j/n,seed=113*j+i*13,px=cx+w*(u-.57)+11*hash(seed+5)-14*v,py=cy+v*h+Math.sin(3*u)*14-32*u+hash(seed)*7;
  const angle=1.04+u*.63+v*.58+hash(seed+18)*.17;
  tuft(g,px,py,(21+hash(seed+4)*17)*(1-v*.25),7+hash(seed+64)*5,angle,dark,light,(modern?.12:bronze?.42:.32)*(.54+.46*hash(seed+3)),seed);
 }}
 const neck:Record<string,Point[]>={default:[[634,227],[593,274],[584,304],[582,339],[556,374]],wei:[[656,207],[602,227],[566,257],[561,300],[568,329],[553,362]],song:[[673,252],[645,281],[637,308],[648,344],[646,379],[620,421]],epi:[[649,243],[643,277],[632,302],[594,329],[569,356]],yuan:[[668,294],[641,316],[614,343],[616,374]],modern:[[611,263],[601,291],[590,314],[588,346]]};
 const curve=neck[p.id];for(let j=0;j<curve.length-1;j++){
  const [a,b]=[curve[j],curve[j+1]],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let k=0;k<4;k++)for(let i=-2;i<=2;i++){
   const s=i*73+j*13+k*129,t=(k+hash(s)*.56)/4,px=mix(a[0],b[0],t)+i*(5.7+j*.75),py=mix(a[1],b[1],t)+hash(s+2)*4;
   tuft(g,px,py,12+hash(s+11)*19,3.4+hash(s+16)*4,ang-i*.14,dark,light,(modern?.15:.35)*(.46+hash(s+31)*.54),s);
  }
 }
 for(let k=0;k<28;k++)tuft(g,ex-3-hash(k+61)*33,ey+6+hash(k+91)*15,7+hash(k*2)*12,2+hash(k)*2,2.53+hash(k+44)*.56,dark,light,.47,k);
}
// Inlay follows an actual crest, hem or throat line on each silhouette.
function inlay(g:any,pts:Point[],c:string,shadow:string,size=1){
 const run=()=>{g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)g.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])*.5,(pts[i][1]+pts[i+1][1])*.5);g.lineTo(...pts.at(-1)!);};
 stroke(g,rgba(shadow,.74),3.45*size,run);stroke(g,c,1.65*size,run);
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let k=0;k<n;k++){
   const t=k/n;oval(g,mix(a[0],b[0],t),mix(a[1],b[1],t),.85*size,.85*size,'#fff3c3');
  }
 }
}
export function flower(g:any,x:number,y:number,r:number,n:number,ground:string,leaf:string,light:string,phase=0){
 g.save();g.translate(x,y);g.rotate(phase);
 for(let j=0;j<n;j++){
  g.save();g.rotate(TAU*j/n);g.beginPath();g.moveTo(0,-.08*r);g.bezierCurveTo(-r*.29,-r*.36,-r*.38,-r*.99,-r*.065,-r*.96);g.quadraticCurveTo(0,-r*.81,r*.065,-r*.96);g.bezierCurveTo(r*.38,-r*.99,r*.29,-r*.36,0,-r*.08);g.closePath();
  g.fillStyle=ramp(g,-r,0,leaf,ground,leaf);g.fill();g.strokeStyle=light;g.lineWidth=Math.max(.51,r*.039);g.stroke();
  stroke(g,light,.6,b=>{b.moveTo(0,0);b.quadraticCurveTo(-r*.12,-r*.5,0,-r*.76)});g.restore();
 }
 oval(g,0,0,r*.19,r*.19,light);oval(g,0,0,r*.115,r*.115,ground);g.restore();
}
function plumScroll(g:any,x:number,y:number,size:number,ang:number,base:string,lit:string){
 g.save();g.translate(x,y);g.rotate(ang);g.scale(size,size);
 const trail=()=>{g.moveTo(0,0);g.bezierCurveTo(9,-28,49,0,47,-35);g.bezierCurveTo(45,-58,15,-46,27,-32);g.quadraticCurveTo(34,-25,36,-35);g.moveTo(45,-23);g.bezierCurveTo(74,-30,89,-50,81,-78);};
 stroke(g,base,3.2,trail);stroke(g,lit,1.45,trail);
 for(const [xx,yy,a] of [[14,-12,-.2],[19,-14,1.2],[50,-25,.7],[64,-35,1.1],[78,-48,.88],[77,-52,-.67],[82,-63,.43]]){
  g.save();g.translate(xx,yy);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-13,-13,-4,-26);g.bezierCurveTo(-2,-14,9,-12,0,0);g.fillStyle=ramp(g,0,-26,base,lit);g.fill();g.strokeStyle=lit;g.lineWidth=.67;g.stroke();g.restore();
 }g.restore();
}
function lineGold(g:any,pts:Point[],a=.85){inlay(g,pts,rgba('#ffdb88',a),'#613421',1.15);}
function garment(g:any,p:CreatureProfile){
 const id=p.id,[dark,mid,light,bounce]=finishes[id];
 if(['default','song','wei','epi','yuan','modern'].includes(id))featherRows(g,p);
 if(id==='bronze'){
  for(let i=0;i<7;i++){
   g.save();g.translate(348+i*37,454+19*Math.sin((i+.3)*.42));g.rotate(.21*Math.cos(i*.46));
   const q:Point[]=[[0,-4],[0,-28],[28,-28],[28,-7],[8,-7],[8,-21],[20,-21],[20,-14],[15,-14]];line(g,q,'#142b2e',4.6);line(g,q,'#d7b574',1.85);line(g,q.map(([x,y])=>[x-1,y-.59] as Point),'#ffe5a4',.57);g.restore();
  }
  lineGold(g,[[599,263],[588,304],[567,336],[512,348]],.7);inlay(g,[[606,279],[580,345],[604,407],[581,443]],'#deb972','#18372c',1.4);
  plumScroll(g,596,403,.68,-1.41,'#1a493d','#f7ce7c');
 }else if(id==='dawn'||id==='qin'){
  if(id==='dawn'){
   g.save();g.translate(514,476);g.rotate(-.04);
   for(let i=-9;i<=9;i++){
    const x=i*16,top=-x*x*.00149;g.save();g.translate(x,top);g.rotate(-x*.00278);
    poly(g,[[-8,-6],[0,5],[8,-6],[0,14]],i%2?'#3c2420':'#cf8953','#542c24',.8);oval(g,0,-2,1.95,1.95,'#f4b66f');g.restore();
   }g.restore();
   inlay(g,[[586,293],[603,309],[624,313],[652,309],[663,295]],'#f1b767','#5e261f',1.6);
  }else{
   for(let i=0;i<4;i++){
    const x=579+i*19,y=355+2*i;inlay(g,[[x,y],[x+13,y+41],[x+6,y+83],[x-2,y+100]],'#ccb385','#273832',.87);
    for(let j=0;j<4;j++)oval(g,x+7+4*Math.sin(j),y+14+j*21,2.3,2.3,'#efc28b','#413633',1);
   }
   lineGold(g,[[376,472],[471,494],[567,488],[630,457]],.55);
  }
 }else if(id==='han'||id==='phil'||id==='tang'||id==='qing'){
  const zi=id==='tang'?'#ab3525':'#134b47',hi=id==='han'?'#fff4af':'#ffd587';
  if(id==='phil'){plumScroll(g,458,407,1.02,.35,'#0a2324',hi);inlay(g,[[556,369],[594,329],[605,273],[633,213]],'#d09454','#210e16',.95);}
  if(id==='han'){plumScroll(g,497,422,1.32,-.32,zi,hi);plumScroll(g,572,335,.7,-.93,zi,hi);inlay(g,[[547,286],[569,295],[599,291]],hi,zi,1.55);}
  if(id==='tang'){
   plumScroll(g,547,440,1.09,.38,zi,hi);plumScroll(g,640,392,1.03,-.94,zi,hi);
   flower(g,612,372,22,7,'#742322','#d48037',hi,.35);flower(g,597,425,10,5,'#8f3723','#7d2026',hi);
   lineGold(g,[[387,437],[453,494],[539,511],[627,477],[660,437]],.82);
   inlay(g,[[584,282],[604,303],[648,307],[673,293]],'#ffc862','#762527',1.48);
  }
  if(id==='qing'){plumScroll(g,527,451,1.03,.06,zi,hi);plumScroll(g,604,368,.69,-.43,zi,hi);inlay(g,[[640,243],[662,265],[684,258]],hi,zi,.81);}
 }else if(id==='ming'){
  const cobalt='#103b72';plumScroll(g,608,467,1.26,-.37,cobalt,'#658eb2');plumScroll(g,467,348,.98,1.13,cobalt,'#688baa');
  flower(g,647,369,19,7,cobalt,'#5095c2','#dce6e0');flower(g,666,411,9,6,cobalt,'#6189a3','#edf2dd');
  for(let i=0;i<4;i++){const y=258+6*i;stroke(g,cobalt,i===0?3.1:1.05,b=>{b.moveTo(549,y-8);b.quadraticCurveTo(598,y+24,665,y-2);});}
  for(let k=0;k<18;k++){const x=433+14*k,y=501-.00163*(x-555)**2;stroke(g,cobalt,1.53,b=>{b.moveTo(x-7,y);b.quadraticCurveTo(x,y-20,x+7,y);});}
 }else if(id==='rep'||id==='today'){
  const future=id==='today';const pts:Point[]=future?[[420,436],[506,470],[581,441],[650,370],[657,321]]:[[556,301],[564,358],[597,447],[661,436],[704,400]];
  inlay(g,pts,future?'#cafaff':'#ffcc80',dark,1.33);
  for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];for(let j=0;j<5;j++){const x=mix(a[0],b[0],j/5),y=mix(a[1],b[1],j/5);oval(g,x,y,1.85,1.85,light,dark,.8);}}
  if(future){poly(g,[[531,456],[647,360],[603,418]],'#99f5fc54','#c8ffff98',.8);poly(g,[[545,443],[612,395],[578,410]],'#2d5aa879');}
  else for(let i=0;i<7;i++)line(g,[[451+i*13,279],[447+i*13,294]],'#213745bb',4);
 }
 if(id==='default'||id==='epi'||id==='wei'){
  const v=id==='epi'?1:0,x=id==='wei'?541:v?607:574,y=id==='wei'?357:v?345:366;
  for(let i=0;i<9;i++)tuft(g,x+i*3,y+6*Math.sin(i*.42),46+6*Math.sin(i*.85),9-i*.32,1.47+.055*i,dark,'#fff6d6',.48,i);
 }
}
export function portrait(g:any,p:CreatureProfile,layer:string){
 const [x,y,rx,ry]=p.eye,[dark,mid,light,reflection]=finishes[p.id],r=Math.max(rx,ry),mineral=!['feather','silk'].includes(p.material);
 if(layer==='eye'){
  g.save();g.translate(x,y);g.scale(rx/10,ry/10);
  const iris=g.createRadialGradient(2,3,1,1,0,10);iris.addColorStop(0,'#f9f7d5');iris.addColorStop(.49,light);iris.addColorStop(.79,mineral?'#c08b36':'#557f79');iris.addColorStop(.95,'#182933');iris.addColorStop(1,dark);
  oval(g,0,0,10,10,iris);for(let i=0;i<26;i++){const a=i*TAU/26,x=Math.cos(a),y=Math.sin(a);line(g,[[x*5,y*5],[x*9,y*9]],i%2?'#fff3bb':'#3c3926',.48,.7);}
  oval(g,.7,-.5,6.4,7.7,'#091923');oval(g,.4,3.2,4,2.3,'#3f718974');oval(g,-1.6,-4,2.7,2.2,'#fffaff');oval(g,3.9,3.9,1.1,.84,'#d7ffff');g.restore();return;
 }
 if(layer==='body'){
  garment(g,p);
  // The socket and swept brow share the rigid head. The actual iris is on
  // the blink layer. No pigment can enter the animated cutouts.
  radiance(g,x-3,y+3,r*5,r*3.5,dark,.34);g.save();g.translate(x,y);g.scale(rx/8,ry/8);
  stroke(g,rgba(dark,.68),2.45,b=>{b.moveTo(-26,-1);b.bezierCurveTo(-10,-1,-5,-21,15,-6);});
  stroke(g,light,1.8,b=>{b.moveTo(-29,-4);b.quadraticCurveTo(-6,-22,13,-9);});
  stroke(g,rgba(light,.91),1.6,b=>{b.moveTo(-11,3);b.quadraticCurveTo(-5,13,11,5);});g.restore();
  radiance(g,x-22,y-24,64,16,light,.34);
 }
 const [hx,hy]=p.jaw.hinge,[tx,ty]=p.jaw.tip,len=Math.hypot(tx-hx,ty-hy);
 g.save();g.translate(hx,hy);g.rotate(Math.atan2(ty-hy,tx-hx));g.scale(len/200,1);
 if(layer==='body'){
  stroke(g,rgba('#572d21',.55),2.8,b=>{b.moveTo(14,-3);b.quadraticCurveTo(100,-4,200,-2)});
  stroke(g,rgba('#fff5bf',.84),1.6,b=>{b.moveTo(26,-7);b.quadraticCurveTo(112,-10,196,-4)});
  radiance(g,80,-16,81,9,'#ffec9a',.44);
  if(len>100){oval(g,46,-16,6.3,1.65,'#532d1bd6');stroke(g,'#fff0b8b0',1.2,b=>{b.moveTo(37,-16);b.quadraticCurveTo(45,-22,56,-17);});}
 }else{
  g.fillStyle=ramp(g,0,50,'#3019136e','#44241913','#ffd2821a','#ffdd7d36');g.fillRect(-12,0,239,88);
  const folds=p.id==='song'||p.id==='yuan'?3:p.id==='today'||p.id==='rep'?6:11;
  for(let k=0;k<folds;k++){
   const u=(k+.44*hash(167+k))/folds,x=9+u*147,depth=(p.id==='song'?8:43)*(1-u*.68);
   stroke(g,rgba(k%2?light:dark,.22),k%2?1.05:.76,b=>{b.moveTo(x,4);b.bezierCurveTo(x+2,9,x+10,depth*.87,x+15+u*25,depth);});
  }
  stroke(g,rgba(light,.72),1.85,b=>{b.moveTo(12,4);b.quadraticCurveTo(65,13,196,2);});
 }g.restore();
}
