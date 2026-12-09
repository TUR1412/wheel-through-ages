import type {HeroArt} from './art';
import {creatureProfile,type V2,type Box,type CreatureProfile} from './creature-profiles';
export type RigKind='chassisBack'|'chassisFront'|'body'|'eye'|'jaw'|'wingFeather'|'wingCover'|'tailFeather';
export type RigAsset={id:string,kind:RigKind,svg:string,box:Box,pivot?:V2,index?:number,count?:number,source?:string,image?:any,plane?:'back'|'side'};
export type PreparedCreature=HeroArt & {parts?:any[],rigSVG:RigAsset[],rig:{version:3,profileId:string,assetCount:number,sourceLayers:string[],removedLayers:string[],assignment:Record<string,string>,mesh:'continuous-neck-rigid-portrait',wheelOrigin:V2}};
type Element={tag:string,attrs:string,raw:string,inner:string};
const attrs=(a:string,k:string)=>a.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))?.[1];
/** Small structural parser for the generated SVG subset. Nested groups/defs stay intact. */
function elements(s:string):Element[]{const out:Element[]=[];const re=/<\/?([\w:-]+)(?:\s[^<>]*?)?\s*\/?>/g;let m:RegExpExecArray|null;
 while((m=re.exec(s))){if(m[0].startsWith('</'))continue;const start=m.index,tag=m[1],head=m[0];let end=re.lastIndex,inner='';if(!head.endsWith('/>')){let depth=1,n:RegExpExecArray|null;const contentStart=end;while((n=re.exec(s))){if(n[1]===tag&&!n[0].endsWith('/>'))depth+=n[0].startsWith('</')?-1:1;if(depth===0){inner=s.slice(contentStart,n.index);end=re.lastIndex;break;}}if(depth)throw new Error('Unbalanced SVG '+tag);}
 out.push({tag,attrs:head.slice(tag.length+1,head.length-(head.endsWith('/>')?2:1)),raw:s.slice(start,end),inner});}return out;}
const withoutDefs=(s:string)=>s.replace(/<defs>[\s\S]*?<\/defs>/g,'');
const inside=(s:string)=>withoutDefs(s.replace(/^<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,''));
const matches=(name:string,selectors:string[])=>selectors.some(x=>name.startsWith(x));
const polygon=(v:V2[])=>`<polygon points="${v.map(p=>p.join(',')).join(' ')}"/>`;
const eyeEllipse=(p:CreatureProfile)=>`<ellipse cx="${p.eye[0]}" cy="${p.eye[1]}" rx="${p.eye[2]}" ry="${p.eye[3]}"/>`;
const group=(s:string,a='')=>`<g ${a}>${s}</g>`;
function stripNested(s:string,prefix:string):string{return elements(s).map(e=>e.tag==='g'&&attrs(e.attrs,'data-layer')?.startsWith(prefix)?'':e.tag==='g'?`<g${e.attrs}>${stripNested(e.inner,prefix)}</g>`:e.raw).join('');}
// Bounds are conservative control-point bounds. No external XML/geometry dependency.
type Mat=[number,number,number,number,number,number];const I:Mat=[1,0,0,1,0,0];
function mul(a:Mat,b:Mat):Mat{return[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];}
function transform(s=''):Mat{let m=I;for(const t of s.matchAll(/(translate|rotate|scale|matrix)\(([^)]+)\)/g)){const v=t[2].trim().split(/[ ,]+/).map(Number);let n:Mat=I;if(t[1]==='translate')n=[1,0,0,1,v[0],v[1]||0];if(t[1]==='scale')n=[v[0],0,0,v[1]??v[0],0,0];if(t[1]==='matrix')n=v as Mat;if(t[1]==='rotate'){const c=Math.cos(v[0]*Math.PI/180),s=Math.sin(v[0]*Math.PI/180);n=[c,s,-s,c,0,0];if(v.length>1)n=mul(mul([1,0,0,1,v[1],v[2]],n),[1,0,0,1,-v[1],-v[2]]);}m=mul(m,n);}return m;}
function pathPoints(d:string):V2[]{const ts=d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[],n:Record<string,number>={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};let i=0,cmd='',x=0,y=0,sx=0,sy=0;const out:V2[]=[];while(i<ts.length){if(/^[a-zA-Z]$/.test(ts[i]))cmd=ts[i++];const up=cmd.toUpperCase(),ct=n[up];if(ct===undefined)break;if(!ct){x=sx;y=sy;cmd='';continue;}if(i+ct>ts.length||/^[a-zA-Z]$/.test(ts[i]))continue;const v=ts.slice(i,i+ct).map(Number);if(v.some(v=>!Number.isFinite(v)))break;i+=ct;const rel=cmd!==up,bx=rel?x:0,by=rel?y:0;if(up==='H'){x=bx+v[0];out.push([x,y]);}else if(up==='V'){y=by+v[0];out.push([x,y]);}else if(up==='A'){const X=bx+v[5],Y=by+v[6];out.push([X,Y],[x-v[0],y-v[1]],[x+v[0],y+v[1]],[X-v[0],Y-v[1]],[X+v[0],Y+v[1]]);x=X;y=Y;}else{for(let j=0;j<ct;j+=2)out.push([bx+v[j],by+v[j+1]]);x=bx+v[ct-2];y=by+v[ct-1];}if(up==='M'){sx=x;sy=y;cmd=rel?'l':'L';}}return out;}
function bounds(s:string):Box{const points:V2[]=[];function walk(s:string,m:Mat){for(const e of elements(s)){if(['defs','clipPath','mask','filter'].includes(e.tag))continue;const a=(k:string,d=0)=>Number(attrs(e.attrs,k)??d),mm=mul(m,transform(attrs(e.attrs,'transform')));let ps:V2[]=[];if(e.tag==='g'){walk(e.inner,mm);continue;}if(e.tag==='path')ps=pathPoints(attrs(e.attrs,'d')||'');if(e.tag==='ellipse'||e.tag==='circle'){const x=a('cx'),y=a('cy'),rx=a('rx',a('r')),ry=a('ry',a('r'));for(let j=0;j<16;j++)ps.push([x+Math.cos(j*Math.PI/8)*rx,y+Math.sin(j*Math.PI/8)*ry]);}if(e.tag==='rect'){const x=a('x'),y=a('y'),w=a('width'),h=a('height');ps=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];}if(e.tag==='line')ps=[[a('x1'),a('y1')],[a('x2'),a('y2')]];if(e.tag==='polygon'||e.tag==='polyline'){const v=(attrs(e.attrs,'points')||'').split(/[ ,]+/).map(Number);for(let j=0;j<v.length;j+=2)ps.push([v[j],v[j+1]]);}for(const [x,y]of ps)points.push([mm[0]*x+mm[2]*y+mm[4],mm[1]*x+mm[3]*y+mm[5]]);}}walk(s,I);if(!points.length)return[0,0,1000,760];const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.max(0,Math.floor(Math.min(...xs)-12)),y=Math.max(0,Math.floor(Math.min(...ys)-12));return[x,y,Math.max(1,Math.min(1000,Math.ceil(Math.max(...xs)+12))-x),Math.max(1,Math.min(760,Math.ceil(Math.max(...ys)+12))-y)];}
function children(s:string):string[]{return elements(s).flatMap(e=>e.tag==='g'&&!attrs(e.attrs,'transform')&&!attrs(e.attrs,'clip-path')&&!attrs(e.attrs,'mask')?children(e.inner):[e.raw]);}
function rootOf(s:string,fallback:V2):V2{const t=s.match(/transform="translate\(([-.\d]+)[ ,]+([-.\d]+)\)/);return t?[+t[1],+t[2]]:fallback;}
function mechanicalVane(p:CreatureProfile,k:number,tail=false){const root:V2=tail?[p.tail.pivot[0]+k*3,p.tail.pivot[1]+k*4]:[p.wing.elbow[0]+k*7,p.wing.elbow[1]+k*3],len=tail?148-k*9:119-k*7,w=tail?22:29,a=tail?178-k*5:120-k*9;const fill=p.id==='ming'?'url(#ming_wing)':p.id==='qing'?'url(#qing_wing)':'url(#today_wing)';let detail='';for(let j=1;j<6;j++)detail+=`<path d="M${len*j/7} 0l10 -8m-10 8l8 6" fill="none" stroke="${p.palette.light}" stroke-width=".75"/>`;return `<g transform="translate(${root[0]} ${root[1]}) rotate(${a})"><path d="M0 0Q${len*.3} ${-w} ${len*.78} ${-w*.34}L${len} -2L${len*.82} ${w*.36}Q${len*.25} ${w*.6} 0 0Z" fill="${fill}" stroke="${p.palette.dark}" stroke-width="1.2"/><path d="M3 0Q${len*.5} -5 ${len-8} -2" fill="none" stroke="${p.palette.joint}" stroke-width="1.5"/>${detail}<circle r="3.2" fill="${p.palette.joint}" stroke="${p.palette.light}" stroke-width=".7"/></g>`;}
/** Build-time only. Reconstruct both early and late HeroArt, then physically remove moving pieces. */
export function prepareCreature(hero:HeroArt & {parts?:any[]}):PreparedCreature{
 const p=creatureProfile(hero.id),late=hero.id in {song:1,yuan:1,ming:1,qing:1,rep:1,modern:1,today:1,epi:1};
 const sources=[hero.body,...(hero.parts||[]).map(x=>x.svg),...(late&&hero.front?[hero.front]:[])];
 const defs=[...new Set(sources.flatMap(s=>[...s.matchAll(/<defs>([\s\S]*?)<\/defs>/g)].map(m=>m[1])))].join('');
 const ls=sources.flatMap(s=>elements(inside(s)).map(e=>({name:attrs(e.attrs,'data-layer')||'unnamed',content:e.inner||e.raw}))).sort((a,b)=>(parseInt(a.name)||99)-(parseInt(b.name)||99));
 const assignment:Record<string,string>={},removed:string[]=[],base:string[]=[],back:string[]=[],front:string[]=[],wings:{s:string,source:string}[]=[],covers:string[]=[],tails:{s:string,source:string}[]=[];
 for(let {name,content} of ls){
  if(matches(name,p.layers.omit)){removed.push(name);assignment[name]='omitted/replaced';continue;}
  // Original bird shanks are replaced with continuous two-segment legs; retain vehicle details.
  content=stripNested(stripNested(content,'11a-jade-bird-shanks'),'15a-phoenix-shanks');
  if(hero.id==='dawn'&&name.startsWith('12'))content=elements(content).filter(e=>!(e.tag==='path'&&(attrs(e.attrs,'d')||'').startsWith('M412 518'))).map(e=>e.raw).join('');
  if(hero.id==='phil'&&name.startsWith('12'))content=elements(content).filter(e=>!/^M(438 440|411 479)/.test(attrs(e.attrs,'d')||'')).map(e=>e.raw).join('');
  if(hero.id==='ming'&&name.startsWith('11'))content=elements(content).filter(e=>!(attrs(e.attrs,'d')||'').startsWith('M493 520')).map(e=>e.raw).join('');
  if(hero.id==='bronze'&&name.startsWith('11')){removed.push(name);assignment[name]='new articulated bearings';continue;}
  if(hero.id==='tang'&&name.startsWith('09'))content=elements(content).slice(1).map(e=>e.raw).join('');
  if(matches(name,p.layers.chassis)){back.push(content);assignment[name]='chassisBack';continue;}
  if(matches(name,p.layers.front)){front.push(content);assignment[name]='chassisFront';continue;}
  if(matches(name,p.layers.wing)){wings.push({s:content,source:name});removed.push(name);assignment[name]='wingFeather';continue;}
  if(matches(name,p.layers.cover)){covers.push(content);removed.push(name);assignment[name]='wingCover';continue;}
  if(matches(name,p.layers.tail)){tails.push({s:content,source:name});removed.push(name);assignment[name]='tailFeather';continue;}
  const split=Object.entries(p.layers.split||{}).find(([prefix])=>name.startsWith(prefix));
  if(split){const y=split[1],top=group(content,`clip-path="url(#${p.id}-split-${y}-top)"`),bottom=group(content,`clip-path="url(#${p.id}-split-${y}-bottom)"`);if(p.id==='ming'&&name.startsWith('08')){base.push(top);covers.push(bottom);}else if(p.id==='wei'&&name.startsWith('14')){base.push(top);tails.push({s:bottom,source:name});}else if(p.id==='today'&&name.startsWith('08')){wings.push({s:top,source:name});base.push(bottom);}else if(p.id==='epi'&&name.startsWith('07')){wings.push({s:top,source:name});tails.push({s:bottom,source:name});}else{base.push(top);back.push(bottom);}assignment[name]='partitioned';continue;}
  base.push(content);assignment[name]='body';
 }
 const splitDefs=Object.values(p.layers.split||{}).map(y=>`<clipPath id="${p.id}-split-${y}-top"><rect width="1000" height="${y}"/></clipPath><clipPath id="${p.id}-split-${y}-bottom"><rect y="${y}" width="1000" height="${760-y}"/></clipPath>`).join('');
 const eMask=`<mask id="${p.id}-body-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="760"><rect width="1000" height="760" fill="white"/><g fill="black">${eyeEllipse(p)}${polygon(p.jaw.polygon)}</g></mask><clipPath id="${p.id}-eye-clip">${eyeEllipse(p)}</clipPath><clipPath id="${p.id}-jaw-clip">${polygon(p.jaw.polygon)}</clipPath>`;
 const ds=`<defs>${defs}${splitDefs}${eMask}</defs>`,rigSVG:RigAsset[]=[];
 function add(kind:RigKind,content:string,source:string,box?:Box,pivot?:V2,index?:number,count?:number){if(!content)return;const b=box||bounds(content),id=`${p.id}-${kind}-${rigSVG.length}`;rigSVG.push({id,kind,box:b,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${b[2]}" height="${b[3]}" viewBox="${b.join(' ')}">${ds}${content}</svg>`,source,pivot,index,count});}
 add('chassisBack',back.join(''),'vehicle');add('chassisFront',front.join(''),'vehicle-front');
 const core=base.join('');add('body',group(core,`mask="url(#${p.id}-body-mask)"`),'bird-minus-eye-jaw');
 add('eye',group(core,`clip-path="url(#${p.id}-eye-clip)"`),'portrait-eye',[Math.floor(p.eye[0]-p.eye[2]-2),Math.floor(p.eye[1]-p.eye[3]-2),Math.ceil(p.eye[2]*2+5),Math.ceil(p.eye[3]*2+5)],p.eye.slice(0,2) as V2);
 const jx=Math.min(...p.jaw.polygon.map(v=>v[0])),jy=Math.min(...p.jaw.polygon.map(v=>v[1])),jX=Math.max(...p.jaw.polygon.map(v=>v[0])),jY=Math.max(...p.jaw.polygon.map(v=>v[1]));add('jaw',group(core,`clip-path="url(#${p.id}-jaw-clip)"`),'portrait-lower-jaw',[jx-2,jy-2,jX-jx+4,jY-jy+4],p.jaw.hinge);
 // Feather groups retain their original fills/barbs; each is a rigid vane on a flexible elbow fan.
 let wingPieces=wings.flatMap(w=>children(w.s).map(s=>({s,source:w.source})));
 // Keep loose decorative paths as one overlay, not hundreds of floating fragments.
 const flight=wingPieces.filter(x=>x.s.startsWith('<g')&&/^<g\b[^>]*\btransform=/.test(x.s)),decor=wingPieces.filter(x=>!flight.includes(x));
 if(flight.length){wingPieces=flight;if(decor.length){const overlay=decor.map(x=>x.s).join('');wingPieces=wingPieces.map((w,i)=>({source:w.source,s:w.s+`<defs><clipPath id="${p.id}-wing-detail-${i}">${w.s}</clipPath></defs><g clip-path="url(#${p.id}-wing-detail-${i})">${overlay}</g>`}));}}
 if(p.extraWing)for(let k=0;k<6;k++)wingPieces.push({s:mechanicalVane(p,k),source:'articulated-material-vanes'});
 wingPieces.forEach((w,i)=>{add('wingFeather',w.s,w.source,undefined,rootOf(w.s,p.wing.elbow),i,wingPieces.length);const rear=(p.id==='phil'&&w.source.startsWith('04'))||(p.id==='wei'&&w.source.startsWith('03'))||['yuan','rep','today','epi'].includes(p.id);rigSVG[rigSVG.length-1].plane=rear?'back':'side';});
 add('wingCover',covers.join(''),'original-coverts-and-ornament',undefined,p.wing.shoulder);
 // Ocelli and their feather are paired before motion, so painted eyes cannot slide off the vane.
 const tailPieces:{s:string,source:string}[]=[];
 if((p.id==='dawn'||p.id==='tang')&&tails.length>=2){const f=children(tails[0].s),o=children(tails[1].s);for(let i=0;i<f.length;i++)tailPieces.push({s:f[i]+(o[i]||''),source:tails[0].source+' + ocellus'});for(const t of tails.slice(2))tailPieces.push(...children(t.s).map(s=>({s,source:t.source})));}
 else for(const t of tails){const c=children(t.s);if(p.id==='qing'){for(let i=0;i<c.length;i+=2)tailPieces.push({s:c[i]+(c[i+1]||''),source:t.source});}else tailPieces.push(...c.map(s=>({s,source:t.source})));}
 if(!tailPieces.length)for(let k=0;k<5;k++)tailPieces.push({s:mechanicalVane(p,k,true),source:'new-crystal-tail-joints'});
 if(p.id==='epi'){const detail=tailPieces.filter(t=>t.source.startsWith('07')).map(t=>t.s).join('');for(let i=tailPieces.length-1;i>=0;i--)if(tailPieces[i].source.startsWith('07'))tailPieces.splice(i,1);if(detail)for(let i=0;i<tailPieces.length;i++){const s=tailPieces[i].s;tailPieces[i].s+=`<defs><clipPath id="${p.id}-tail-detail-${i}">${s}</clipPath></defs><g clip-path="url(#${p.id}-tail-detail-${i})">${detail}</g>`;}}
 tailPieces.forEach((t,i)=>add('tailFeather',t.s,t.source,undefined,rootOf(t.s,p.tail.pivot),i,tailPieces.length));
 if(!rigSVG.some(a=>a.kind==='wingFeather'))throw new Error('No moving wing for '+p.id);
 return {...hero,rigSVG,rig:{version:3,profileId:p.id,assetCount:rigSVG.length,sourceLayers:ls.map(l=>l.name),removedLayers:removed,assignment,mesh:'continuous-neck-rigid-portrait',wheelOrigin:[500,690]}};
}
