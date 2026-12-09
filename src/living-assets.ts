import type {SceneArt} from './art';

/** Build-only source surgery. Deliberately no world/renderer/canvas import. */
export type LivingKind='person'|'bell'|'lantern'|'petal'|'flower-core'|'water'|'cloud'|'rain'|'boat'|'sail'|'banner'|'grass'|'train'|'cycle'|'reflection';
export type LivingActor={id:string;svg:string;anchor:[number,number];kind:LivingKind;stage:0|1;meta:Record<string,any>};
export type LivingArt=SceneArt & {actors:LivingActor[];living:{schema:3;actorIds:string[];extractions:Array<{id:string;layer:string;fingerprint:string;sourceBytes:number;remaining:number}>;effects:string[]}};
type Layer='far'|'mid'|'near';
type Node={name:string;attrs:Record<string,string>;start:number;openEnd:number;end:number;closeStart:number;parent:Node|null;children:Node[]};
const layers:Layer[]=['far','mid','near'];
export function fingerprint(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');}
/** Small XML token parser: nested groups are balanced, never a .*?</g> regex. */
function parse(source:string){const css:Record<string,Record<string,string>>={};for(const m of source.matchAll(/\.([\w-]+)\{([^}]+)\}/g)){const style:Record<string,string>={};for(const declaration of m[2].split(';')){const i=declaration.indexOf(':');if(i>0)style[declaration.slice(0,i).trim()]=declaration.slice(i+1).trim();}css[m[1]]=style;}const roots:Node[]=[],stack:Node[]=[];for(const m of source.matchAll(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>/g)){const tag=m[0];if(tag.startsWith('<!--'))continue;if(tag.startsWith('</')){const n=stack.pop();if(n){n.end=m.index!+tag.length;n.closeStart=m.index!;}continue;}const name=/^<([^\s/>]+)/.exec(tag)![1],attrs:Record<string,string>={};for(const a of tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g))attrs[a[1]]=a[2];if(attrs.class){const own={...attrs};for(const c of attrs.class.split(/\s+/))Object.assign(attrs,css[c]||{});Object.assign(attrs,own);}const parent=stack.at(-1)||null,n:Node={name,attrs,start:m.index!,openEnd:m.index!+tag.length,end:m.index!+tag.length,closeStart:m.index!+tag.length,parent,children:[]};(parent?parent.children:roots).push(n);if(!tag.endsWith('/>'))stack.push(n);}const flat:Node[]=[];const visit=(n:Node)=>{flat.push(n);n.children.forEach(visit)};roots.forEach(visit);return {roots,flat};}
function inDefs(n:Node){for(let p:Node|null=n;p;p=p.parent)if(p.name==='defs')return true;return false;}
function within(n:Node,ancestor:Node){for(let p:Node|null=n;p;p=p.parent)if(p===ancestor)return true;return false;}
function transform(n:Node){const v=/translate\(([-.\d]+)[ ,]+([-.\d]+)\).*?scale\(([-.\d]+)/.exec(n.attrs.transform||'');return v?[+v[1],+v[2],+v[3]] as const:null;}
const sourceColor=(fill:string|undefined)=>fill?.match(/mat([\da-f]{6})\)/i)?.[1]? '#'+fill.match(/mat([\da-f]{6})\)/i)![1]:fill;
const EFFECTS:Record<string,string[]>={pro:['wind-bends-reeds','wheel-contact-water'],dawn:['kiln-draft','potter-looks-at-rider','wheel-wake'],bronze:['sequential-contact-bells','wind-and-clapper'],phil:['scholar-turn','bamboo-draft','wheel-ink-stream'],qin:['banner-wind','wheel-dust'],han:['caravan-draft','oasis-wake'],wei:['stream-phase','passing-breeze'],tang:['82.66-bloom','88.36-petal-fall','93.16-lamp-wave','96.46-single-lamp-handoff','101.58-wish-ascent'],song:['rain-falls','wet-wheel-trails','boats-and-oars'],yuan:['grass-and-banner-draft','caravan-response'],ming:['ship-rock','attached-sail-pressure','wake'],qing:['visitor-look','lotus-breeze','ripples'],rep:['falling-rain','wet-wheel-trails','umbrella-walk'],modern:['cyclist-pedal','local-cloud-wind','contact-wake'],today:['155.48-wheel-star-trail','161.38-wing-pressure','166.22-glide-wave','172.06-return','174.58-ring-reconnect'],epi:['river-lantern-current','procession-response','one-wish-ascent']};

export function createLivingArt(scene:SceneArt):LivingArt{
 if((scene as any).living?.schema===3)return scene as LivingArt;
 const out={...scene,actors:[] as LivingActor[],living:{schema:3 as const,actorIds:[] as string[],extractions:[] as LivingArt['living']['extractions'],effects:EFFECTS[scene.id]||['rider-wind']}};
 let serial=0;
 function editLayer(layer:Layer,work:(doc:ReturnType<typeof parse>,take:(nodes:Node[],kind:LivingKind,anchor:[number,number],meta?:Record<string,any>,stage?:0|1)=>LivingActor|undefined,available:(n:Node)=>boolean)=>void){
  const source=out[layer],doc=parse(source),taken:Array<{start:number;end:number}>=[];
  const defs=doc.flat.filter(n=>n.name==='defs'&&!n.parent?.name?.includes('defs')).filter(n=>{for(let p=n.parent;p;p=p.parent)if(p.name==='defs')return false;return true;}).map(n=>source.slice(n.openEnd,n.closeStart)).join('');
  const available=(n:Node)=>!inDefs(n)&&!taken.some(r=>n.start<r.end&&n.end>r.start);
  const take=(nodes:Node[],kind:LivingKind,anchor:[number,number],meta:Record<string,any>={},stage:0|1=layer==='near'?1:0)=>{
   if(!nodes.length||nodes.some(n=>!available(n)))return;
   const parent=nodes[0].parent;if(nodes.some(n=>n.parent!==parent))throw new Error('non-sibling extraction');
   const start=nodes[0].start,end=nodes.at(-1)!.end,raw=source.slice(start,end);if(taken.some(r=>start<r.end&&end>r.start))return;
   let inner=raw;for(let p=parent;p&&p.name!=='svg';p=p.parent){const attrs=Object.entries(p.attrs).filter(([k])=>k!=='id'&&k!=='data-layer').map(([k,v])=>`${k}="${v}"`).join(' ');inner=`<g ${attrs}>${inner}</g>`;}
   const id=`${scene.id}:${kind}:${String(++serial).padStart(3,'0')}`;
   const actor:LivingActor={id,kind,anchor,stage,meta:{sourceLayer:layer,sourceFingerprint:fingerprint(raw),sourceBytes:raw.length,...meta},svg:`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs>${defs}</defs><g data-living-id="${id}">${inner}</g></svg>`};
   out.actors.push(actor);out.living.extractions.push({id,layer,fingerprint:fingerprint(raw),sourceBytes:raw.length,remaining:0});taken.push({start,end});return actor;
  };
  work(doc,take,available);
  for(const r of taken.sort((a,b)=>b.start-a.start))out[layer]=out[layer].slice(0,r.start)+out[layer].slice(r.end);
  // The exact rendered nodes must be absent, not just covered by another sprite.
  for(const r of taken){const raw=source.slice(r.start,r.end);if(out[layer].includes(raw))throw new Error(`source still contains actor: ${scene.id}/${layer}`);}
 }
 for(const layer of layers)editLayer(layer,(doc,take,available)=>{
  // Named late-art groups: local rivers, reflection bands, train and individual ships.
  const named=(name:string)=>doc.flat.find(n=>n.attrs['data-layer']===name);
  const groupChildren=(name:string)=>named(name)?.children.filter(n=>n.name==='g')||[];
  if(scene.id==='ming'&&layer==='mid'){
   const ship=named('treasure-ship');if(ship){
    for(const n of ship.children.filter(n=>n.name==='g')){const t=transform(n);if(t&&[1280,1480,1635].includes(t[0])&&[336,259,381].includes(t[1]))take([n],'sail',[t[0],t[1]],{boatPivot:[1440,772],width:t[0]===1480?264:t[0]===1280?224:169,height:t[0]===1480?381:t[0]===1280?334:271});}
    // Take the parent *after* removing the sail nodes, in a second pass below.
   }
  }
  const rain=named('rain-in-lamplight');if(rain)take([rain],'rain',[960,700],{zone:[0,330,1920,750]});
  const train=named('high-speed-train');if(train)take([train],'train',[1420,675],{bounds:[1115,615,625,105]});
  const waterNames=['sail-ship-reflection','water-reflected-architecture'];
  for(const name of waterNames){const n=named(name);if(n)take([n],'reflection',[960,850],{zone:[0,780,1920,300]});}
  // Remove individual g elements, not the architecture that surrounds them.
  for(const name of ['foreground-boat','river-boats','boats-homeward','foreground-river-boat','harbor-trade']){
   for(const n of groupChildren(name)){const t=transform(n);if(!t)continue;const text=scene[layer].slice(n.openEnd,n.closeStart);if(text.includes('M-81 -12')){const sib=n.parent!.children,next=sib[sib.indexOf(n)+1],nt=next&&transform(next),attached=!!(nt&&next.children.some(k=>k.name==='use'));take(attached?[n,next]:[n],'boat',[t[0],t[1]],{size:t[2],width:180*t[2],attachedLamp:attached});}}
  }
  for(const name of ['rising-wishes','river-lanterns','paired-paper-lamps','lantern-bridge-procession']){
   for(const n of groupChildren(name)){const t=transform(n),use=n.children.find(k=>k.name==='use');if(t&&use){const siblings=n.parent!.children,next=siblings[siblings.indexOf(n)+1],hasReflection=!!(next&&next.name==='g'&&+next.attrs.opacity===.5&&!next.attrs.transform);take(hasReflection?[n,next]:[n],'lantern',[t[0],t[1]],{size:t[2],mode:name==='rising-wishes'?'rising':name==='river-lanterns'?'river':'hanging',index:serial,hang:25*t[2],hasReflection},layer==='near'?1:0);}}
  }
  const cycles=named('cycling-home');if(cycles)for(const n of cycles.children){const t=transform(n);if(t&&n.children[0]?.name==='ellipse'&&n.children[0]?.attrs.cx==='-20')take([n],'cycle',[t[0],t[1]],{size:t[2],height:78*t[2]});}
  const personParents=['quiet-shore-visitors','street-life','garden-visitors','distant-caravan','banner-and-tack','newspaper-stall'];
  for(const name of personParents)for(const n of groupChildren(name)){const t=transform(n);if(t&&n.children[0]?.name==='ellipse'&&n.children[0]?.attrs.cy==='-31')take([n],'person',[t[0],t[1]],{height:36*t[2],size:t[2],umbrella:n.children.some(k=>(k.attrs.d||'').startsWith('M-15 -42'))});}
  // Early art uses exact primitives. Person = skin head plus robe, legs, arms.
  if(layer==='mid')for(const n of doc.flat){if(!available(n)||n.name!=='ellipse'||sourceColor(n.attrs.fill)!=='#d0b18a')continue;const siblings=n.parent?.children||[],i=siblings.indexOf(n),seq=siblings.slice(i,i+4),h=+n.attrs.rx/.065,x=+n.attrs.cx,y=+n.attrs.cy+h*.88;if(seq.length===4&&seq.slice(1).every(k=>k.name==='path')&&h>=30)take(seq,'person',[x,y],{height:h,size:h/36});}
  // Bells keep their own hanging loop; the rack and suspension remain static.
  if(scene.id==='bronze'&&layer==='mid')for(const n of doc.flat){if(!/^url\(#bell\d+\)$/.test(n.attrs.fill||'')||!available(n))continue;const seed=+(n.attrs.fill.match(/bell(\d+)/)![1]),i=seed<90?seed-80:seed-90,x=seed<90?1178+i*91:1220+i*107,h=seed<90?150-Math.abs(i-3)*19:72,y=seed<90?730-Math.abs(i-3)*12:620,sibs=n.parent!.children,start=sibs.indexOf(n);take(sibs.slice(start,start+40),'bell',[x,y-h*1.06],{height:h,index:i+(seed>=90?7:0),baseY:y});}
  // Tang: the actual lamp body is extracted; no background lantern survives it.
  if(scene.id==='tang'&&layer==='mid')for(const n of doc.flat){if(n.name!=='ellipse'||!/^url\(#lan\d+_\d+\)$/.test(n.attrs.fill||'')||!available(n))continue;const sib=n.parent!.children,i=sib.indexOf(n),r=+n.attrs.rx,x=+n.attrs.cx,y=+n.attrs.cy;take(sib.slice(i,i+3),'lantern',[x,y],{size:r/12,hang:r*1.3+14,mode:x>1000?'chain':'hanging',handoff:Math.abs(x-1314.6666666666667)<2,index:serial});}
  // Individual source petals keep an identity when they shed. The centre stays put.
  if(scene.id==='tang'&&layer==='near')for(const n of doc.flat){if(n.name!=='ellipse'||!['#843637','#c6665b','#e69e7c'].includes(sourceColor(n.attrs.fill)||'')||!available(n))continue;const x=+n.attrs.cx,y=+n.attrs.cy,centres:[[number,number,number],[number,number,number],[number,number,number],[number,number,number]]=[[89,1011,57],[189,1046,37],[1834,1034,52],[1756,1061,38]],c=centres.reduce((a,b)=>Math.hypot(x-b[0],y-b[1])<Math.hypot(x-a[0],y-a[1])?b:a);const a=take([n],'petal',[x,y],{root:[c[0],c[1]],radius:c[2],outer:sourceColor(n.attrs.fill)==='#843637',angle:Math.atan2((y-c[1])/.6,x-c[0]),index:serial,vector:true,ellipse:{rx:+n.attrs.rx,ry:+n.attrs.ry,rotation:+(n.attrs.transform?.match(/rotate\(([-.\d]+)/)?.[1]||0)*Math.PI/180,fill:sourceColor(n.attrs.fill),stroke:n.attrs.stroke,width:+n.attrs['stroke-width']||.8}});}
  // Wave groups have transparent local strokes only; never detach water background.
  for(const n of doc.flat){if(n.name!=='g'||!available(n)||n.children.length<30)continue;if(n.attrs.opacity==='.32'&&n.children.every(k=>k.name==='path'&&(k.attrs.d||'').includes('q')))take([n],'water',[960,930],{zone:[0,800,1920,280]});}
  // Cloud ribbons are not scenery translations: independent source clouds deform.
  let cloudCount=0;for(const n of doc.flat){if(n.name!=='g'||!available(n)||cloudCount>=3)continue;const parentName=n.parent?.attrs['data-layer']||'',text=scene[layer].slice(n.openEnd,n.closeStart);if(layer==='far'&&((n.attrs.opacity==='.34'&&n.children.length===2)||(/cloud|haze|cumulus/.test(parentName)&&n.attrs.opacity&&n.children.length<12&&!text.includes('<ellipse')))){take([n],'cloud',[960,350],{index:cloudCount++,zone:[0,100,1920,540]});}}
  // Source rainfall and kiln smoke primitives are removed before procedural flow.
  if(scene.id==='song'&&layer==='far')for(const n of doc.flat){if(n.name==='path'&&n.attrs.stroke==='#eff0d6'&&+n.attrs.opacity===.18&&available(n))take([n],'rain',[+((n.attrs.d||'').match(/M([-.\d]+)/)?.[1]||0),100],{index:serial});}
  // Local grass layers remain rooted while leaf tips bend in the rider's draft.
  for(const name of ['shoreline-grasses','near-reeds','wind-combed-meadow','sunlit-leaves']){const n=named(name);if(n&&available(n))take([n],'grass',[960,name==='wind-combed-meadow'?838:1080],{zone:name==='wind-combed-meadow'?[0,720,1920,130]:[0,900,1920,180]});}
 });
 // Removing a parent first would swallow its child sails. Reparse the cleaned ship.
 if(scene.id==='ming')editLayer('mid',(doc,take)=>{const n=doc.flat.find(n=>n.attrs['data-layer']==='treasure-ship');if(n)take([n],'boat',[1440,772],{isTreasure:true,width:650,size:1});});
 // Guarantee whole-chapter local life even when no detachable decorations exist.
 // These are effects (water/air/light), never additional copies of original objects.
 for(const a of out.actors){const [x,y]=a.anchor,m=a.meta,s=m.size||1;if(m.handoff)a.stage=1;if(a.kind==='rain')m.vector=true;let b:number[]|undefined;
  if(a.kind==='person')b=[x-m.height*.8,y-m.height*(m.umbrella?1.95:1.08),m.height*1.6,m.height*(m.umbrella?2.04:1.18)];
  if(a.kind==='lantern')b=[x-43*s,y-50*s,86*s,m.hasReflection?50*s+80:103*s];
  if(a.kind==='bell')b=[x-52,y-10,104,m.height*1.2+30];
  if(a.kind==='sail')b=[x-m.width*.83,y-5,m.width*1.4,m.height+12];
  if(a.kind==='boat')b=m.isTreasure?[1070,210,720,630]:[x-150*s,y-95*s,270*s,145*s];
  if(a.kind==='cycle')b=[x-45*s,y-71*s,88*s,91*s];
  if(a.kind==='train')b=m.bounds;
  if(b){const x0=Math.max(0,Math.floor(b[0])),y0=Math.max(0,Math.floor(b[1])),x1=Math.min(1920,Math.ceil(b[0]+b[2])),y1=Math.min(1080,Math.ceil(b[1]+b[3]));m.crop=[x0,y0,Math.max(1,x1-x0),Math.max(1,y1-y0)];}
 }
 out.living.actorIds=out.actors.map(a=>a.id);
 if(new Set(out.living.actorIds).size!==out.actors.length)throw new Error('duplicate living actor');
 return out;
}

export function inspectLivingArt(scene:LivingArt){return {id:scene.id,actors:scene.actors.length,ids:scene.actors.map(a=>a.id),kinds:[...new Set(scene.actors.map(a=>a.kind))],staticRetained:scene.living.extractions.filter(e=>e.remaining!==0).length,unique:new Set(scene.actors.map(a=>a.id)).size===scene.actors.length};}
