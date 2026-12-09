import {TAU,smooth,mix,clamp,hash,rgba,curve,line,poly,oval,gradient,silk,petal,facet,feather,imageRibbon,metalTitle,fineText,seal,type Point} from './fx-kit';
// Measured accents from the provided audio, in song seconds. The coda stays
// energetic until ~235 s; quiet closure begins only after that musical decay.
export const CODA_ACCENTS=[193.125,196,198.625,201.25,203.875,206,208.125,211.25,213.375,215.625,217.5,219.5,222.125,224.75,226.875,229,232.5,235,237.625];
export function codaPulse(A:number){return CODA_ACCENTS.reduce((v,t)=>{const d=A-t;return d<0||d>1.3?v:v+Math.exp(-d*4.8)*smooth(0,.035,d);},0);}
const COL=['#f4e6b7','#bcb67e','#416e73'];
const history=['dawn','bronze','phil','qin','han','wei','tang','song','yuan','ming','qing','rep','modern','today','epi'];
function inset(g:any,im:any,x:number,y:number,w:number,h:number,angle:number,alpha:number){if(!im||alpha<=0)return;g.save();g.globalAlpha*=alpha;g.translate(x,y);g.rotate(angle);const pts:Point[]=[[-w*.48,-h*.5],[w*.43,-h*.46],[w*.5,h*.39],[-w*.43,h*.5]];g.save();g.shadowColor='rgba(3,20,28,.55)';g.shadowBlur=14;g.shadowOffsetY=6;poly(g,pts,'#928663');g.restore();g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.clip();g.drawImage(im,-w*.5,-h*.5,w,h);const tint=gradient(g,[-w*.5,-h*.5],[w*.5,h*.5],[[0,'#f1dda522'],[.52,'#11354111'],[1,'#09273366']]);g.fillStyle=tint;g.fillRect(-w*.5,-h*.5,w,h);g.restore();}
/** A single continuous atlas: rows assemble, curve into an orbit, then contract.
 * Nothing is fetched or accumulated. All tiles have a stable era identity. */
export function drawCodaAtlas(g:any,A:number,assets:any){if(A<208.1||A>235.6)return;const enter=smooth(208.1,211.8,A),orbit=smooth(215.625,222.125,A),gather=smooth(226.875,232.5,A),leave=1-smooth(233.2,235.6,A),pulse=codaPulse(A),cx=960,cy=490;
 g.save();g.globalAlpha*=enter*leave;
 const envelope=gradient(g,[0,180],[0,950],[[0,'#102f3a00'],[.28,'#0a273d8c'],[.72,'#0c2d3b66'],[1,'#102f3a00']]);g.fillStyle=envelope;g.fillRect(0,0,1920,1080);
 for(let layer=0;layer<3;layer++){const fn=(u:number):Point=>{const yy=800+layer*22-Math.sin(u*Math.PI)*(90+orbit*180),xx=70+1780*u;return [xx,yy+Math.sin(A*.5+u*7+layer)*8];};silk(g,fn,3+layer*1.3,COL,A*.16+layer,0,1,.55);}
 const coords=history.map((id,i)=>{const row=Math.floor(i/5),col=i%5,entry=smooth(208.1+i*.16,209.6+i*.16,A),x0=960+(col-2)*267,y0=400+(row-1)*169,a=-Math.PI/2+i/15*TAU+(A-215.625)*.022;
  const rx=675*(1-gather*.77),ry=305*(1-gather*.72),ox=cx+Math.cos(a)*rx,oy=cy+Math.sin(a)*ry;
  const x=mix(x0,ox,orbit),y=mix(y0,oy,orbit)+(1-entry)*(row%2?-150:150),w=mix(224,190,orbit)*(1-gather*.38),h=w*.565,angle=mix((col-2)*.028,a+Math.PI/2,orbit)*orbit*.35;
  return {id,i,x,y,w,h,angle,entry,depth:Math.sin(a)};}).sort((a,b)=>a.depth-b.depth);
 for(const q of coords){const dim=(.82+.18*q.depth)*(1-gather*.6);inset(g,assets.thumbs?.[q.id],q.x,q.y,q.w,q.h,q.angle,dim*q.entry);g.save();g.globalAlpha*=q.entry*(.5+.2*pulse)*(1-gather*.6);g.translate(q.x,q.y);g.rotate(q.angle);g.strokeStyle='#d6c18a';g.lineWidth=1.3;g.strokeRect(-q.w*.5,-q.h*.5,q.w,q.h);g.strokeStyle='#91b4a6';g.lineWidth=.55;g.strokeRect(-q.w*.5+4,-q.h*.5+4,q.w-8,q.h-8);g.restore();}
 if(orbit>.1){const spokes=15;g.save();g.globalAlpha*=orbit*(.22+.15*pulse);for(let i=0;i<spokes;i++){const a=-Math.PI/2+i/spokes*TAU+(A-215.625)*.022;line(g,[[cx+Math.cos(a)*130*(1-gather*.5),cy+Math.sin(a)*60],[cx+Math.cos(a)*640*(1-gather*.77),cy+Math.sin(a)*285*(1-gather*.72)]],COL[0],.9);}g.restore();}
 for(let k=0;k<28;k++){const angle=k/28*TAU-A*.035,rr=790*(1-gather*.7),x=cx+Math.cos(angle)*rr,y=cy+Math.sin(angle)*rr*.5;g.save();g.globalAlpha*=orbit*.5*(1-smooth(232,234,A));feather(g,[x,y],45+hash(k)*45,6+hash(k+7)*7,angle+Math.PI/2,COL,A*.1,12);g.restore();}
 g.restore();}
export function drawCodaAccents(g:any,A:number){if(A<193||A>237.8)return;const intensity=codaPulse(A),closing=1-smooth(235,237.8,A);if(intensity<.002)return;g.save();g.globalAlpha*=intensity*closing;const active=A<208?0:A<220?1:2;
 for(let k=0;k<6;k++){const side=k%2?1:-1,from:Point=[side>0?1990:-70,850-k*44],to:Point=[960+side*(active===2?95:210),650-k*20],fn=(u:number):Point=>curve(from,[from[0]-side*380,from[1]-120-active*15],[to[0]+side*260,to[1]+80],to,u);silk(g,fn,4+active*2,COL,A*.14+k,0,1,.35);}
 for(let k=0;k<20;k++){const a=k/20*TAU,r=610+(1-intensity)*160,x=960+Math.cos(a)*r,y=510+Math.sin(a)*r*.48;if(y<280)continue;facet(g,x,y,7+hash(k)*18,2+hash(k+2)*5,a,COL,.6);}
 g.restore();}
