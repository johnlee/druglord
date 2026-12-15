import {useState,useEffect,useRef,type ReactNode} from "react"
import {cities,pulses,setup,options,type Game,type Action} from "../engine"
import {cue} from "../sound"
import {simulation,type Sim} from "./sim"
import {live} from "./live"
import "./arena.css"
type Mode="loading"|"ready"|"playing"|"paused"|"error"
export function Arena({g,run,children,muted,toggleAudio,pending}:{g:Game;run:(a:Action)=>void;children:ReactNode;muted:boolean;toggleAudio:()=>void;pending:boolean}){
 const e=g.encounter!,s=e.scene
 const [mode,set]=useState<Mode>("loading"),[attempt,retry]=useState(0)
 const [hud,paint]=useState("")
 const canvas=useRef<HTMLCanvasElement>(null),game=useRef<Sim|null>(null),playing=useRef(false)
 const submit=useRef(run);submit.current=run
 function pause(){
 if(!playing.current)return
 playing.current=false;game.current?.keys.clear();set("paused")
 if(document.pointerLockElement)document.exitPointerLock()
 }
 useEffect(()=>{
 const el=canvas.current
 if(!s||!el||pending)return
 let cancelled=false,raf=0,last=0,graphics:ReturnType<typeof import("./render").view>|undefined
 const sim=simulation(s,a=>{if(!cancelled){pause();submit.current(a)}},cue)
 game.current=sim
 const fail=()=>{if(!cancelled){pause();set("error");cancelAnimationFrame(raf)}}
 function draw(){
 graphics?.draw()
 const p=sim.p
 paint(p.hp+" HP · "+(p.healing>0?"Healing…":p.charge?"Heal ×1":"Heal used")+" · "+(p.reload>0?"Reloading":p.ammo+" / 6")+" · "+sim.actors.filter(a=>!a.ally&&a.hp).length+" foes")
 }
 function advance(ms:number){
 if(!playing.current)return
 for(let i=0;i<ms;i+=1000/60)sim.tick(Math.min(1/60,(ms-i)/1000))
 draw()
 }
 function frame(now:number){
 try{advance(Math.min(80,now-last));last=now;raf=requestAnimationFrame(frame)}catch{fail()}
 }
 import("./render").then(({view})=>{
 if(cancelled)return
 graphics=view(el!,sim);draw();set("ready");raf=requestAnimationFrame(frame)
 }).catch(fail)
 live.read=sim.state;live.advance=advance
 function key(ev:KeyboardEvent){
 if(!playing.current)return
 if(ev.key==="Escape")return pause()
 const code=ev.code==="Enter"?"Fire":ev.code
 if(/^(Key[WASDH]|Arrow.*|Space|Fire)$/.test(code)){
 ev.preventDefault()
 if(ev.type==="keyup")sim.keys.delete(code)
 else if(!ev.repeat)sim.keys.add(code)
 }
 }
 function lock(){if(!document.pointerLockElement)pause()}
 function mouse(ev:MouseEvent){if(playing.current&&document.pointerLockElement===el)sim.look(ev.movementX*.002,-ev.movementY*.002)}
 function release(){sim.keys.delete("Fire")}
 window.addEventListener("keydown",key);window.addEventListener("keyup",key)
 window.addEventListener("blur",pause);document.addEventListener("visibilitychange",pause)
 document.addEventListener("mousemove",mouse);window.addEventListener("mouseup",release)
 document.addEventListener("pointerlockchange",lock);el.addEventListener("webglcontextlost",fail)
 return ()=>{cancelled=true;playing.current=false;cancelAnimationFrame(raf);graphics?.dispose()
 delete live.read;delete live.advance
 window.removeEventListener("keydown",key);window.removeEventListener("keyup",key)
 window.removeEventListener("blur",pause);document.removeEventListener("visibilitychange",pause)
 document.removeEventListener("mousemove",mouse);window.removeEventListener("mouseup",release)
 document.removeEventListener("pointerlockchange",lock);el.removeEventListener("webglcontextlost",fail)
 if(document.pointerLockElement===el)document.exitPointerLock()}
 },[s,attempt,pending])
 const info=s??setup(g)
 const title=<><small>{cities[g.city].name} · Day {g.day}</small><h2>{e.title}</h2></>
 if(!s)return <div className="brief">{title}<p>{info.enemies.length} opponents · {info.allies.length} allies · {pulses[info.tier].name}</p><button disabled={pending} className="gold full" onClick={()=>run({type:"enterScene"})}>Enter city block</button><details className="battle-quick"><summary>{e.kind==="police"?"Accept penalty or appeal":e.kind==="collector"?"Payment and negotiation":"Negotiate or hire a mediator"}</summary>{children}</details></div>
 function start(){
 playing.current=true;set("playing")
 if(matchMedia("(pointer:fine)").matches)canvas.current?.requestPointerLock?.()?.catch(()=>{})
 }
 function concede(){
 const c=options(g).choices[1]
 if(confirm((e.kind==="collector"?"Debt remains and the next visit is scheduled.":("Lose $"+c.loss+" and "+c.items+" units."+(e.kind==="police"?" You will enter custody.":"")))+" Current injuries carry over. Concede?"))game.current?.end("Conceded")
 }
 return <div className="arena">
 <canvas key={attempt} ref={canvas} onMouseDown={ev=>{if(!ev.button&&playing.current)game.current?.keys.add("Fire")}}/>
 {mode==="playing"?<><b className="reticle">+</b><div className="readout">{hud}</div><button className="pause" onClick={pause}>Pause</button></>:<section className="brief">{title}
 {mode==="error"?<><p>3D unavailable. Check WebGL or retry.</p><button onClick={()=>{set("loading");retry(i=>i+1)}}>Retry</button></>:<>
 <p>Clear the street or reach the green exit. Reloading restarts this attempt.</p><p>WASD move · Mouse or arrows aim · Click or Enter fire · Space jump · H heal · Esc pause</p>
 <button className="gold full" disabled={pending||mode==="loading"} onClick={start}>{mode==="paused"?"Resume":mode==="loading"?"Loading…":"Start"}</button></>}
 <button onClick={toggleAudio}>{muted?"Enable":"Mute"} battle audio</button>
 <button disabled={pending||mode==="loading"} onClick={concede}>Concede</button>
 </section>}
 </div>
}
