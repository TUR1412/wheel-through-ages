import {lyrics} from './data';
import {smooth,gradient,line,clamp} from './fx-kit';
import {direction} from './choreography';

// Film typography is screen-locked. Text and internal spaces are copied intact
// from data.ts; no rewritten lyric, phonetic overlay or substituted punctuation.
export function drawFilmLyrics(g:any,A:number,cam:any){
 const index=lyrics.findIndex(l=>A>=l.s&&A<l.e);if(index<0)return;
 const l=lyrics[index],age=A-l.s,a=smooth(0,.17,age)*(1-smooth(l.e-.19,l.e,A));if(a<.002)return;
 const d=direction(A),big=d.big||index===41,night=['bronze','tang','qing','rep','today','epi','pro'].includes(cam.sceneId),ink=night?'#f3e7c3':'#203d3f',reverse=night?'#0b2334':'#e3e4c5';
 const breakAt=big?l.text.search(/\s/):-1,title=breakAt>=0?l.text.slice(0,breakAt):l.text,subtitle=breakAt>=0?l.text.slice(breakAt+1):'';
 const x=big?(cam.sceneId==='today'&&d.index===4?1322:1310):960,top=big?195:166,size=big?87:49,tracking=big?5:3;
 g.save();g.globalAlpha*=a;g.textAlign='center';g.textBaseline='middle';g.font=`${big?600:500} ${size}px FilmSerif,"KaiTi",serif`;
 // A minimal blurred stroke stabilizes contrast across dawn/night crossovers.
 g.shadowColor=reverse;g.shadowBlur=big?12:7;g.lineWidth=big?3:2;g.strokeStyle=reverse;g.lineJoin='round';
 const drawTracked=(text:string,y:number,s:number,t:number)=>{g.font=`${big?600:500} ${s}px FilmSerif,"KaiTi",serif`;const chars=[...text],widths=chars.map(ch=>ch===' '?s*.40:g.measureText(ch).width),width=widths.reduce((n,w)=>n+w,0)+Math.max(0,chars.length-1)*t;let xx=x-width/2;for(let i=0;i<chars.length;i++){const ch=chars[i],px=xx+widths[i]/2;xx+=widths[i]+t;if(ch===' ')continue;g.strokeText(ch,px,y);g.fillStyle=big?gradient(g,[0,y-s*.6],[0,y+s*.6],[[0,ink],[.55,ink],[1,night?'#cfb779':'#527562']]):ink;g.fillText(ch,px,y);}};
 drawTracked(title,top+13*(1-smooth(0,.45,age)),size,tracking);
 if(big&&subtitle){drawTracked(subtitle,top+100,36,3);line(g,[[x-108,top+62],[x+108,top+62]],ink,.85,.42);}
 // One quiet hairline suggests a sung phrase. No bouncing glyphs or fake karaoke.
 if(!big){const width=Math.min(680,g.measureText(l.text).width);line(g,[[960-width/2,top+52],[960+width/2,top+52]],ink,.8,.18);}
 g.restore();
}
