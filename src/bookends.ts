import {svg,path,ellipse,line,rect,linear,radial,group,rand,defs,mountain,waves,type SceneArt} from './art';
export function openingArt():SceneArt{
 const p={sky:'#132e35',ink:'#0d262b',light:'#e8dfbd',accent:'#bf955b'},d=defs('op',p)+radial('pearl',['#fff5dc','#e2dfbd','#a1b2a7'])+linear('sand',['#719a94','#456b67','#243f43'],0,0,0,1)+radial('haze',['#ebc289','#304e51','#102d35']);
 let far=rect(0,0,1920,1080,'url(#opsky)')+ellipse(1380,320,235,235,'url(#pearl)');
 const r=rand(100);for(let i=0;i<140;i++){const x=r()*1920,y=r()*700;far+=ellipse(x,y,.5+r()*1.1,.5+r()*1.1,'#eff0d1');}
 far+=mountain(21,750,210,'#657e76',.45)+mountain(9,850,280,'#3c6260',.7);
 let mid=path('M0 780C220 700 350 750 540 810S920 805 1160 785S1570 680 1920 755V1080H0Z','url(#sand)');
 mid+=path('M620 1080C550 990 810 985 1000 913S1235 817 1400 790C1220 876 1100 922 1200 960S1540 1010 1450 1080Z','#bac6b1');mid+=waves(140,830,'#d9cda5',90);
 let near=path('M0 1000Q230 950 390 1010T880 1055T1450 1010T1920 990V1080H0Z','#152f32');
 for(let i=0;i<50;i++){const x=r()*1920,y=990+r()*80,h=12+r()*70;near+=path(`M${x} ${y}q-6 -${h*.6} ${h*.25} -${h}`,'none','#587c70',1.6);}
 const feather=(x:number,y:number,s:number,rot:number)=>group(path('M0 0C-48 -90 -22 -192 0 -250C44 -186 65 -89 0 0Z','url(#pearl)')+path('M0 0Q12 -122 0 -250','none','#c3a776',1.2),'translate('+x+' '+y+') rotate('+rot+') scale('+s+')');
 return {id:'pro',palette:p,caption:'月照一羽 · 启程',far:svg(far,d),mid:svg(mid,d),near:svg(near,d)};
}
