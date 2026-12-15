import {camera as galleryCamera,ride,surfaceAt,sceneAt,SCENES,PRE,ridePose,worldPoint} from './world';
import {artToWorld} from './creatures';
import {clamp,mix,smooth} from './fx-kit';
import {filmWeight} from './film-planes';

// Shot control is absolute-time. Same timeline, but no painting-center camera or
// end-of-gallery freeze: the traveller owns the composition all the way home.
export const FILM_SHOTS=[
 [8,.94,742,877],[16,1.08,708,885],[25,1.16,740,899],
 [34,1.20,756,908],[39,1.11,716,890],[45,1.02,700,876],
 [52.5,1.12,738,891],[57.8,.96,690,872],[65,1.05,742,891],
 [74,.94,694,871],[81,1.08,729,896],[84.1,1.22,746,916],
 [89.5,1.10,710,891],[94.5,.85,650,843],[101,.94,680,863],
 [109,.90,710,858],[115.5,.94,700,871],[119,1.03,740,891],
 [123,1.04,728,885],[127.5,1.10,745,897],[136,.88,669,855],
 [142,.94,700,872],[150,.82,638,841],[156.7,1.12,727,899],
 [162,1.03,718,875],[168,1.17,754,850],[174.5,.94,697,864],
 [182,1.03,730,885],[191,.90,675,861],[200,.79,638,834],
 [210,.73,606,814],[220,.69,586,795],[230,.67,573,783],
 [240,.67,573,783],
] as const;
function shot(A:number){let i=0;while(i<FILM_SHOTS.length-2&&A>FILM_SHOTS[i+1][0])i++;const a=FILM_SHOTS[i],b=FILM_SHOTS[i+1],p=FILM_SHOTS[Math.max(0,i-1)],n=FILM_SHOTS[Math.min(FILM_SHOTS.length-1,i+2)],h=b[0]-a[0],u=clamp((A-a[0])/h),u2=u*u,u3=u2*u,hermite=(key:1|2|3)=>{const m0=i===0?(b[key]-a[key])/h:(b[key]-p[key])/(b[0]-p[0]),m1=i+2>=FILM_SHOTS.length?(b[key]-a[key])/h:(n[key]-a[key])/(n[0]-a[0]);return(2*u3-3*u2+1)*a[key]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[key]+(u3-u2)*h*m1;};return {S:Math.max(.58,hermite(1)),screenX:hermite(2),groundY:hermite(3)};}
export function filmEra(A:number){const exact=sceneAt(A);if(exact)return exact;return [...SCENES].reverse().find(c=>c.start<=A)||SCENES[0];}
export function filmCamera(T:number,assets?:any){
 const A=T-PRE,base=galleryCamera(T),c=filmEra(A),s=shot(A),px=ride(A);
 // Average terrain, rather than wheel pitch, so a footstep does not shake the view.
 const ground=[-.55,-.275,0,.275,.55].reduce((n,dt)=>n+surfaceAt(ride(A+dt),A+dt).y,0)/5;
 // Ease out before a long wheelbase spans the crest. This is a shot change
 // only. The road, driver pose, tire radii and travel speed stay untouched.
 const room=(a:number,b:number,c:number,d:number)=>smooth(a,b,T)*(1-smooth(c,d,T));
 const kiln=room(30,32.7,36.8,39.3),cliff=room(67.4,69.95,71.1,73.4);
 const bridge=room(108,110.7,114.05,116.75),flight=room(165.5,168.7,169.95,172.2);
 const street=room(86.7,88.4,89.4,91.1),bank=room(160.9,162.5,163.2,165.3);
 const lift=kiln*42+cliff*49+bridge*54+flight*35+street*22+bank*15;
 let S=s.S*(1-.048*bridge-.046*cliff-.028*flight-.022*kiln),x=px+(960-s.screenX)/S,y=ground+(540-s.groundY+lift)/S;
 if(T<13.3){const h=assets?.heroes.default,pose=ridePose(A,h),w=h?.wheels?.[0]||{x:300,y:590},axle=artToWorld([w.x,w.y],pose),u=smooth(2.5,8.65,T),macro=4.25-.95*smooth(0,2.8,T);S=mix(macro,s.S,u);const focusX=mix(axle[0],px,u),focusY=mix(axle[1],ground,u),focusScreenX=mix(1304,s.screenX,u),focusScreenY=mix(482,s.groundY,u);x=focusX+(960-focusScreenX)/S;y=focusY+(540-focusScreenY)/S;}
 const tilt=(Math.sin(A*.24)*.0014+Math.sin(A*.071)*.001)*(1-smooth(186,215,A));
 return {...base,A,px,x,y,S,tilt,sceneId:c.id,focus:T<11?'axle-to-road':A>191.4?'river-home':'road-cinema'};
}
// Wider than camera sampling, so a native-seek or close-to-wide move cannot expose
// an unprepared chapter. No data/content changes in the gallery cut.
export function filmVisible(T:number){
 const A=T-PRE;
 // Art plates are often shorter than a verse. The actor, ground and continuation
 // must remain resident even while the camera is outside the 1920-pixel image.
 return SCENES.filter(c=>c.id===filmEra(A).id||filmWeight(c,A)>.0001||A>=c.start-1.85&&A<=c.end+5).map(c=>c.id);
}
export function filmWanted(T:number){
 const ids=[0,2,4,6,8].flatMap(dt=>filmVisible(Math.min(243,T+dt)));
 return [...new Set(['default',...ids])];
}
export function filmAnchor(T:number,assets:any){const cam=filmCamera(T,assets),id=cam.sceneId==='pro'?'default':cam.sceneId,h=assets.heroes[id]||assets.heroes.default,pose=ridePose(T-PRE,h);return {cam,pose,point:worldPoint(cam,pose.x,pose.y)};}
