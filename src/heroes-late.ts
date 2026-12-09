import type { HeroArt } from './art';

// Eight independent material studies for the late timeline. Each hero and each
// rotary element carries its own SVG defs so runtime composition is collision-free.
const esc = (s: string) => s.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const P = (d: string, f: string, s='none', w=1, extra:string|number='') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${typeof extra==='number'?`opacity="${extra}"`:extra}/>`;
const L = (x:number,y:number,X:number,Y:number,c:string,w=1,o=1) => `<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const E = (x:number,y:number,rx:number,ry:number,f:string,s='none',w=1,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const C = (x:number,y:number,r:number,f:string,s='none',w=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const G = (s:string,t='',a='') => `<g${t?` transform="${t}"`:''}${a?` ${a}`:''}>${s}</g>`;
const R = (x:number,y:number,w:number,h:number,f:string,rx=0,s='none',sw=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const arc = (cx:number,cy:number,rx:number,ry:number,a:number,b:number,stroke:string,w:number) => { const rad=(v:number)=>v*Math.PI/180, x1=cx+rx*Math.cos(rad(a)),y1=cy+ry*Math.sin(rad(a)),x2=cx+rx*Math.cos(rad(b)),y2=cy+ry*Math.sin(rad(b)),large=(b-a)%360>180?1:0;return `<path d="M${x1} ${y1} A${rx} ${ry} 0 ${large} 1 ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`; };

function defs(id:string,c:{deep:string,mid:string,light:string,gold:string,shade:string,accent:string}) { return `<defs>
<linearGradient id="${id}body" x1=".15" y1=".05" x2=".85" y2=".95"><stop stop-color="${c.light}"/><stop offset=".34" stop-color="${c.mid}"/><stop offset=".7" stop-color="${c.shade}"/><stop offset="1" stop-color="${c.deep}"/></linearGradient>
<linearGradient id="${id}wing" x1=".1" y1=".06" x2=".75" y2="1"><stop stop-color="${c.light}"/><stop offset=".36" stop-color="${c.mid}"/><stop offset=".74" stop-color="${c.shade}"/><stop offset="1" stop-color="${c.deep}"/></linearGradient>
<linearGradient id="${id}gold" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#fff2c8"/><stop offset=".3" stop-color="${c.gold}"/><stop offset=".7" stop-color="#9b7043"/><stop offset="1" stop-color="#563e32"/></linearGradient>
<linearGradient id="${id}steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2eedf"/><stop offset=".2" stop-color="${c.light}"/><stop offset=".48" stop-color="${c.mid}"/><stop offset=".66" stop-color="${c.shade}"/><stop offset=".88" stop-color="#47606a"/><stop offset="1" stop-color="#253943"/></linearGradient>
<linearGradient id="${id}hull" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="${c.light}"/><stop offset=".3" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.deep}"/></linearGradient>
<linearGradient id="${id}bill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7cf78"/><stop offset=".4" stop-color="${c.gold}"/><stop offset="1" stop-color="#824936"/></linearGradient>
<radialGradient id="${id}jewel" cx=".28" cy=".2"><stop stop-color="#fff6d9"/><stop offset=".26" stop-color="${c.accent}"/><stop offset=".68" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.deep}"/></radialGradient>
<filter id="${id}glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>`; }
const compact=(s:string)=>s.replace(/(-?\d+\.\d{2})\d+/g,'$1');
function shell(id:string,inner:string,c:{deep:string,mid:string,light:string,gold:string,shade:string,accent:string}) { return compact(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="760" viewBox="0 0 1000 760">${defs(id,c)}${inner}</svg>`); }

// A leaf-shaped vane with its own overlapping metal/feather vanes, shaft,
// fine barbs and reflected edge. Used as individual feathers, never as a body.
function vane(x:number,y:number,s:number,a:number,fill:string,edge:string,vein:string,idx=0) { const d='M0 0 C22 -24 72 -39 139 -9 C112 0 65 24 0 0 Z'; const offset=(idx%4)*2; return G(P(d,fill,edge,1.15)+P('M5 -1 Q59 -22 131 -9','none',vein,1.15,`opacity=".9"`)+P(`M${22+offset} -8 Q${51+offset} -12 ${78+offset} -12 M${39+offset} -3 Q${68+offset} -8 ${98+offset} -8 M34 2Q61 1 84 -4`,'none',vein,.68,'opacity=".62"')+P('M18 -8 Q55 -26 97 -18','none','#fff7dc',.7,'opacity=".68"'),`translate(${x} ${y}) rotate(${a}) scale(${s})`); }
function stud(x:number,y:number,r:number,c:string) { return C(x,y,r,c,'#76573a',.65)+C(x-r*.28,y-r*.35,r*.26,'#fff2cb'); }
function stitch(x:number,y:number,n:number,dx:number,dy:number,c:string) { let s=''; for(let i=0;i<n;i++)s+=L(x+i*dx,y+i*dy,x+i*dx+2,y+i*dy+1.2,c,1,.82);return s; }


// Organic flight feather, drawn at full scale. Barbs stay within the vane and
// converge toward its curved rachis; they are not a surface-wide line texture.
function flight(x:number,y:number,len:number,width:number,a:number,fill:string,edge:string,shine:string,phase=0){let q='';
  q+=P('M0 0C28 -23 68 -40 100 0C70 23 25 24 0 0Z',fill,edge,.8);
  q+=P('M3 0Q54 -13 96 -1','none',shine,.75,.8);
  let darkBarbs='',lightBarbs='';
  const barbs=len<100?7:11;
  for(let i=0;i<barbs;i++){const u=14+i*64/(barbs-1),z=Math.sin(u/100*Math.PI),v=u+12,Z=Math.sin(v/100*Math.PI);darkBarbs+='M'+u+' '+(-8*z)+'Q'+(u+5)+' '+(-15*z)+' '+v+' '+(-21*Z);lightBarbs+='M'+u+' '+(-7*z)+'Q'+(u+5)+' '+(6*z)+' '+(v+1)+' '+(13*Z);}
  q+=P(darkBarbs,'none',edge,.3,.36)+P(lightBarbs,'none',shine,.3,.61);
  q+=P('M10 -4Q41 -27 76 -20','none',shine,.7,.65)+P('M8 2Q38 18 63 13','none',edge,.6,.34);
  if(phase%3===0)q+=P('M68 -17l3 1m7 3l3 1m-33 19l4 -1','none',shine,.55,.8);
  return G(q,'translate('+x+' '+y+') rotate('+a+') scale('+len/100+' '+width/50+')');
}
function ocellus(x:number,y:number,len:number,width:number,a:number){let s=flight(x,y,len,width,a,'url(#qing_wing)','#173e45','#d5c28b');
  let q=P('M72 0C69 -15 78 -23 87 -24C101 -14 101 4 88 14C79 12 74 8 72 0Z','#c1a763','#f0dd9b',.8)+P('M77 -3C76 -13 83 -19 88 -19C99 -9 95 5 87 9C81 6 78 4 77 -3Z','#75c0b3','#e2daa9',.5)+P('M82 -4C81 -11 86 -15 89 -13C95 -5 92 2 88 4C84 2 82 0 82 -4Z','#225868','#d9b869',.7)+E(88,-6,2.5,4.5,'#102d38')+E(86.5,-9,1.2,1.6,'#f9efd3');
  return s+G(q,'translate('+x+' '+y+') rotate('+a+') scale('+len/100+' '+width/50+')');}
function rosette(x:number,y:number,r:number,n:number,ink:string,light:string,fill='none'){let s='';for(let i=0;i<n;i++){s+=G(P('M0 0C'+(-r*.8)+' '+(-r*.5)+' '+(-r*.65)+' '+(-r*1.2)+' 0 '+(-r)+'C'+(r*.65)+' '+(-r*1.2)+' '+(r*.8)+' '+(-r*.5)+' 0 0Z',fill,ink,1.1)+P('M0 -2Q-2 '+(-r*.5)+' 0 '+(-r*.8),'none',light,.7),'translate('+x+' '+y+') rotate('+i*360/n+')');}return s+C(x,y,r*.19,ink)+C(x-r*.04,y-r*.05,r*.07,light);}
function chips(points:number[][],color:string){return points.map(([x,y,a=0])=>G(P('M0 0l4 -1 2 2m-1 3l3 -1','none',color,.9,.8),'translate('+x+' '+y+') rotate('+a+')')).join('');}
function eye(x:number,y:number,r:number,edge:string){r*=1.12;return E(x,y,r+2,r*.85,'#efe5ca',edge,.7)+E(x+.5,y,r*.74,r*.83,'#162d34')+E(x+.2,y+.4,r*.42,r*.54,'#36494a')+C(x+r*.14,y-r*.35,r*.24,'#fff7dc');}
function section(name:string,content:string){return G(content,'','data-layer="'+esc(name)+'"');}
function wheel(id:string,r:number,kind:'wood'|'porcelain'|'enamel'|'steam'|'bicycle'|'magnetic'|'moon',dark:string,light:string,metal:string){
 const S=2*r,c=r,R=r-5;let s='';const u='url(#'+id;const ring=(rad:number,w:number,col:string)=>C(c,c,rad,'none',col,w);
 s+=ring(r-3,5,dark)+ring(r-1,1,light);
 if(kind==='wood'&&id.startsWith('song')){
  s+=ring(R-4,6,u+'rim)')+ring(r*.58,5,metal)+ring(r*.56,1,light);
  for(let i=0;i<12;i++){let q=P('M-5 -12L-8 '+(-r*.72)+'L8 '+(-r*.72)+'L5 -12Z',u+'rim)',dark,.8)+P('M-15 '+(-R+3)+'Q0 '+(-R-4)+' 15 '+(-R+3)+'L13 '+(-R+19)+'Q0 '+(-R+13)+' -13 '+(-R+19)+'Z',u+'rim)',dark,1)+L(-10,-R+7,10,-R+7,light,.8)+L(-4,-r*.65,-1,-20,light,.8)+C(0,-r*.58,2,light);s+=G(q,'translate('+c+' '+c+') rotate('+i*30+')');}
 }else if(kind==='porcelain'){
  s+=C(c,c,r-7,u+'rim)',dark,2)+ring(r-13,2,'#386382')+ring(r-19,.8,'#f9f4e3');
  for(let i=0;i<10;i++){let q=P('M0 -15C-13 -29 -20 '+(-r*.63)+' 0 '+(-r*.78)+'C20 '+(-r*.63)+' 13 -29 0 -15Z','#d0ded9','#3e6887',1.2)+P('M0 -23Q-3 '+(-r*.55)+' 0 '+(-r*.7),'none','#f8f5e7',1.3)+P('M-4 '+(-r*.45)+'q-5 -8 0 -13q7 4 3 12','none','#477691',1);s+=G(q,'translate('+c+' '+c+') rotate('+i*36+')');}
 }else if(kind==='magnetic'){
  s+=ring(r-10,15,u+'rim)')+ring(r-22,1.6,'#dcebe0')+ring(r-28,2,'#244654');
  for(let i=0;i<12;i++){s+=G(P('M-7 '+(-r+7)+'L8 '+(-r+7)+'L11 '+(-r+18)+'L-10 '+(-r+18)+'Z',i%3?'#b7d5d3':'#cbb57e',dark,.8)+P('M-3 '+(-r+10)+'L4 '+(-r+10),'none','#fff6d9',1),'translate('+c+' '+c+') rotate('+i*30+')');}
  s+=arc(c,c,r-33,r-33,12,110,'#e9e8d1',1.4)+arc(c,c,r-33,r-33,192,290,'#87b8c1',1.4);
 }else if(kind==='moon'){
  s+=ring(r-6,5,u+'rim)')+ring(r-15,1.1,'#cbb075')+ring(r-19,.7,'#eee2be');
  for(let i=0;i<16;i++){s+=G(P('M-2 -13Q-14 '+(-r*.56)+' 0 '+(-r+22)+'Q11 '+(-r*.52)+' 2 -13Z',i%2?'#e1d2aa':'#f5ecce','#c2a76e',.65)+P('M0 -18Q-3 '+(-r*.57)+' 0 '+(-r+25),'none','#fffbea',.8),'translate('+c+' '+c+') rotate('+i*22.5+')');}
 }else if(kind==='enamel'){
  s+=ring(r-9,12,u+'rim)')+ring(r-17,2,metal)+ring(r-21,1,light);
  for(let i=0;i<10;i++){s+=G(P('M0 -14C-22 -24 -24 '+(-r*.61)+' 0 '+(-r*.76)+'C24 '+(-r*.61)+' 22 -24 0 -14Z','none',metal,3)+P('M0 -18C-15 -30 -15 '+(-r*.57)+' 0 '+(-r*.69)+'C15 '+(-r*.57)+' 15 -30 0 -18Z','none',light,.8)+C(0,-r*.56,3.7,'#3c9389','#eed38c',1)+C(0,-r+10,2,light),'translate('+c+' '+c+') rotate('+i*36+')');}
 }else if(kind==='steam'){
  s+=ring(r-9,10,u+'rim)')+ring(r-15,1,light);
  for(let i=0;i<8;i++){s+=G(P('M-6 -13Q-18 -40 -13 '+(-r+23)+'L0 '+(-r+23)+'Q-6 -41 5 -13Z',u+'rim)',dark,1)+L(-8,-r+27,-10,-r+38,light,.8)+C(0,-r+9,2.1,light),'translate('+c+' '+c+') rotate('+i*45+')');}
 }else{
  s+=ring(r-7,2.2,metal)+ring(r-10,.9,light);
  const n=kind==='bicycle'?32:16;
  for(let i=0;i<n;i++){let a=i*Math.PI*2/n,delta=i%2?.1:-.1;s+=L(c+Math.cos(a+delta)*10,c+Math.sin(a+delta)*10,c+Math.cos(a)*(r-10),c+Math.sin(a)*(r-10),i%2?light:metal,kind==='bicycle'?.9:2,.88);}
  if(kind==='wood'){s+=ring(r*.67,2.4,metal);for(let i=0;i<12;i++)s+=G(P('M-2 -12Q-12 -36 -2 '+(-r+15),'none',light,.8),'translate('+c+' '+c+') rotate('+i*30+')');}
 }
 if(kind!=='magnetic'){s+=C(c,c,13,u+'hub)',metal,2)+C(c,c,6,dark,light,1)+C(c,c,2,light);for(let i=0;i<6;i++){let a=i*Math.PI/3;s+=C(c+Math.cos(a)*9,c+Math.sin(a)*9,1.4,light);}}
 const d='<defs><linearGradient id="'+id+'rim" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="'+light+'"/><stop offset=".35" stop-color="'+metal+'"/><stop offset=".7" stop-color="'+dark+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient><radialGradient id="'+id+'hub" cx=".3" cy=".25"><stop stop-color="#fff4d2"/><stop offset=".45" stop-color="'+metal+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient></defs>';
 return {r,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">'+d+s+'</svg>'};
}

function song(){const id='song_',c={deep:'#475d61',mid:'#b6c0b8',light:'#f2eee0',gold:'#b79259',shade:'#82918f',accent:'#c1cfba'};let s='',a='';
 const add=(n:string,q:string)=>s+=section(n,q);
 add('01-bamboo-stern-skeleton',P('M203 546Q335 487 474 509Q618 513 819 538','none','#796342',7)+P('M223 540Q330 509 420 518','none','#d7c391',1.6));
 for(let i=0;i<8;i++)a+=flight(477-i*7,432+i*3,235+i*9,34,177-i*2,'url(#song_wing)','#6b7c78','#eef0df',i);
 add('02-streaming-waterbird-tail',a);a='';
 add('03-slender-belly-volume',P('M346 416Q414 369 508 371Q581 368 637 400Q662 426 636 452Q568 480 469 462Q393 453 346 416Z','url(#song_body)','#596e70',1.8)+P('M391 426Q479 459 570 446','none','#e6e5d6',2.1)+P('M427 451Q489 476 577 457Q617 447 635 432','none','#42585d',2,.45));
 for(let i=0;i<10;i++)a+=flight(566-i*4,419-i*4,285-i*13,45-i,202+i*2.8,'url(#song_wing)',i%2?'#748885':'#a7b7ab','#fff5df',i);
 add('04-layered-rain-mantle',a);a='';
 add('05-s-curve-throat',P('M572 432C623 411 646 382 624 340C604 302 622 269 646 245C666 223 697 220 715 230C730 241 724 258 708 263C679 260 666 277 661 299C657 326 679 349 669 382C657 423 617 450 574 454Z','url(#song_body)','#6c7f7b',1.8)+P('M594 430C642 402 649 376 638 341C626 303 651 263 679 254','none','#f0edde',2.2)+P('M652 324Q672 361 655 394','none','#546c70',1.1));
 add('06-spear-bill-and-crown',
  // Fade only the lower cheek into the existing neck; the upper planes stay crisp.
  '<defs><linearGradient id="song_headFade" gradientUnits="userSpaceOnUse" x1="0" y1="253" x2="0" y2="302"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="song_headBlend" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="760"><rect width="1000" height="760" fill="url(#song_headFade)"/></mask></defs>'+
  P('M648 257C655 237 678 222 700 225C719 225 734 237 728 249C723 259 706 265 687 265C670 270 660 284 655 301L639 293C642 276 642 268 648 257Z','url(#song_body)','none',1,'mask="url(#song_headBlend)"')+
  P('M708 242Q729 247 715 258Q693 261 679 270Q666 282 660 300L649 297Q656 273 677 258Q691 247 708 242Z','#69817f','none',1,'opacity=".72" mask="url(#song_headBlend)"')+
  P('M651 257Q665 234 688 231Q708 226 720 237Q703 230 684 238Q665 248 658 262Z','#e5e9d9','none',1,.76)+
  P('M658 277Q668 263 683 259','none','#c2cec0',1.15,.85)+
  P('M682 228C671 218 657 211 647 214C661 213 676 218 690 229Z','url(#song_wing)','#768b82',.7)+
  P('M690 226C679 214 674 207 664 205C678 204 687 213 697 228Z','url(#song_body)','#748981',.7)+
  P('M667 215Q679 218 687 225M676 211L691 225','none','#dbe2ce',.65)+
  P('M718 235Q792 225 881 242Q815 254 727 248Z','url(#song_bill)','#8f6e4a',1.2)+
  P('M717 237Q720 243 726 248L738 248Q728 244 728 235Z','#9d885d','none',1,.74)+
  P('M722 249Q729 252 740 250L732 247Z','#526b68')+
  P('M734 240Q797 235 866 241M735 245Q800 246 869 242','none','#f8deaa',.95)+
  P('M733 237l7 .2','none','#7f6e50',.75)+
  E(706.5,236.2,6.1,4.8,'#8b9e8d')+P('M701 236Q706 230 712 235','none','#e7e7ce',1.1)+
  E(707,235.4,2.55,2.95,'#263e41')+C(707.7,234.4,.8,'#fff9dc')+
  P('M703 241Q708 244 713 240','none','#b1c1ac',.85));
 for(let i=0;i<16;i++)a+=P('M'+(406+i*8)+' '+(408+i%3*6)+'q10 -5 22 -2','none',i%2?'#566e70':'#eae9d6',.8,.75);
 add('07-ink-wash-feather-hatching',a+P('M356 363Q412 361 452 378M338 379Q389 381 432 398','none','#e7eadb',1.3,.74));a='';
 add('08-heron-feet-on-deck',P('M522 463L537 502L516 548L546 551M585 461L602 504L623 542L647 543','none','#6d7869',6)+P('M523 464L539 504M587 463L603 505','none','#d4d3b4',1.4)+P('M515 549l-20 4m24 -4l3 9m103 -17l-17 6m20 -4l18 6','none','#7a795f',2.3));
 add('09-lapstrake-canoe',P('M162 537Q288 569 429 546Q612 515 827 537L850 520Q836 567 776 596Q695 620 521 615Q332 622 220 584Q182 570 162 537Z','url(#song_hull)','#665c45',2.1)+P('M185 548Q329 575 494 548Q663 527 826 547','none','#e9d6ad',3)+P('M210 567Q373 597 534 570Q691 551 798 561M251 588Q391 611 552 589Q661 574 756 579','none','#9d855b',1.4));
 add('10-woven-canopy',P('M249 546Q252 473 329 458Q405 449 439 542Z','url(#song_gold)','#786340',1.6)+P('M268 538Q273 486 329 466Q379 470 419 537Z','#626b5a','#d7bf88',1.5));
 for(let i=0;i<12;i++)a+=P('M'+(269+i*13)+' 536Q'+(294+i*5)+' 487 329 466','none',i%2?'#d8bd85':'#a48c61',1.1);
 for(let i=0;i<5;i++)a+=P('M'+(278+i*2)+' '+(493+i*9)+'Q340 '+(481+i*12)+' '+(395+i*4)+' '+(504+i*7),'none','#bea373',.8);
 add('11-bamboo-weave-and-lashings',a+P('M246 546Q334 532 441 545','none','#efdcad',2.5)+stitch(236,563,17,8,1.7,'#f5e0b3'));a='';
 for(let i=0;i<18;i++){const x=263+i*28,y=556+Math.sin(i*.35)*5;a+=C(x,y,1.8,'#6c573c')+L(x+1,y+3,x+4,y+8,'#e1c998',1);}
 add('12-axle-brackets-and-burnished-rim',a+P('M249 588L286 605M738 585L750 605','none','#596253',7)+C(286,605,7,'url(#song_gold)','#625338',1)+C(750,605,7,'url(#song_gold)','#625338',1)+P('M169 538Q300 569 435 546','none','#f4e4c2',1.4)+chips([[277,578],[432,587,12],[592,586],[734,566]],'#d9c79d'));
 return {id:'song',body:shell(id,s,c),wheels:[{x:286,y:605,r:85,svg:wheel('songw1',85,'wood','#655a3e','#e8d3a4','#b89b63').svg},{x:750,y:605,r:85,svg:wheel('songw2',85,'wood','#655a3e','#e8d3a4','#b89b63').svg}],motion:'sail' as const,caption:'宋 · 烟雨舟轮'};}

function yuan(){const id='yuan_',c={deep:'#423b31',mid:'#a17c4e',light:'#e5d2a5',gold:'#c99f59',shade:'#725c40',accent:'#b2774c'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-saddle-flyer-back-hoops',P('M264 592Q317 480 425 472Q544 482 618 483Q718 476 785 587','none','#554b37',9)+P('M267 587Q320 486 424 479M620 489Q717 482 777 581','none','#ddc181',2)+P('M289 574Q523 611 761 572','none','#c99d56',3));
 for(let i=0;i<9;i++)a+=flight(513+i*3,404+i*3,350-i*17,63-i*1.5,209+i*5,'url(#yuan_wing)','#54452f','#eedab0',i);
 add('02-broad-primary-wing',a);a='';
 for(let i=0;i<7;i++)a+=flight(472+i*8,434+i*3,200-i*8,35,165-i*4,i%2?'#72583b':'#b59460','#51402e','#dec18b',i);
 add('03-fanned-barred-tail',a);a='';
 add('04-powerful-chest-and-cropped-neck',P('M426 364Q464 317 528 315Q577 302 603 270Q624 238 662 237Q713 233 739 273Q746 307 715 332L692 361Q711 410 677 451Q636 502 563 500Q472 494 431 444Q403 402 426 364Z','url(#yuan_body)','#564130',2.2)+P('M453 380Q485 344 527 345Q548 376 552 421Q565 461 608 477Q535 482 477 449Z','#d7bc86','#b2935f',1.1));
 for(let row=0;row<4;row++)for(let j=0;j<6;j++)a+=flight(480+j*23-row*3,371+row*24,46,18,64+j*3,row%2?'#d2b581':'#e4cfa1','#8a704a','#f4dfb4',j);
 add('05-chest-ruff-tiers',a);a='';
 add('06-falcon-brow-and-hooked-beak',P('M620 262Q661 220 703 248Q727 258 734 280Q718 303 686 299L648 288Z','#dbbf87','#765a3b',1.5)+P('M647 259Q680 239 706 258L695 270Q674 260 654 271Z','#71533a')+P('M713 264Q753 266 786 295L803 323Q783 320 777 301Q755 304 726 290Z','url(#yuan_gold)','#654b30',1.5)+P('M733 273Q764 281 780 296','none','#ffdda1',1.1)+eye(693,264,4.7,'#704f30')+P('M625 251l-12 -14 24 8m-10 20l-20 -4 14 13','none','#d3b483',2));
 for(let i=0;i<8;i++)a+=flight(611+i*6,321+i*8,76-i*4,24,115+i*5,i%2?'#c4a06b':'#e1c390','#826541','#f2dcb1',i);
 for(let i=0;i<8;i++)a+=flight(672-i*4,318+i*14,49+i%3*4,15,93+i*2,'url(#yuan_wing)','#8a704b','#e8c995',i);
 add('07-nape-and-shoulder-scale-feathers',a);a='';
 add('08-contoured-leather-saddle',P('M437 443Q478 419 521 430L539 480Q483 503 437 474Z','#60422e','#b18a51',2)+P('M451 435Q450 407 472 402Q484 403 484 420L505 424Q524 410 535 423Q546 438 535 454Q498 470 453 455Z','url(#yuan_gold)','#765331',1.6)+P('M453 442Q490 457 532 441','none','#ecd2a0',1.3)+P('M453 457Q460 489 485 510L505 487L494 456Z','#63452e','#bd9457',1.4)+stitch(460,464,7,4,5,'#d9ba82'));
 add('09-braced-legs-and-stirrups',P('M590 478L587 514L615 548L644 550M644 466L673 510L692 544L716 541','none','#8c7551',9)+P('M591 480L590 514L616 546M645 469L676 511','none','#e4cc93',2)+P('M604 549l-15 9m26 -9l10 9m68 -15l-2 9m7 -10l22 7','none','#5d503a',2.6)+P('M455 482Q426 509 437 541Q446 553 461 543L476 524','none','#d0a358',4));
 add('10-horse-saddle-flight-chassis',P('M270 551Q334 510 421 525L480 544L617 534Q714 507 790 548L768 571Q680 586 614 567Q526 580 441 565Q349 583 270 551Z','url(#yuan_steel)','#534b3b',2.2)+P('M286 550Q357 526 424 540L481 556Q559 552 619 546Q699 522 774 548','none','#eed4a0',2)+P('M414 533Q446 513 472 523M629 536Q663 510 692 518','none','#7b5834',4));
 for(let i=0;i<15;i++){const x=302+i*30,y=552+Math.sin(i*.5)*6;a+=C(x,y,2.5,'#dfbc78','#6a5033',.7)+L(x+3,y+7,x+11,y+7,'#e5cca0',.8);}
 add('11-plaited-straps-rivets-and-seams',a+stitch(311,538,13,9,0,'#edcf91')+P('M337 568Q358 594 345 592M733 565L731 608','none','#5f5741',7)+C(345,592,7,'url(#yuan_gold)','#544736',1)+C(731,608,7,'url(#yuan_gold)','#544736',1));
 add('12-edge-wear-and-warm-rim',chips([[469,448],[514,455],[575,477],[710,536],[341,551]],'#f1d8a6')+P('M452 346Q477 324 511 322M629 242Q657 229 686 239M470 465Q516 489 552 487','none','#efd6a2',1.3,.8));
 return {id:'yuan',body:shell(id,s,c),wheels:[{x:345,y:592,r:98,svg:wheel('yuanw1',98,'wood','#514532','#e5c58b','#ac864c').svg},{x:731,y:608,r:82,svg:wheel('yuanw2',82,'wood','#514532','#e5c58b','#ac864c').svg}],motion:'glide' as const,lift:9,caption:'元 · 风鹰马鞍飞轮'};}

function ming(){const id='ming_',c={deep:'#657f8c',mid:'#dce3da',light:'#fff9e9',gold:'#c1a16d',shade:'#a7bdc1',accent:'#527f96'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-ship-mast-and-rigging',P('M229 554L301 156L319 153L343 550','none','#735d42',5)+P('M303 155L317 548','none','#d6c398',2)+P('M302 171L185 539M310 188L472 534','none','#bca778',1.5));
 add('02-folded-porcelain-sails',P('M306 170Q339 237 404 295Q343 301 276 278Z','url(#ming_body)','#587a8e',1.7)+P('M278 284Q346 315 407 305L390 405Q331 387 257 407Z','url(#ming_body)','#57758a',1.7)+P('M256 415Q324 391 389 415L372 508Q297 477 230 503Z','url(#ming_body)','#54738a',1.7));
 for(let i=0;i<7;i++){a+=P('M'+(290+i*2)+' '+(205+i*11)+'Q340 '+(229+i*9)+' '+(324+i*11)+' '+(234+i*8),'none','#6c8e9f',.8);a+=P('M'+(265-i*2)+' '+(322+i*10)+'Q326 '+(306+i*11)+' '+(398-i)+' '+(329+i*9),'none','#51768d',.8);a+=P('M'+(249-i*2)+' '+(435+i*8)+'Q307 '+(414+i*9)+' '+(385-i*2)+' '+(439+i*9),'none','#62869a',.8);}
 add('03-silk-seams-and-cobalt-sail-borders',a+P('M279 282Q342 304 403 299M257 410Q323 389 391 409','none','#284f72',3.6)+P('M281 278Q340 299 400 294M258 405Q326 385 387 404','none','#f5f4e6',1.25));a='';
 for(let i=0;i<7;i++)a+=flight(480+i*4,450+i*4,190+i*4,39,181+i*8,i%2?'#315d7e':'#5d8397','#31536e','#d4e4dc',i);
 add('04-underglaze-tail-feathers',a);a='';
 add('05-porcelain-vase-body',P('M427 364Q465 337 512 325Q548 311 559 275L569 232Q573 202 604 193Q636 183 656 204Q670 222 659 244Q641 270 651 301Q663 328 691 365Q725 411 704 461Q683 512 619 526Q536 545 469 509Q405 476 404 423Q402 390 427 364Z','url(#ming_body)','#59798c',2)+P('M436 386Q444 351 493 339Q553 321 568 281','none','#fffef3',4,.88)+P('M422 439Q442 494 498 510Q555 528 623 513','none','#7298a8',1.8,.73)+P('M442 420Q452 459 475 473','none','#fef9e9',2.4));
 add('06-glazed-head-and-long-pouch',
  // Two solid kiln-formed crest shards, each with a visible dark side thickness.
  '<defs><linearGradient id="ming_headFade" gradientUnits="userSpaceOnUse" x1="0" y1="241" x2="0" y2="311"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="ming_headBlend" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="760"><rect width="1000" height="760" fill="url(#ming_headFade)"/></mask></defs>'+
  P('M600 197C594 185 598 166 612 157C623 171 623 187 615 200Z','url(#ming_body)','#66869a',1.1)+
  P('M612 157Q628 173 619 198L613 201Q619 179 612 157Z','#58788f')+
  P('M605 190Q601 174 611 163','none','#fff9e7',1.4)+
  P('M585 205C572 197 565 179 571 164C589 170 600 187 600 200Z','url(#ming_body)','#64849a',1.15)+
  P('M571 164Q596 173 603 195L600 202L594 198Q592 179 571 164Z','#7698a8')+
  P('M575 172Q572 186 584 196','none','#fffbea',1.4)+
  P('M573 230C575 209 588 194 607 191C629 186 648 199 656 219C662 235 647 245 640 257C633 271 636 285 645 299L628 309C617 289 615 264 602 250C589 246 580 239 573 230Z','url(#ming_body)','none',1,'mask="url(#ming_headBlend)"')+
  P('M631 226Q653 228 644 247C633 264 635 283 646 298L635 307C621 288 616 267 622 249Q625 236 631 226Z','#7897a5','none',1,'opacity=".73" mask="url(#ming_headBlend)"')+
  P('M580 224Q586 202 607 198Q625 195 637 206Q618 199 603 209Q589 218 586 234Z','#fff9e8','none',1,.79)+
  P('M591 236Q605 246 615 253Q625 268 624 286','none','#dce8dd',1.6,.83)+
  P('M640 214Q737 213 872 250L862 259L653 245Z','url(#ming_steel)','#426986',1.6)+
  P('M652 245L862 259Q795 321 713 294Q666 279 652 245Z','url(#ming_body)','#547d92',1.5)+
  P('M640 215Q646 229 654 246L674 252Q660 239 659 215Z','#7f9daa','none',1,.72)+
  P('M652 245Q656 262 672 269L685 271Q668 258 671 250Z','#5f8194','none',1,.66)+
  P('M648 218Q682 216 706 223M666 250Q755 277 844 261','none','#f8f7e9',1.5)+
  P('M668 223l11 1','none','#567b92',1)+
  E(626,215.3,10,8.1,'url(#ming_steel)')+P('M616 215Q621 205 632 209Q638 212 637 218','none','#a8c1c3',1.4)+
  E(626.5,214.3,4.5,5.1,'#264d62')+E(627,215,2.8,3.2,'#183847')+C(627.5,212.6,1.1,'#fffbea')+
  P('M617 221Q624 227 633 222','none','#d9e6dc',1.2)+
  P('M600 199Q611 193 624 199','none','#fffdf0',1.6));
 add('07-cobalt-belly-medallion',E(545,424,76,61,'none','#3c6582',2)+E(545,424,70,55,'none','#7a9da8',1)+rosette(545,423,25,7,'#315c7e','#c4d6d2','#547c95')+P('M472 436Q480 386 525 383Q561 370 596 399Q615 418 603 444Q591 463 570 461M488 457Q501 445 512 461Q512 477 496 474M569 391Q580 377 591 391Q591 405 577 402','none','#4b7791',2));
 for(let i=0;i<10;i++){const ang=i*Math.PI*2/10,x=545+Math.cos(ang)*60,y=424+Math.sin(ang)*46;a+=G(P('M0 0q-7 -15 3 -20q11 7 4 17q13 -1 14 9q-12 7 -18 -6','none','#3c6582',1.2),'translate('+x+' '+y+') rotate('+(i*36+90)+')');}
 for(let i=0;i<12;i++){const ang=i*Math.PI/6,x=545+Math.cos(ang)*49,y=424+Math.sin(ang)*38;a+=G(P('M0 0C-9 -1 -14 -11 -9 -16C3 -14 7 -6 0 0Z','#7599a8','#3a6381',.8)+P('M-1 -2L-8 -12','none','#c1d2cf',.7),'translate('+x+' '+y+') rotate('+(i*30+70)+')');}
 add('08-hand-painted-floral-tracery',a+P('M572 262Q602 272 642 262M570 270Q604 282 644 270M471 503Q544 535 628 510','none','#2e5879',2.3)+rosette(587,311,10,5,'#4c7390','#eaf1df')+P('M592 303q15 -17 23 -7q4 12 -7 14q12 5 9 17q-14 4 -18 -9M577 320q-12 6 -9 17q14 3 18 -9','none','#62879b',1.2));a='';
 add('09-kiln-crackle-and-rim-light',P('M455 389l6 11 -4 7 7 8m-3 -15l10 -3m155 39l-4 10 7 9 -2 12m-5 -21l-11 2m-107 47l7 -3 7 7 8 -1m89 -146l-4 12 5 7','none','#899c9d',.65,.67)+P('M664 356Q697 386 701 420M580 220Q580 203 601 198','none','#fffdf0',1.5,.82)+chips([[456,393],[486,495],[647,458,70]],'#fff6df'));
 add('10-dragon-prow-keel',P('M168 545Q287 564 422 545Q599 520 740 538Q786 531 797 493Q804 463 835 457L854 472L874 470L881 490L853 506Q840 555 795 594Q738 633 589 627L296 617Q207 598 168 545Z','url(#ming_steel)','#375972',2.4)+P('M186 554Q330 575 469 547Q622 526 745 546Q800 535 812 492','none','#efe5c9',3)+P('M218 578Q377 601 533 574Q673 555 784 559M260 599Q447 621 615 596Q716 583 764 580','none','#346485',1.7)+P('M811 493Q810 475 833 472L848 485L863 483','none','#f3e7c5',2)+eye(834,479,3.4,'#3d6277'));
 for(let i=0;i<15;i++){const x=258+i*33,y=568+Math.sin(i*.4)*5;a+=P('M'+x+' '+y+'l8 25','none','#638696',1.3)+C(x,y,1.9,'#d6c39a');}
 add('11-ship-ribs-ceramic-feet-and-axles',a+P('M493 520L490 544L524 548M615 524L628 542L659 541','none','#497086',9)+P('M286 591L315 595M765 585L755 610','none','#476275',7)+C(315,595,7,'url(#ming_gold)','#547184',1)+C(755,610,7,'url(#ming_gold)','#547184',1));
 add('12-lotus-border-and-burnished-dragons',rosette(228,564,12,6,'#204b6e','#afc6c9')+rosette(744,568,12,6,'#244f72','#d4e1d6')+P('M824 468Q806 453 817 441Q827 434 830 446M849 488Q874 476 872 461Q868 451 860 457M855 503Q873 505 875 495','none','#456f86',2)+P('M808 509q-16 -6 -16 8q9 12 18 2M799 531q-17 -6 -17 8q9 12 17 2M782 553q-14 -7 -18 3q4 14 15 9','none','#64899a',1.2)+P('M326 591q25 -18 48 -1t47 -3t47 -4t47 -5t47 -6t47 -5','none','#d7e4d9',1.15)+chips([[265,577],[487,596],[661,584],[829,502]],'#f2e8d2'));
 return {id:'ming',body:shell(id,s,c),wheels:[{x:315,y:595,r:95,svg:wheel('mingw1',95,'porcelain','#41657d','#f1efdf','#c5d6d3').svg},{x:755,y:610,r:80,svg:wheel('mingw2',80,'porcelain','#41657d','#f1efdf','#c5d6d3').svg}],motion:'sail' as const,caption:'明 · 青花瓷鸟与帆船轮'};}

function qing(){const id='qing_',c={deep:'#143e43',mid:'#398b7d',light:'#bcd7b5',gold:'#cbaa65',shade:'#236465',accent:'#80ba9a'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-open-moon-gate-rear-cage',E(594,459,151,151,'none','#564d36',10)+E(594,459,143,143,'none','url(#qing_gold)',3)+E(594,459,134,134,'none','#c8b985',1.2)+P('M451 466L472 566M738 464L718 566M471 387L484 548M716 387L704 548','none','#a28f61',2));
 for(let i=0;i<12;i++){const a0=181+i*6.4,ln=337+Math.sin(i/11*Math.PI)*29;a+=ocellus(504+i*2,440-i,ln,43,a0);}
 add('02-long-enamel-peacock-fan',a);a='';
 for(let i=0;i<5;i++)a+=ocellus(506+i*6,454+i*4,355-i*18,31,163-i*4);
 add('03-streaming-eyes-on-tail-feathers',a);a='';
 add('04-jade-belly-and-long-neck',P('M451 409Q492 375 545 381Q588 383 608 349Q631 317 625 282Q616 243 637 217Q656 193 682 203Q706 212 703 236Q690 255 670 252Q652 260 658 283Q678 332 650 380Q625 430 580 467Q531 495 482 474Q444 453 451 409Z','url(#qing_body)','#214d50',2)+P('M466 414Q504 394 539 402Q529 436 552 470Q504 478 475 451Z','#75b4a0','#3d8779',1.2)+P('M610 363Q651 316 640 281Q628 243 649 223','none','#b7d4b0',2.2));
 for(let row=0;row<3;row++)for(let j=0;j<6;j++)a+=flight(475+j*17,418+row*16,43,15,115+j*7,'url(#qing_gold)','#458675','#dce6bd',j);
 add('05-gilded-shoulder-feather-scales',a);a='';
 add('06-enamel-head-and-long-gold-bill',P('M643 218Q659 191 685 207Q702 217 698 235Q681 249 658 239Z','url(#qing_body)','#295552',1.4)+P('M690 219Q775 211 874 243L862 256L703 245Z','url(#qing_gold)','#6b6645',1.4)+P('M704 245L862 256Q809 286 741 274Q717 267 704 245Z','#d5bd85','#8a8255',1.2)+P('M720 249Q786 269 847 257','none','#fff0c6',1.3)+eye(678,216,6,'#2a594f')+P('M661 205Q672 199 684 205','none','#e2e9c8',1.4));
 for(let i=0;i<7;i++){const x=638+i*12,y=151-Math.sin(i/6*Math.PI)*22;a+=P('M666 203Q'+(x+8)+' 177 '+x+' '+y,'none','#d4b774',1.7)+E(x,y,5,7,'url(#qing_gold)','#426b53',1.1)+E(x,y-1,2,3,'#6eb49a')+C(x-1,y-3,1,'#fff0c7');}
 add('07-pearl-filament-crest',a);a='';
 add('08-cloisonne-wire-scrolls',rosette(512,430,16,6,'#d0b56c','#b4d2ad')+P('M494 447Q465 439 474 419Q480 408 489 415Q496 425 486 429M531 418Q557 394 569 411Q577 426 563 430Q551 432 552 422M594 386Q614 378 620 390Q621 401 608 402M644 294Q658 311 649 321','none','#d8bc78',1.15)+P('M598 359Q622 339 624 318','none','#e1d398',1));
 add('09-peacock-legs-and-cage-perch',P('M516 478L525 515L501 546L526 548M574 470L600 511L624 540L648 541','none','#8ca17d',6)+P('M517 479L526 514M576 472L602 513','none','#e9d79f',1.7)+P('M501 547l-19 7m24 -8l4 8m115 -13l-14 7m17 -7l22 7','none','#b79b61',2.2));
 add('10-carved-lacquer-carriage-bed',P('M242 546Q328 521 415 535L492 556L618 551Q709 527 796 547L783 584Q736 616 654 605L580 591L449 604Q329 619 252 580Z','#6d4336','#4c3b31',2.2)+P('M253 547Q332 532 411 544L491 567L620 563Q710 538 787 549','none','url(#qing_gold)',4)+P('M267 574Q339 599 421 589L493 576L581 578L655 591Q728 603 776 577','none','#c9a566',2.2));
 for(let i=0;i<8;i++){const x=286+i*62,y=565+Math.sin(i*.8)*8;a+=rosette(x,y,10,5,'#c1a56d','#f0db9e');}
 add('11-carved-vines-lacquer-and-axles',a+P('M277 569q34 -18 62 1t60 5t60 -2t60 -5t60 2t60 1t60 -3','none','#b19a63',1.2)+P('M319 587L330 590M742 585L748 615','none','#5a5340',8)+C(330,590,7,'url(#qing_gold)','#6d5436',1)+C(748,615,7,'url(#qing_gold)','#6d5436',1));
 add('12-pearl-highlights-and-edge-wear',chips([[294,554],[429,590],[674,582],[767,552]],'#e3c98b')+P('M469 414Q482 399 499 398M638 220Q644 208 658 206M305 578Q335 590 369 586','none','#dce3be',1.4,.82));
 return {id:'qing',body:shell(id,s,c),wheels:[{x:330,y:590,r:100,svg:wheel('qingw1',100,'enamel','#593d34','#e4d196','#b4a264').svg},{x:748,y:615,r:75,svg:wheel('qingw2',75,'enamel','#593d34','#e4d196','#b4a264').svg}],motion:'roll' as const,caption:'清 · 珐琅孔雀与月门笼车'};}

function rep(){const id='rep_',c={deep:'#33434a',mid:'#9ba9a6',light:'#ede9d9',gold:'#be9359',shade:'#677a80',accent:'#b6503b'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-steam-chassis-back-pipes',P('M251 566L258 490L346 484L373 562M648 561L666 470L770 474L798 565','none','#4b5450',8)+P('M267 540Q323 548 373 526M647 528Q713 516 775 534','none','#c69d61',5)+P('M269 539Q323 546 372 525','none','#efdab1',1.2));
 for(let i=0;i<8;i++)a+=flight(492+i*4,350+i*7,240+i*8,36,176-i*5,i%2?'#cad0c7':'#667f86','#3b535b','#f8ecd5',i);
 add('02-articulated-steel-wing-blades',a);a='';
 for(let i=0;i<6;i++){const x=193+i*17,y=372+i*19;a+=G(P('M0 0L132 -19L150 4L8 23Z','#ece1c7','#8e9184',1)+P('M17 4L114 -9M19 9L126 -5M24 14L106 3','none','#81928c',.8)+P('M39 -2L57 -5L61 4L41 7Z','#879a99'),'translate('+x+' '+y+') rotate('+(-8+i*4)+')');}
 add('03-engraved-paper-dispatch-tail',a);a='';
 add('04-red-dispatch-ribbon',P('M619 281Q559 246 490 250Q439 237 390 266Q452 255 494 284L451 300Q510 300 552 318Q503 330 458 360Q522 351 578 334L625 319Z','#a34c3d','#683b35',1.5)+P('M411 264Q469 257 515 283M477 301Q522 305 551 316M476 351Q526 337 560 333','none','#e8ad7e',1.15));
 add('05-machined-oval-chest',P('M413 303Q458 260 522 259Q565 252 594 220Q616 193 651 207Q688 221 695 257L720 309Q744 357 720 410Q693 471 631 491Q553 510 480 475Q417 447 398 394Q381 340 413 303Z','url(#rep_steel)','#38515c',2.2)+P('M424 316Q459 278 510 280L543 312Q497 328 479 370Q454 421 489 468Q431 442 410 389Q397 348 424 316Z','#c8cec3','#72878a',1.5)+P('M573 283Q600 299 615 326L672 344L699 327Q703 371 675 410Q649 443 607 451Q573 409 580 357Z','#49636d','#8aa0a0',1.4));
 add('06-riveted-head-and-folded-metal-bill',P('M602 226L626 203L657 210L680 234L684 260L653 277L614 267Z','url(#rep_steel)','#425b65',1.6)+P('M671 233L741 239L873 281L860 298L689 270Z','url(#rep_gold)','#66553a',1.8)+P('M689 270L860 298L790 321L729 306Z','#62777c','#3e565e',1.5)+P('M695 272L791 305L849 298','none','#d4d6be',1.2)+E(652,239,12,12,'#b99358','#4c5a55',2)+eye(653,239,5.5,'#57492f')+P('M623 213L640 204L654 207','none','#fff0cf',1.4));
 add('07-shoulder-hinge-and-pressure-core',C(480,342,35,'url(#rep_gold)','#3d5058',3)+C(480,342,25,'#3e5962','#d8bb82',2)+C(480,342,13,'url(#rep_steel)','#e5ce9c',1.2)+C(480,342,5,'#334b55')+P('M501 363Q528 395 514 435L533 456Q563 428 552 394L533 349Z','url(#rep_steel)','#49636c',1.7)+P('M511 373Q533 402 524 429','none','#e3dcc7',1.7));
 for(let i=0;i<16;i++){const ang=i*Math.PI*2/16;a+=C(480+Math.cos(ang)*30,342+Math.sin(ang)*30,1.8,'#f0d39e');}
 for(let i=0;i<8;i++)a+=C(600+i*9,328+i*8,2,'#c9af7b','#47575b',.6);
 for(let i=0;i<8;i++)a+=P('M'+(606+i*6)+' '+(353+i*3)+'q12 20 8 41','none',i%2?'#aabcb6':'#2e4b58',.8,.65);
 for(const [gx,gy,gr] of [[621,391,22],[651,363,14]]){a+=C(gx,gy,gr+2,'#314f5b','#90a9a8',1)+C(gx,gy,gr-3,'none','#c1ac79',3)+C(gx,gy,5,'url(#rep_gold)','#d3c69e',1);for(let k=0;k<10;k++){const ang=k*Math.PI/5;a+=L(gx+Math.cos(ang)*7,gy+Math.sin(ang)*7,gx+Math.cos(ang)*(gr-4),gy+Math.sin(ang)*(gr-4),'#9a9e81',2)+G(R(-2,-gr-3,4,6,'#c9b783',.7),'translate('+gx+' '+gy+') rotate('+k*36+')');}}
 for(let i=0;i<7;i++)a+=C(634+i*7,433-i*6,2.3,'#d3c59e','#48606a',.7)+L(634+i*7-1,433-i*6,634+i*7+1,433-i*6,'#475a5e',.6);
 add('08-bolts-etching-and-plate-seams',a+P('M430 397Q438 425 465 442M554 283Q564 322 552 354M632 280L648 305L676 318M537 459Q572 481 613 478','none','#e6e3ce',1)+P('M427 340l10 -15m-10 29l8 -12m-6 25l8 -12','none','#84999b',1));a='';
 add('09-sprung-legs-and-pistons',P('M519 480L510 516L536 549L558 552M630 488L650 519L686 541L714 536','none','#3c5359',13)+P('M519 482L515 515L539 546M631 490L653 517L688 538','none','#c2c8b9',4)+C(514,515,9,'url(#rep_gold)','#49554f',1.3)+C(652,517,9,'url(#rep_gold)','#49554f',1.3)+P('M538 552L568 552M687 542L719 538','none','#8c764e',6));
 add('10-steam-post-cart-boiler-and-chimney',P('M196 558L251 541L702 546L808 558L846 589L830 605L226 605L196 591Z','url(#rep_steel)','#364b52',2.5)+P('M222 573L803 576','none','#e0ca9d',2.3)+R(263,449,89,113,'#5b706e',8,'#334e55',2)+P('M269 461L346 461M270 475L345 475M272 489L343 489','none','#cbb783',1.3)+R(279,505,56,33,'#b28b53',4,'#ddc492',1.2)+P('M285 510L307 526L329 510M285 531L298 520M329 531L316 520','none','#665541',1)+P('M456 558L455 514Q474 482 515 491Q546 499 546 524L546 561Z','url(#rep_gold)','#5b5141',2.4)+P('M464 520Q500 530 538 517M465 541Q499 551 538 538','none','#f5dca9',1.6)+P('M729 552L735 438L768 438L775 552Z','url(#rep_steel)','#344b55',2)+P('M725 439L778 439L783 424L723 424Z','url(#rep_gold)','#59604e',1.6)+P('M744 421Q729 396 746 376Q765 359 750 336','none','#b1c3bd',3,.7)+P('M759 418Q778 398 765 384','none','#eee8d0',2,.7));
 add('11-linkage-crank-and-copper-pipes',P('M259 590L302 595L408 594L743 610L802 592','none','#445853',8)+P('M302 595L411 594L743 610','none','#c7a56c',4)+C(302,595,8,'url(#rep_gold)','#3e4a49',1.3)+C(743,610,8,'url(#rep_gold)','#3e4a49',1.3)+P('M551 551L602 549L603 523Q603 512 617 511L670 511','none','#c49a5c',7)+P('M555 550L599 547L600 523','none','#f0d8a1',1.4)+E(645,529,17,17,'#e1ddc9','#667068',3)+L(645,529,653,520,'#a2513b',2)+C(645,529,2,'#465a5c'));
 for(let i=0;i<21;i++)a+=C(237+i*27,586,2,'#d5bc85','#59604f',.5);
 add('12-copperplate-scratches-and-rim-light',a+chips([[433,327],[487,449],[592,367],[283,464],[747,472],[514,540]],'#e9dabb')+P('M405 334Q417 307 442 292M602 220Q615 205 632 207M464 502Q481 490 504 494','none','#f7edce',1.4));
 return {id:'rep',body:shell(id,s,c),wheels:[{x:302,y:595,r:95,svg:wheel('repw1',95,'steam','#2e434b','#cfd3c0','#a68a55').svg},{x:743,y:610,r:80,svg:wheel('repw2',80,'steam','#2e434b','#cfd3c0','#a68a55').svg}],motion:'roll' as const,caption:'近代 · 钢羽信使与蒸汽车'};}

function modern(){const id='modern_',c={deep:'#536f78',mid:'#d3ded5',light:'#fff9e9',gold:'#c5ad74',shade:'#a1b6b6',accent:'#407b95'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-steel-utility-frame',P('M300 590L481 520L552 590L300 590M481 520L731 590L552 590M552 590L573 507M701 579L679 475L697 457','none','#32505d',8)+P('M303 588L480 520L551 588M483 520L727 588M554 585L574 507','none','#d6d8c4',2)+P('M476 521L476 500L522 500M681 476L731 472','none','#41646f',6)+P('M247 516L359 516L399 583M253 519L278 584M329 518L328 579','none','#73928f',3));
 for(let i=0;i<6;i++)a+=flight(428+i*6,413+i*5,178-i*5,32,187+i*4,'url(#modern_wing)','#72959a','#fff9e7',i);
 add('02-rounded-fan-tail',a);a='';
 add('03-plump-enamel-monocoque',P('M384 313Q427 267 496 270Q548 269 580 239Q607 209 644 224Q674 238 678 272Q681 300 705 325Q729 351 711 399Q691 458 633 490Q557 531 472 502Q403 480 378 422Q350 360 384 313Z','url(#modern_body)','#76959a',2)+P('M398 326Q426 288 476 287Q518 288 548 273','none','#fffdf2',4,.9)+P('M390 397Q406 453 463 481Q515 505 563 500','none','#8ca9ac',1.8)+P('M637 344Q687 349 701 372Q695 429 650 464Q630 423 637 344Z','#b4c9c7'));
 add('04-short-round-head-and-pelican-pouch',P('M590 239Q613 214 643 230Q663 240 665 263Q646 279 617 273Z','#f7f5e7','#7e9b9b',1.4)+P('M656 244Q749 240 879 277L864 290L672 276Z','url(#modern_gold)','#7f8161',1.6)+P('M671 276L864 290Q805 353 734 325Q692 309 671 276Z','url(#modern_body)','#8a9e8b',1.5)+P('M686 280Q756 314 848 291','none','#fff9e7',1.6)+eye(640,245,6.6,'#688b8d')+P('M620 233Q631 227 644 234','none','#fffdf0',1.8)+P('M598 234Q585 225 588 213M608 226Q599 211 606 203','none','#92adb0',1.5));
 add('05-petrol-blue-shoulder-wing',P('M402 338Q449 300 503 317Q555 332 579 383Q537 430 484 448Q428 442 396 401Q382 369 402 338Z','#376f87','#4f7d8b',1.7)+P('M414 339Q454 318 491 327','none','#c4ded7',2));
 for(let row=0;row<3;row++)for(let j=0;j<7;j++)a+=flight(429+j*15+row*3,338+row*18+Math.sin(j*.4)*8,94-row*16,22,64+j*10,'url(#modern_wing)','#72999e','#fff9e9',j);
 add('06-white-enamel-feather-layers',a);a='';
 add('07-lapped-feather-seams-and-reflection',P('M412 390Q444 425 484 435Q537 413 567 382','none','#d3e3da',1.3)+P('M443 465Q475 483 507 480M674 358Q688 366 691 382','none','#fffcee',1.7)+chips([[413,329],[468,486],[593,476],[650,311]],'#6e949d')+P('M404 391l8 10m34 54l5 3m213 -12l5 -7','none','#b6cbca',1.1));
 add('08-cycle-riding-legs',P('M493 499L489 536L521 573L552 582M592 496L618 532L642 544L658 537','none','#a6b6a4',13)+P('M495 499L493 535L524 569M594 498L620 530','none','#f3ebcb',4)+P('M525 577L560 585M640 548L664 538','none','#647d78',6)+C(551,590,18,'#78958c','#dcd8b9',2)+C(551,590,7,'#425f65','#e5d7aa',1.4)+P('M553 589L583 602L602 602','none','#4e6c6c',4));
 add('09-waxed-parcel-bag-and-carrier',P('M223 445Q230 429 254 428L335 430Q356 434 362 454L358 507L226 506Z','#a2ad92','#637c76',1.8)+P('M229 447Q284 457 357 447L347 474Q283 486 235 472Z','#b9bca0','#71897c',1.5)+P('M250 435L252 502M327 436L329 503','none','#6d7f70',7)+P('M252 435L254 500M329 436L331 501','none','#d5c8a1',1.3)+R(245,466,17,15,'#bca66f',2,'#e7d5a6',1.2)+R(322,466,17,15,'#bca66f',2,'#e7d5a6',1.2)+P('M225 512L366 512M227 516L364 516','none','#d9d9c3',2)+stitch(234,442,15,8,.12,'#e9ddbc')+stitch(237,492,14,8,.1,'#dce0c5'));
 add('10-mudguards-headlight-and-handlebar',arc(300,590,100,100,201,337,'#779b9b',8)+arc(731,590,100,100,202,340,'#779b9b',8)+arc(300,590,101,101,210,330,'#e6e4ca',1.3)+arc(731,590,101,101,208,329,'#e6e4ca',1.3)+P('M727 473L746 466L758 476','none','#324f5b',5)+P('M747 499Q754 482 774 485L781 505L756 510Z','url(#modern_steel)','#4d707a',1.5)+E(771,496,6,10,'#fff0c8','#c5a969',1.5)+P('M721 500L736 488L749 490','none','#78948f',3));
 for(let i=0;i<14;i++)a+=L(690+i*5.5,463,695+i*5.5,496,'#97ada1',1.1);
 add('11-basket-wire-spokes-and-axle-caps',a+P('M685 464L773 464L786 496L697 496Z','none','#557c7f',2.1)+C(300,590,8,'url(#modern_gold)','#527478',1.2)+C(731,590,8,'url(#modern_gold)','#527478',1.2)+P('M300 590L342 520M731 590L697 496','none','#708f8a',2));
 add('12-enamel-chips-and-reflected-highlights',chips([[269,451],[344,483],[474,522],[664,567],[715,500]],'#e8dfbd')+P('M401 312Q434 279 480 281M603 233Q613 226 627 230M450 477Q483 493 513 494','none','#fffbee',1.5,.88));
 return {id:'modern',body:shell(id,s,c),wheels:[{x:300,y:590,r:100,svg:wheel('modernw1',100,'bicycle','#2e454b','#d3ddd1','#86a3a0').svg},{x:731,y:590,r:100,svg:wheel('modernw2',100,'bicycle','#2e454b','#d3ddd1','#86a3a0').svg}],motion:'roll' as const,caption:'现代 · 搪瓷流线与通勤货架'};}

function today(){const id='today_',c={deep:'#355d73',mid:'#9dc8ce',light:'#f1f4e6',gold:'#cbb47b',shade:'#6091a7',accent:'#d0e8df'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-hover-suspension-and-rear-rail',P('M300 532Q424 495 535 483Q658 466 794 520','none','#486875',7)+P('M306 530Q429 498 537 486Q660 472 786 519','none','#dfdfc2',1.7));
 for(let i=0;i<7;i++)a+=flight(535+i*4,355+i*3,237+i*2,45,266+i*4.5,'url(#today_wing)','#608fa0','#f5f5df',i);
 add('02-upper-folded-crystal-wing',G(a,'','opacity=".85"'));a='';
 for(let i=0;i<9;i++)a+=flight(497+i*5,378+i*5,348-i*8,57-i*1.5,209+i*5,'url(#today_wing)','#4e8194','#eef6e5',i);
 add('03-wide-folded-flight-crystals',a);a='';
 add('04-prismatic-tapered-body',P('M383 428Q422 374 472 352Q522 330 559 345Q594 350 619 319Q642 288 668 269Q696 247 720 260Q740 271 733 292Q724 308 704 310Q688 327 684 354Q678 391 640 420Q597 457 529 473Q443 486 383 428Z','url(#today_body)','#4c7c92',1.8)+P('M401 425L474 358L521 385L502 462L438 461Z','#d5e9de','none',0,.61)+P('M474 358L560 352L582 389L502 462L521 385Z','#b8d9d5','none',0,.66)+P('M582 389L633 363L669 360L638 415L549 456L502 462Z','#558ca3','none',0,.41));
 add('05-upward-glass-head-and-bill',
  // Closed crystal crest prisms: pale front facets, cool back facets and cut edges.
  '<defs><linearGradient id="today_headFade" gradientUnits="userSpaceOnUse" x1="0" y1="305" x2="0" y2="356"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="today_headBlend" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="760"><rect width="1000" height="760" fill="url(#today_headFade)"/></mask></defs>'+
  P('M698 258L709 226L721 247L719 270Z','url(#today_steel)','#668fa0',1.1)+
  P('M709 226L724 246L721 267L715 259Z','#47788f')+
  P('M701 255L709 231L715 258Z','#d5ede0','none',1,.88)+
  P('M710 230L718 246','none','#f4f4dc',1.1)+
  P('M685 272L679 238L700 248L710 268Z','url(#today_body)','#5e8c9d',1.1)+
  P('M679 238L703 246L714 265L707 269L696 253Z','#4f8298')+
  P('M683 242L691 264L701 267L696 252Z','#c4e4da')+
  P('M684 244L690 260','none','#f7f5df',1.2)+
  P('M669 283Q678 260 699 256Q722 252 731 270Q741 286 727 298L708 312Q690 326 688 347L671 355Q680 331 675 313Q669 298 669 283Z','url(#today_body)','none',1,'mask="url(#today_headBlend)"')+
  P('M697 259L718 261L724 276L706 287L682 279Z','#c3e1d8','none',1,.72)+
  P('M706 287L724 276L731 290L710 309Q691 325 688 346L676 352L685 324L682 303Z','#477b94','none',1,'opacity=".78" mask="url(#today_headBlend)"')+
  P('M674 284L682 279L706 287L682 303Z','#8fbdc4','none',1,.75)+
  P('M676 281L699 260L716 263M682 280L706 287L685 321','none','#e1f1df',1.3,.87)+
  P('M719 271Q777 244 875 225L879 233L732 292Z','url(#today_steel)','#5f8c9c',1.4)+
  P('M732 292L874 235Q839 294 777 310L738 307Z','url(#today_body)','#6e9b9d',1.2)+
  P('M720 271L733 264L744 287L737 298L728 291Z','#6d9baa','none',1,.78)+
  P('M732 293L740 307L758 311L748 301L746 287Z','#56889c','none',1,.7)+
  P('M730 271Q789 248 853 234M741 293Q809 273 864 239','none','#fbf7e2',1.3)+
  P('M739 270L747 267','none','#5c8494',1)+
  P('M699 274L704 265L714 266L719 274L713 282L703 281Z','url(#today_steel)')+
  P('M700 272L705 267L712 267','none','#e9f3e0',1.2)+
  E(710,274,4.1,4.7,'#244a60')+E(710.6,274.6,2.6,3.1,'#153548')+C(711.1,272.5,1.05,'#fff7db')+
  P('M704 282L711 285L717 280','none','#acd5d3',1.05));
 add('06-facet-seams-and-amber-caustics',P('M401 425L474 358L521 385L502 462M521 385L582 389L549 456M560 352L582 389L633 363','none','#eef5df',1.15,.88)+P('M445 439Q473 397 513 383M566 445Q603 431 632 411','none','#e1c591',1.7,.71)+P('M646 340L656 371L634 394M689 284L698 299','none','#eaf5e8',1.3));
 for(let i=0;i<7;i++)a+=flight(448+i*12,404+i*4,78-i*3,19,132+i*4,i%2?'#d8e8da':'#9dc9ca','#72a0ac','#fcf7e0',i);
 add('07-glass-coverts-overlapped',a);a='';
 add('08-fold-edges-and-natural-inclusions',P('M273 214L313 236L338 279M354 166L365 215L397 256M570 167L555 234M600 184L588 248','none','#eaf7e7',1.3,.87)+P('M432 427l9 -6 4 -12m-4 12l11 5m111 -38l8 -9 8 3m-8 -3l3 -9','none','#6b9aa6',.75,.68)+chips([[481,374],[571,407],[614,381],[363,299]],'#fff7da'));
 add('09-floating-talon-struts',P('M487 473L478 492L491 508M570 462L593 482L619 487','none','#87a8aa',5)+P('M487 473L480 491M571 462L595 481','none','#f3e9c8',1.3)+P('M491 508L513 507M619 487L636 482','none','#bec6a8',3));
 add('10-open-magnetic-crescent-deck',P('M252 540Q331 496 435 512Q502 518 553 493Q654 456 782 508L804 526Q718 505 655 527Q608 548 560 553Q459 575 353 559Q288 551 252 540Z','url(#today_steel)','#486976',2)+P('M275 535Q345 510 431 523Q505 529 556 506Q654 475 780 515','none','#f1edcf',2.5)+P('M310 544Q416 567 532 545Q627 519 685 516','none','#7fa9b0',1.5)+P('M367 559L393 576M734 529L752 625','none','#3b6576',6)+P('M368 559L392 574M735 531L752 622','none','#c5d9ce',1.3));
 for(let i=0;i<14;i++){const x=338+i*27,y=536-Math.sin(i*.29)*13;a+=P('M'+x+' '+y+'l9 -2','none',i%3?'#e4e9d4':'#cfb97e',1.4);}
 add('11-ceramic-panel-joints-and-magnet-mount',a+P('M613 524Q641 512 665 516M457 546Q480 549 500 542','none','#e8ecd5',1.3)+E(746,518,19,9,'#c4c7a7','#f3e8c3',1.3)+P('M737 517L753 517','none','#fff8d8',1.5));
 add('12-clean-rim-light-and-brushed-metal',P('M403 419Q439 373 472 359M664 277Q679 260 695 259M270 536Q306 516 346 515','none','#fbf9e7',1.6,.85)+chips([[346,543],[507,541],[681,506]],'#c8d8cf'));
 return {id:'today',body:shell(id,s,c),wheels:[{x:448,y:572,r:118,svg:wheel('todayw1',118,'magnetic','#264b5c','#e7ede0','#95c4ca').svg},{x:752,y:625,r:65,svg:wheel('todayw2',65,'magnetic','#264b5c','#e7ede0','#95c4ca').svg}],motion:'glide' as const,lift:13,caption:'当代 · 晶翼与磁环悬浮鸟'};}

function epi(){const id='epi_',c={deep:'#91a19a',mid:'#e3e4d5',light:'#fffbed',gold:'#cdb478',shade:'#c5d0c2',accent:'#efe0b7'};let s='',a='';const add=(n:string,q:string)=>s+=section(n,q);
 add('01-lunar-carriage-rear-arc',P('M285 571Q378 465 529 444Q682 421 798 491','none','#b8a16a',5)+P('M290 568Q383 470 530 448Q678 427 794 492','none','#f5eccf',1.5));
 for(let i=0;i<7;i++)a+=flight(500+i*5,422+i*4,350-i*15,31,166-i*4,'url(#epi_wing)','#afbaaa','#fffdef',i);
 add('02-long-silk-tail-and-memory-feathers',a);a='';
 for(let i=0;i<11;i++)a+=flight(506+i*6,379+i*6,359-i*9,60-i*2,211+i*4.8,'url(#epi_wing)','#b1baaa','#fff9e8',i);
 add('03-gathered-white-primary-arch',a);a='';
 add('04-graceful-returning-body',P('M378 414Q424 361 494 350Q543 342 581 323Q620 305 626 271Q628 246 644 220Q662 192 690 194Q716 193 725 213Q729 237 707 249Q683 252 675 273Q668 304 686 328Q703 359 678 390Q643 438 574 460Q461 495 378 414Z','url(#epi_body)','#a1b2a5',1.9)+P('M401 411Q438 367 493 362Q549 354 581 339','none','#fffdf1',3,.91)+P('M428 449Q500 476 573 452Q625 438 657 410','none','#a6b8ac',1.5)+P('M606 371Q662 338 653 296Q644 254 672 230','none','#fdf7e7',2.4));
 add('05-old-gold-bill-and-white-crown',P('M658 216Q679 190 704 206Q723 218 716 236Q697 250 674 239Z','#fff9e8','#a7b7a9',1.4)+P('M707 216Q786 207 883 234L871 244L719 240Z','url(#epi_gold)','#a99565',1.4)+P('M720 241L870 244Q819 285 762 265Q736 256 720 241Z','#ddd5b2','#ada580',1.2)+P('M736 244Q793 265 855 245','none','#fff9e4',1.3)+eye(692,217,5.8,'#9c9c7a')+P('M674 206Q684 201 696 207','none','#fffdf3',1.5)+P('M665 205Q646 189 647 177M678 198Q664 177 668 166M690 198Q682 177 692 162','none','#d2c6a1',1.3));
 for(let row=0;row<3;row++)for(let j=0;j<7;j++)a+=flight(442+j*18,382+row*18,70-row*8,19,115+j*4,'url(#epi_wing)','#b1bca9','#fffdf1',j);
 add('06-pearl-white-coverts',a);a='';
 add('07-history-in-the-feather-tips',P('M239 475Q269 474 294 462M296 407Q322 419 345 427','none','#a6b5a2',1.4)+P('M303 221Q320 240 335 250M365 273Q382 285 395 288','none','#c5a67b',1.2)+P('M351 333Q372 345 392 348M216 494Q239 497 254 490','none','#77999d',1.1)+P('M388 423Q398 426 408 421','none','#b57b5b',1.4)+P('M323 363l3 -2 4 3m77 -62l5 -2 4 2','none','#d6b975',.9));
 add('08-fine-barbs-throat-and-body-light',P('M448 438q11 3 21 -4m6 9q12 0 22 -7m5 10q14 -1 24 -7m5 5q12 -1 22 -8M640 329Q655 346 645 369','none','#fdf9e9',1.2)+P('M602 387Q631 373 643 355','none','#c9b780',1.1)+chips([[476,455],[538,451],[614,411]],'#fff9e8'));
 add('09-swan-feet-resting-on-moon-rail',P('M505 466L498 492L522 512L548 509M577 455L600 476L619 490L642 484','none','#c6c7a9',6)+P('M507 467L501 491L524 509M579 456L603 477','none','#fbf0d0',1.6)+P('M526 512l-12 7m15 -7l20 2m71 -23l-10 7m15 -8l18 2','none','#a7aa8c',1.8));
 add('10-single-crescent-moon-frame',P('M204 555Q333 579 456 530Q578 466 688 476Q766 477 814 450Q797 500 727 521Q667 540 605 525Q542 528 489 557Q356 616 240 581Z','url(#epi_steel)','#a0a68a',1.9)+P('M220 559Q341 583 457 538Q571 477 680 485Q754 488 802 463','none','#fff8e1',3)+P('M257 581Q363 603 480 549Q542 519 592 520','none','#c8b681',1.7)+P('M501 545L560 555L612 532','none','#b19c69',5)+C(560,555,9,'url(#epi_gold)','#b1a171',1.4)+P('M501 544L559 553L611 531','none','#f4e8bd',1.2));
 for(let i=0;i<12;i++)a+=P('M'+(295+i*25)+' '+(578-i*2.9)+'q10 -10 20 -5','none',i%2?'#e7d7a9':'#b6b79a',.9);
 add('11-engraved-lunar-scrolls',a+P('M646 500q9 -13 19 -2q-1 11 -13 9q-8 -4 -2 -11M682 497q9 -13 19 -2q-1 11 -13 9q-8 -4 -2 -11M719 492q8 -12 18 -2q0 10 -12 9','none','#d8c28c',1.2));
 add('12-final-pearl-burnished-rim',P('M421 391Q451 366 486 362M655 215Q664 202 676 202M234 562Q287 576 335 569','none','#fffdf1',1.5)+chips([[286,574],[394,569],[660,517],[763,488]],'#ead9ac'));
 return {id:'epi',body:shell(id,s,c),wheels:[{x:560,y:555,r:135,svg:wheel('epiw1',135,'moon','#b5a77a','#fff7dd','#d4bf87').svg}],motion:'glide' as const,lift:5,caption:'终章 · 白羽金月归一'};}

function staticHeroesLate(): HeroArt[] { return [song(),yuan(),ming(),qing(),rep(),modern(),today(),epi()]; }
export type LateHeroPart = {svg:string;pivot:[number,number];kind:'wing'|'pedal'|'tail';frequency:number;amplitude:number;phase:number};
/** Runtime painter order is wheels -> body -> parts -> front. A chosen wing/tail
 * is completely removed from body/front; the original groups keep their ordering.
 * art.ts is intentionally untouched. This structural extension can be consumed
 * by runtimes supporting optional HeroArt.parts and ignored by older type imports.
 */
export function heroesLate(): Array<HeroArt & {parts:LateHeroPart[]}> {
 const heroes=staticHeroesLate(),split=heroesLateMotion(heroes);
 return heroes.map((hero,i)=>({ ...hero,body:split[i].underlay,front:split[i].body,
  parts:split[i].parts.map(part=>({svg:part.svg,pivot:[part.pivot.x,part.pivot.y] as [number,number],kind:heroesLateMotionSpec[i].kind,
   frequency:part.hz*Math.PI*2,amplitude:part.amplitudeDeg*Math.PI/180,phase:0}))
 }));
}

/** Optional introspection metadata; the main export already attaches runtime parts.
 * underlay corresponds to runtime body; body here corresponds to runtime front.
 * Every fragment owns all defs, and every viewBox remains 1000 x 760.
 */
export const heroesLateMotionSpec = [
 {id:'song',layer:'04-layered-rain-mantle',kind:'wing',pivot:{x:566,y:419},amplitudeDeg:1.8,hz:.34,phaseDeg:0},
 {id:'yuan',layer:'02-broad-primary-wing',kind:'wing',pivot:{x:518,y:411},amplitudeDeg:5.5,hz:.4,phaseDeg:0},
 {id:'ming',layer:'04-underglaze-tail-feathers',kind:'tail',pivot:{x:487,y:456},amplitudeDeg:1.4,hz:.27,phaseDeg:0},
 {id:'qing',layer:'02-long-enamel-peacock-fan',kind:'tail',pivot:{x:512,y:435},amplitudeDeg:1.2,hz:.24,phaseDeg:0},
 {id:'rep',layer:'02-articulated-steel-wing-blades',kind:'wing',pivot:{x:500,y:362},amplitudeDeg:1.8,hz:.47,phaseDeg:0},
 {id:'modern',layer:'06-white-enamel-feather-layers',kind:'wing',pivot:{x:484,y:365},amplitudeDeg:2,hz:.36,phaseDeg:0},
 {id:'today',layer:'03-wide-folded-flight-crystals',kind:'wing',pivot:{x:516,y:393},amplitudeDeg:5.2,hz:.25,phaseDeg:0},
 {id:'epi',layer:'03-gathered-white-primary-arch',kind:'wing',pivot:{x:536,y:409},amplitudeDeg:5,hz:.22,phaseDeg:0},
] as const;
export type LateHeroMotion = {
 id:string; underlay:string; body:string;
 parts:Array<{id:string;svg:string;pivot:{x:number;y:number};amplitudeDeg:number;hz:number;phaseDeg:number}>;
};
export function heroesLateMotion(heroes:HeroArt[]=staticHeroesLate()): LateHeroMotion[] {
 return heroes.map(hero=>{
  const spec=heroesLateMotionSpec.find(x=>x.id===hero.id)!;
  const defsBlock=hero.body.match(/<defs>[\s\S]*?<\/defs>/)![0];
  const content=hero.body.slice(hero.body.indexOf('</defs>')+7,hero.body.lastIndexOf('</svg>'));
  const start=content.indexOf('<g data-layer="'+spec.layer+'">');
  if(start<0)throw new Error('Missing late hero motion layer: '+spec.layer);
  let depth=0,end=-1;
  for(const token of content.slice(start).matchAll(/<\/?g(?:\s[^>]*)?>/g)){
   depth+=token[0].startsWith('</')?-1:1;
   if(depth===0){end=start+token.index!+token[0].length;break;}
  }
  if(end<0)throw new Error('Unbalanced late hero motion layer: '+spec.layer);
  const frame=(inner:string)=>'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="760" viewBox="0 0 1000 760">'+defsBlock+inner+'</svg>';
  return {id:hero.id,underlay:frame(content.slice(0,start)),body:frame(content.slice(end)),parts:[{id:spec.layer,svg:frame(content.slice(start,end)),pivot:{...spec.pivot},amplitudeDeg:spec.amplitudeDeg,hz:spec.hz,phaseDeg:spec.phaseDeg}]};
 });
}
