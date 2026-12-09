import {lyrics} from './data';
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));const sm=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const BEAT=.65016;
export const CHORUS_RANGES=[[82.66,103.84],[155.48,177.4]] as const;
export function direction(A:number){
 const group=CHORUS_RANGES.findIndex(([a,b])=>A>=a&&A<=b),active=group>=0,starts=group===0?[82.66,86.02,88.36,91.14,93.16,96.46,99.08,101.58]:[155.48,159.06,161.38,164.2,166.22,169.44,172.06,174.58];
 const index=active?Math.max(0,starts.findLastIndex(t=>A>=t)):-1,begin=active?starts[index]:A,end=active?(starts[index+1]||CHORUS_RANGES[group][1]):A+1,t=active?A-begin:0,u=clamp(t/(end-begin));
 const big=active&&(index===0||index===4),beatPhase=((A-56.2395)/BEAT)%1,beat=Math.pow(Math.max(0,Math.cos(beatPhase*Math.PI*2)),10),attack=active?Math.exp(-t*(big?4.7:7))*sm(0,.045,t):0;
 const gather=active?sm(0,.25,u)*(1-sm(.72,.97,u)):0;
 const mode=active?['arrival','breeze','landscape','light','river','handoff','home','depart'][index]:'travel';
 const open=active?((mode==='arrival'||mode==='river')?.9*gather:(mode==='breeze'?.56*gather:mode==='light'?.38*gather:.15)):0;
 const jump=active&&group===0&&big&&t<1.3?Math.sin(clamp(t/1.3)*Math.PI)*58:0;
 return {active,group,index,begin,end,t,u,big,beat,attack,gather,mode,open,jump,zoom:active?[1.045,1.15,1.10,1.07,1.025,1.14,1.10,1.06][index]:1.06,look:active?(mode==='handoff'?.32:mode==='breeze'?-.28:.15)+attack*.18:0,lean:active?attack*.18+beat*.035:0,beatPhase};
}
