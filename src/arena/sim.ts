import {pulses,type Setup,type Action} from "../engine"
export type Finish=Extract<Action,{type:"finishScene"}>
export type Point={x:number;z:number}
export const blocks=[[-12,-11,12,12],[12,-13,12,10],[-13,10,12,11],[13,10,12,11]]
export function clear(x:number,z:number,r=.43){
 return Math.max(Math.abs(x),Math.abs(z))<22-r&&blocks.every(([a,b,w,d])=>Math.abs(x-a)>w/2+r||Math.abs(z-b)>d/2+r)
}
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
function visible(a:Point,b:Point){
 const n=Math.ceil(dist(a,b)*3)
 for(let i=1;i<n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.08))return false
 return true
}
function move(a:Point,x:number,z:number){
 if(clear(a.x+x,a.z))a.x+=x
 if(clear(a.x,a.z+z))a.z+=z
}
export function simulation(s:Setup,finish:(a:Finish)=>void,sound:(id:"pulse"|"heal"|"counter")=>void){
 const p={x:0,z:14+s.spawn*2,y:0,vy:0,yaw:0,pitch:0,hp:s.health,charge:true,healing:0,ammo:6,reload:0,delay:0}
 const exit={x:[-2,0,2][s.exit],z:-20}
 const actors=[...s.allies.map((n,i)=>({...n,x:(i%5-2)*1.25,z:p.z+1+Math.floor(i/5),ally:true})),...s.enemies.map((health,i)=>({id:"enemy"+i,name:"",health,x:[0,-3,3,-4,4][i],z:1-(s.seed%4)-i*2,ally:false}))].map((a,i)=>({...a,hp:a.health,next:2+i*.21,flash:0}))
 const keys=new Set<string>()
 const input={x:0,z:0,assist:false}
 let time=0,done=false,hit=0,hurt=0
 function end(result:Finish["result"]){
 if(done)return
 done=true
 finish({type:"finishScene",key:s.key,result,hp:p.hp,crew:Object.fromEntries(actors.filter(a=>a.ally).map(a=>[a.id,a.hp]))})
 }
 function look(dx:number,dy:number){
 p.yaw+=dx;p.pitch=Math.max(-1.1,Math.min(1.1,p.pitch+dy))
 }
 function tick(dt:number){
 if(done)return
 time+=dt
 const held=(key:string)=>Number(keys.has(key))
 look((held("ArrowRight")-held("ArrowLeft"))*dt*1.65,(held("ArrowUp")-held("ArrowDown"))*dt)
 const x=held("KeyD")-held("KeyA")+input.x,z=held("KeyW")-held("KeyS")+input.z
 const speed=dt*4.4/Math.max(1,Math.hypot(x,z))
 move(p,(Math.cos(p.yaw)*x+Math.sin(p.yaw)*z)*speed,(Math.sin(p.yaw)*x-Math.cos(p.yaw)*z)*speed)
 if(dist(p,exit)<2.6)return end("Escape")
 if(!p.y&&keys.delete("Space"))p.vy=5
 p.vy-=dt*13;p.y=Math.max(0,p.y+p.vy*dt)
 if(p.charge&&keys.has("KeyH")&&p.hp<s.max){p.charge=false;p.healing=1.2}
 if(p.healing>0&&(p.healing-=dt)<=0){p.hp=Math.min(s.max,p.hp+35);sound("heal")}
 if(p.reload>0&&(p.reload-=dt)<=0)p.ammo=6
 p.delay-=dt
 const foes=actors.filter(a=>!a.ally&&a.hp>0)
 if(keys.has("Fire")&&p.delay<=0&&p.ammo){
 p.delay=.42
 if(!--p.ammo)p.reload=1.8
 sound("pulse")
 const target=foes.sort((a,b)=>dist(p,a)-dist(p,b)).find(a=>{
 const dx=a.x-p.x,dz=a.z-p.z
 const forward=dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)
 const pad=input.assist?forward*.045:0
 return forward>0&&Math.abs(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))<.51+pad&&Math.abs(.55+p.y+Math.tan(p.pitch)*forward)<1+pad&&visible(p,a)
 })
 if(target){target.hp=Math.max(0,target.hp-pulses[s.tier].power);hit=time+.16}
 }
 for(const [i,a] of actors.entries()){
 if(!a.hp)continue
 const d=dist(p,a)
 if(d>(a.ally?3:7)){
 const step=dt*(a.ally?4:1.1)/d
 move(a,(p.x-a.x)*step,(p.z-a.z)*step)
 }
 if(time<a.next)continue
 if(a.ally){
 const foe=foes.find(f=>f.hp&&visible(a,f))
 if(!foe)continue
 foe.hp=Math.max(0,foe.hp-4)
 a.next=time+2
 }else{
 const friends=actors.filter(f=>f.ally&&f.hp&&visible(a,f))
 const victim=friends.length&&(i+Math.floor(time/3))%3===0?friends[i%friends.length]:p
 if(!visible(a,victim))continue
 victim.hp=Math.max(0,victim.hp-(victim===p?6:12))
 if(victim===p){hurt=time+.28;sound("counter")}
 if(!p.hp)return end("Defeat")
 a.next=time+3
 }
 a.flash=time+.16
 }
 if(!foes.some(f=>f.hp))end("Victory")
 }
 return {p,actors,exit,input,keys,tick,end,look,state:()=>({p,actors,exit,time,hit,hurt,done,blocks,axes:"+x east, −z north, yaw clockwise from north"})}
}
export type Sim=ReturnType<typeof simulation>
