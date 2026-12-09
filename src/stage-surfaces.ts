/** v3 source-space contact contract. mid + occlusion use scale=1 and offset=0.
 * surfaceLocal(id, localX, A) returns a wheel CONTACT, never a body origin.
 * Call independently for each wheel. Positive slope means downhill to the right.
 * All sixteen profiles are C2 in height, join y=850/slope=0 at both frame edges.
 * Geometry is shared by the painted road/deck and the contact sampler.
 */
export type SurfaceKind = 'road' | 'bridge' | 'water' | 'air';
export type SurfaceContact = { y:number; slope:number; kind:SurfaceKind };
export type SurfaceKnot = readonly [x:number,y:number,slope?:number,curvature?:number];
export type QuadraticDeck = { p0:readonly [number,number]; p1:readonly [number,number]; p2:readonly [number,number]; offset:number; from:number; to:number };
export type SceneSurface = {
  id:string; label:string; route:string; knots:readonly SurfaceKnot[];
  regions?:readonly {from:number;to:number;kind:SurfaceKind}[];
  deck?:QuadraticDeck;
  shadow:{color:string;opacity:number;radius:number;groundKnots?:readonly SurfaceKnot[]};
  occlusion:{layer:'occlusion';names:readonly string[];coordinateSpace:'mid';drawAfter:'creature'};
  source?:string; bypass?:string; roadHalfWidth:number;
};
const OCC=(...names:string[]):SceneSurface['occlusion']=>({layer:'occlusion',names,coordinateSpace:'mid',drawAfter:'creature'});
const SHA=(opacity=.24,radius=20):SceneSurface['shadow']=>({color:'#122b2b',opacity,radius});
const SONG_DECK:QuadraticDeck={p0:[1009,879],p1:[1438,448.48],p2:[1867,879],offset:-12,from:1009,to:1796};
const EPI_DECK:QuadraticDeck={p0:[901,818],p1:[1138,630],p2:[1419,810],offset:-10,from:901,to:1419};
/** Exact inversion of the SVG quadratic x(t), including the nonuniform finale x. */
export function quadraticDeckPoint(deck:QuadraticDeck,x:number){
  const [x0,y0]=deck.p0,[x1,y1]=deck.p1,[x2,y2]=deck.p2;
  const a=x0-2*x1+x2,b=2*(x1-x0),c=x0-x;
  const t=Math.abs(a)<1e-10?-c/b:(-2*c)/(b+Math.sqrt(b*b-4*a*c));
  const dx=b+2*a*t,dy=2*(y1-y0)+2*(y0-2*y1+y2)*t;
  return {y:(1-t)*(1-t)*y0+2*(1-t)*t*y1+t*t*y2+deck.offset,slope:dy/dx,curvature:(2*(y0-2*y1+y2)*dx-dy*2*a)/(dx*dx*dx)};
}
const onDeck=(d:QuadraticDeck,x:number):SurfaceKnot=>{const p=quadraticDeckPoint(d,x);return [x,p.y,p.slope,p.curvature]};
export const SCENE_SURFACES:Record<string,SceneSurface>={
  pro:{id:'pro',label:'月照沙岸',route:'月下潮湿沙岸，沿原mid沙地横向经过',knots:[[0,850],[360,884],[930,899],[1460,875],[1920,850]],shadow:SHA(.20),occlusion:OCC(),roadHalfWidth:28,source:'bookends.ts mid sand; original near begins around y=1000'},
  dawn:{id:'dawn',label:'窑前土路',route:'窑场前的红土步道，绕过陶罐和窑基',knots:[[0,850],[430,922],[900,938],[1480,956],[1920,850]],shadow:SHA(.23),occlusion:OCC(),roadHalfWidth:32},
  bronze:{id:'bronze',label:'祭台前土坪',route:'编钟祭台最低一级前方，不横切祭台立面',knots:[[0,850],[430,923],[900,948],[1470,963],[1920,850]],shadow:SHA(.25),occlusion:OCC(),roadHalfWidth:30},
  phil:{id:'phil',label:'书院溪前岸路',route:'沿溪流南岸的石土路，前方绕过书院石级',knots:[[0,850],[410,934],[800,980],[1280,946],[1530,932],[1920,850]],shadow:SHA(.21),occlusion:OCC(),roadHalfWidth:23},
  qin:{id:'qin',label:'驰道外接横路',route:'城门驰道向前景展开后接横向夯土路，经过原透视驰道的宽端',knots:[[0,850],[500,930],[960,964],[1330,973],[1530,947],[1920,850]],shadow:SHA(.24),occlusion:OCC(),roadHalfWidth:34,source:'M1335 849H1510L1787 1080H654Z; horizontal route crosses driveway at x=1100..1600, y≈970'},
  han:{id:'han',label:'绿洲前沙径',route:'绿洲水沿外侧的前景沙径，驼队和汉阙留在后方',knots:[[0,850],[430,967],[720,973],[1170,927],[1530,935],[1920,850]],shadow:SHA(.19,22),occlusion:OCC(),roadHalfWidth:26},
  wei:{id:'wei',label:'飞泉前溪岸',route:'沿飞泉下游南岸绕岩脚，石窟与大岩块处在后方',knots:[[0,850],[350,963],[720,1000],[1190,1020],[1450,1023],[1920,850]],shadow:SHA(.18),occlusion:OCC(),roadHalfWidth:18,source:'Route clears rocks at (1088,982),(1211,996),(1458,1001) by 20+ source pixels while staying above the near-bank silhouette'},
  tang:{id:'tang',label:'灯市前御街',route:'宫阶之前的宽阔湿石御街，灯市和台阶都是后景',knots:[[0,850],[320,915],[760,931],[1220,932],[1680,931],[1920,850]],shadow:SHA(.27),occlusion:OCC(),roadHalfWidth:34},
  song:{id:'song',label:'虹桥中央桥面',route:'左岸石堤→桥面中线→右端平缓接岸；前栏杆在车轮之前',knots:[[0,850],[320,866],[570,895],[800,922],onDeck(SONG_DECK,1009),onDeck(SONG_DECK,1796),[1920,850]],regions:[{from:944,to:1920,kind:'bridge'}],deck:SONG_DECK,shadow:SHA(.32,18),occlusion:OCC('song-near-balustrade','song-deck-front-lip'),roadHalfWidth:12,source:'bridge(1438,879,858,229): M1009 879 Q1438 448.48 1867 879. Contact is 12px behind the near deck lip; original arch body retained.',bypass:'Rightmost 124px is an explicit smooth landing: joins exact old parabola at x1796 and ground850 at x1920. Front/back rails follow the same landing.'},
  yuan:{id:'yuan',label:'草原驿道',route:'原前景驿道中部的车辙，毡帐平台在后方',knots:[[0,850],[300,904],[760,930],[1230,954],[1680,922],[1920,850]],shadow:SHA(.22,21),occlusion:OCC(),roadHalfWidth:29},
  ming:{id:'ming',label:'宝船前港面路',route:'宝船下方独立港面石路，宝船最低约y829，接点中部y947',knots:[[0,850],[270,906],[760,925],[1220,947],[1650,928],[1920,850]],shadow:SHA(.25),occlusion:OCC('wooden-wharf','foreground-boat'),roadHalfWidth:30,bypass:'Treasure ship is a background harbor vessel; the rider follows the foreground promenade, not the hull or open water.'},
  qing:{id:'qing',label:'月门前石径',route:'前景石径经过阶台前方，不穿月门洞、不走左侧观景小桥',knots:[[0,850],[300,901],[730,920],[1230,939],[1570,929],[1770,897],[1920,850]],shadow:SHA(.26),occlusion:OCC(),roadHalfWidth:25,bypass:'Moon gate lower terrace ends y849, rider contacts near y936. Small bridge x376..620 is behind the foreground stone walk.'},
  rep:{id:'rep',label:'雨夜路面',route:'石库门前积水石路，在电车前穿过地面轨道',knots:[[0,850],[320,902],[810,928],[1250,929],[1670,906],[1920,850]],shadow:SHA(.28),occlusion:OCC('curbs-and-drain'),roadHalfWidth:32},
  modern:{id:'modern',label:'钢桥前滨江路',route:'滨江前景道路，钢拱桥保留为远处交通层',knots:[[0,850],[340,925],[840,950],[1240,959],[1650,928],[1920,850]],shadow:SHA(.25),occlusion:OCC(),roadHalfWidth:31,bypass:'Steel arch bridge x972..1950, deck≈660..792 is a separate background bridge. Rider uses the painted foreground road at y925..959; there is no false bridge climb.'},
  today:{id:'today',label:'前景磁浮航线',route:'海滨发射段→可见磁浮导引弧→回落接地；高铁轨道保持后景',knots:[[0,850],[220,904],[410,910],[680,791],[1050,711],[1360,742],[1580,844],[1750,897],[1920,850]],regions:[{from:410,to:1750,kind:'air'}],shadow:{...SHA(.15,23),groundKnots:[[0,850],[280,916],[950,947],[1570,927],[1920,850]]},occlusion:OCC(),roadHalfWidth:22,source:'Dedicated foreground magnetic route. At x1050, air contact y711; shadow is projected to the promenade near y947.',bypass:'High-speed rail M886 687Q1321 595 1956 739 is not the hero route. The air guide has its own shared contact curve; do not add a second independent hero bob/lift.'},
  epi:{id:'epi',label:'归途灯河桥',route:'西岸朝圣路→拱桥中央→寺山脚接岸道；桥前栏遮住近轮下缘',knots:[[0,850],[250,902],[620,908],onDeck(EPI_DECK,901),onDeck(EPI_DECK,1419),[1640,904],[1780,910],[1920,850]],regions:[{from:842,to:1482,kind:'bridge'}],deck:EPI_DECK,shadow:SHA(.32,18),occlusion:OCC('epi-near-balustrade','epi-deck-front-lip'),roadHalfWidth:10,source:'M901 818 Q1138 630 1419 810; exact x(t) inversion, contact top-10. Original sine-spaced rails corrected to the actual deck curve.',bypass:'Explicit approach/exit causeways connect original left pilgrim path to the arch and the east temple bank; no ride through bridge belly.'}
};
function quintic(a:SurfaceKnot,b:SurfaceKnot,x:number){
  const w=b[0]-a[0],t=(x-a[0])/w,a0=a[1],a1=(a[2]??0)*w,a2=(a[3]??0)*w*w/2;
  const D=b[1]-a0-a1-a2,E=(b[2]??0)*w-a1-2*a2,F=(b[3]??0)*w*w-2*a2;
  const a3=10*D-4*E+F/2,a4=-15*D+7*E-F,a5=6*D-3*E+F/2;
  return {y:a0+t*(a1+t*(a2+t*(a3+t*(a4+t*a5)))),slope:(a1+t*(2*a2+t*(3*a3+t*(4*a4+t*5*a5))))/w,curvature:(2*a2+t*(6*a3+t*(12*a4+t*20*a5)))/(w*w)};
}
function sampleKnots(knots:readonly SurfaceKnot[],x:number){
  if(x<=0||x>=1920)return {y:850,slope:0,curvature:0};
  for(let i=1;i<knots.length;i++)if(x<=knots[i][0])return quintic(knots[i-1],knots[i],x);
  return {y:850,slope:0,curvature:0};
}
export function surfaceLocal(id:string,x:number,A=0):SurfaceContact {
  if(!Number.isFinite(x)||!Number.isFinite(A))throw new TypeError('surfaceLocal requires finite local x and A');
  const s=SCENE_SURFACES[id];if(!s)throw new Error(`Unknown scene surface: ${id}`);
  const p=s.deck&&x>=s.deck.from&&x<=s.deck.to?quadraticDeckPoint(s.deck,x):sampleKnots(s.knots,x);
  const kind=s.regions?.find(r=>x>=r.from&&x<=r.to)?.kind??'road';
  return {y:p.y,slope:p.slope,kind};
}
/** Wheel shadow anchor, already in the same source space as mid. For air project
 * to the visible promenade and fade by height; do not place a shadow in mid-air. */
export function surfaceShadowLocal(id:string,x:number,A=0){
  const s=SCENE_SURFACES[id],p=surfaceLocal(id,x,A);
  const ground=p.kind==='air'&&s.shadow.groundKnots?sampleKnots(s.shadow.groundKnots,x):p;
  const lift=Math.max(0,ground.y-p.y);
  return {x,y:ground.y,slope:ground.slope,kind:p.kind,color:s.shadow.color,opacity:s.shadow.opacity/(1+lift/120),radius:s.shadow.radius*(1+lift/240),height:lift};
}
const f=(n:number)=>Number(n.toFixed(3));
export function surfacePolylineLocal(id:string,from=0,to=1920,dy=0,A=0,step=4){
  if(to<from||step<=0)throw new Error('Invalid surface polyline interval');
  const xs=new Set<number>([from,to]);for(let x=from;x<to;x+=step)xs.add(x);
  for(const k of SCENE_SURFACES[id].knots)if(k[0]>from&&k[0]<to)xs.add(k[0]);
  return [...xs].sort((a,b)=>a-b).map(x=>[f(x),f(surfaceLocal(id,x,A).y+dy)] as [number,number]);
}
export function surfacePathLocal(id:string,from=0,to=1920,dy=0,A=0){return surfacePolylineLocal(id,from,to,dy,A).map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join('');}
export function surfaceRibbonLocal(id:string,from=0,to=1920,back=20,front=20,A=0){
  const a=surfacePolylineLocal(id,from,to,-back,A),b=surfacePolylineLocal(id,from,to,front,A).reverse();
  return [...a,...b].map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join('')+'Z';
}
