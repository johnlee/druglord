import * as T from "three"
import {blocks,type Sim} from "./sim"
export function view(canvas:HTMLCanvasElement,sim:Sim){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.04,140)
 scene.background=new T.Color(0xffa389)
 scene.add(new T.HemisphereLight(0xffffff,0xaaccee,2))
 const cube=new T.BoxGeometry()
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
 const mesh=new T.Mesh(cube,new T.MeshLambertMaterial({color}))
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);scene.add(mesh);return mesh
 }
 box(0,-.1,0,44,.2,44,0x425171)
 for(const [x,z,w,d] of blocks)box(x,4,z,w,8,d,0x774471)
 box(sim.exit.x,2,sim.exit.z,5,4,.2,0x10ff99)
 const people=sim.actors.map(a=>box(a.x,1,a.z,.86,2,.7,a.ally?0x32eeff:0xff4157))
 return {draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(canvas.width!==w||canvas.height!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const {p}=sim
 camera.position.set(p.x,1.55+p.y,p.z)
 camera.rotation.set(p.pitch,-p.yaw,0,"YXZ")
 people.forEach((m,i)=>{const a=sim.actors[i];m.visible=a.hp>0;m.position.set(a.x,1,a.z)})
 renderer.render(scene,camera)
 },dispose(){cube.dispose();scene.traverse(o=>{if(o instanceof T.Mesh)o.material.dispose()});renderer.dispose()}}
}
