import * as T from "three";
import { type World, quarter, random, paint, curb, underRoofGLSL, lanternZ, orionX } from "./world";

// Mirror the same street in linear HDR. The roughest patches sample a wider
// area vertically, while pooled water keeps a sharper, moving reflection.
export function rainwater(w: World, hdr: T.TextureDataType) {
  const mirror = new T.WebGLRenderTarget(900, 510, {
    type: hdr,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const reflected = new T.PerspectiveCamera();
  const rand = random(339);
  const noise = paint(256, 256, (c) => {
    const data = c.createImageData(256, 256);
    for (let i = 0; i < data.data.length; i++) data.data[i] = rand() * 255;
    c.putImageData(data, 0, 0);
  });
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.colorSpace = T.NoColorSpace;
  const get = (id: string) => ({ value: w.assets.maps.get(id) });
  const surface = new T.ShaderMaterial({
    uniforms: {
      reflection: { value: mirror.texture },
      noiseField: { value: noise },
      seconds: { value: 0 },
      road: get("asphalt_02_diff"),
      bump: get("asphalt_02_nor_gl"),
      rough: get("asphalt_02_rough"),
      concrete: get("concrete_pavement_diff"),
      slabs: get("concrete_pavement_nor_gl"),
    },
    vertexShader: `
      varying vec3 world;
      varying vec4 clip;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        clip=projectionMatrix*viewMatrix*vec4(world,1.);
        gl_Position=clip;
      }`,
    fragmentShader: `
      varying vec3 world;
      varying vec4 clip;
      uniform sampler2D reflection,noiseField,road,bump,rough,concrete,slabs;
      uniform float seconds;

      ${underRoofGLSL}
      float band(float d,float w){return 1.-smoothstep(w,w+max(.003,fwidth(d)),abs(d));}
      vec2 drops(vec2 p){
        vec2 grid=p*3.7;
        vec2 cell=floor(grid);
        vec3 seed=texture2D(noiseField,(cell+.5)/256.).rgb;
        vec2 delta=fract(grid)-.24-.52*seed.xy;
        float age=fract(seconds*1.68+seed.z*6.);
        float radius=length(delta);
        float edge=radius-age*.238;
        return delta*sin(edge*121.)*(1.-smoothstep(.01,.067,abs(edge)))*max(0.,1.-age*1.24)*(.41+seed.x);
      }
      float pool(vec2 p,vec2 center,vec2 radius){
        vec2 dist=(p-center)/radius;
        return exp(-dot(dist,dist));
      }
      void main(){
        vec2 p=world.xz;
        vec2 lantern=p-vec2(0.,${lanternZ.toFixed(1)});
        vec2 junction=abs(p.y)<abs(lantern.y)?p:lantern;
        vec2 orion=p-vec2(${orionX.toFixed(1)},0.);
        if(abs(orion.x)<abs(p.x))junction.x=orion.x;
        vec2 a=abs(junction);
        float dist=length(cameraPosition-world);
        bool walk=world.y>.05;
        vec2 tex=p/(walk?2.15:3.4);
        vec3 base=walk?texture2D(concrete,tex).rgb:texture2D(road,tex).rgb;
        vec2 norm=(walk?texture2D(slabs,tex).rg:texture2D(bump,tex).rg)-.5;
        float wear=texture2D(rough,tex).r;
        vec3 grain=texture2D(noiseField,p*.17).rgb-.5;
        float wetArea=texture2D(noiseField,p*.001).r*.64+texture2D(noiseField,p*.004).g*.29+texture2D(noiseField,p*.021).b*.07;
        float pond=smoothstep(.48,.625,wetArea+(wear-.5)*.096+.072*band(min(a.x,a.y)-4.53,.25));
        if(walk)pond*=.52;
        vec2 uv=.5+vec2(.5,-.5)*clip.xy/clip.w;
        float facing=clamp((cameraPosition.y-world.y)/dist,0.,1.);
        float near=1.-smoothstep(5.,22.,dist);
        vec2 ripple=vec2(0.);
        if(near>0. && !underRoof(world)){
          ripple=(drops(p)+drops(p.yx+.42))*near;
        }
        vec2 waves=norm*(walk?.39:.62)+grain.rg*.032;
        vec2 bend=waves*(1.-.89*pond)+ripple*.5;
        uv+=bend*vec2(.132,.347)*(1.+.85*facing);
        float blur=(1.-pond)*.014+.0009;
        vec3 reflected=texture2D(reflection,uv, -.87).rgb*.44;
        reflected+=texture2D(reflection,uv+vec2(0.,blur),.1).rgb*.28;
        reflected+=texture2D(reflection,uv-vec2(0.,blur),.1).rgb*.28;
        float crossX=band(a.x-5.82,.88)*step(a.y,4.47)*band(mod(junction.y+.41,.82)-.41,.224);
        float crossZ=band(a.y-5.82,.88)*step(a.x,4.47)*band(mod(junction.x+.41,.82)-.41,.224);
        float stopLine=band(a.x-7.35,.124)*step(a.y,4.68)+band(a.y-7.35,.124)*step(a.x,4.68);
        float parking=band(min(a.x,a.y)-2.36,.049)*step(8.,max(a.x,a.y));
        float yellow=band(min(a.x,a.y)-.103,.048)*step(6.9,max(a.x,a.y));
        vec3 marks=vec3(.35,.36,.34)*(crossX+crossZ+parking+stopLine)+vec3(.81,.36,.027)*yellow;
        float chips=smoothstep(.21,.65,wear+.13*grain.x+norm.x*.24);
        vec3 pigment=base*(walk?.54:.46)+marks*chips;
        vec3 light=vec3(.052,.094,.142);
        light+=vec3(.34,.56,.55)*(pool(junction,vec2(4.3,-5.36),vec2(4.5))+pool(junction,vec2(-4.3,5.36),vec2(4.5)));
        light+=vec3(.48,.21,.078)*(pool(junction,vec2(-5.8,-4.36),vec2(4.5))+pool(junction,vec2(5.8,4.36),vec2(4.3)));
        light+=vec3(.11,.71,.84)*pool(orion,vec2(11.,-10.),vec2(9.));
        light+=vec3(.68,.12,.39)*pool(orion,vec2(11.,-51.),vec2(11.));
        light+=vec3(.32,.19,.79)*pool(orion,vec2(-8.,-32.),vec2(5.));
        light+=vec3(.69,.22,.057)*pool(lantern,vec2(11.4,-11.5),vec2(8.2));
        light+=vec3(.46,.09,.035)*pool(lantern,vec2(0.,14.),vec2(6.,6.7));
        light+=vec3(.055,.35,.44)*pool(lantern,vec2(-7.2,-10.),vec2(2.,5.));
        light+=vec3(.72,.45,.16)*pool(p,vec2(12.6,-7.74),vec2(6.,1.75));
        light+=vec3(.17,.42,.35)*pool(p,vec2(7.64,-11.),vec2(2.,6.2));
        for(float side=-1.;side<2.;side+=2.){
          vec2 beam=vec2(9.94,-3.53+side*.71);
          light+=vec3(1.3,1.13,.83)*pool(p,beam,vec2(2.9,.61))*smoothstep(0.,.6,12.-p.x);
          light+=vec3(.65,.015,.014)*pool(p,vec2(-3.58+side*.79,8.71),vec2(.51,1.19));
        }
        if(walk)light*=.75+.25*smoothstep(4.8,5.12,min(a.x,a.y));
        float gloss=.059+.38*pow(1.-facing,3.)+.145*pond;
        vec3 rgb=pigment*light*(.86-pond*.5+grain.x*.21);
        rgb+=reflected*(gloss+grain.g*.05+norm.y*.22)*(walk?.56:1.);
        rgb+=length(ripple)*(light*.47+vec3(.086,.124,.178));
        if(!walk){
          float tire=band(min(a.x,a.y)-1.49,.256)+band(min(a.x,a.y)-.6,.24);
          rgb*=1.-.16*max(0.,tire)*smoothstep(1.,8.,max(a.x,a.y));
          rgb*=1.-.56*exp(-max(0.,4.8-min(a.x,a.y))*9.)*smoothstep(4.4,5.,max(a.x,a.y));
        }else{
          rgb*=1.-.44*smoothstep(7.17,7.62,min(a.x,a.y));
        }
        rgb=mix(rgb,vec3(.019,.052,.078),1.-exp(-.00062*dist*dist));
        gl_FragColor=vec4(rgb,1.);
      }`,
  });
  const pavement = new T.Group();
  function pave(x: number, z: number, width: number, depth: number, h: number) {
    const patch = new T.Mesh(new T.PlaneGeometry(width, depth), surface);
    patch.rotation.x = -quarter;
    patch.position.set(x, h, z);
    pavement.add(patch);
  }
  pave(orionX / 2, lanternZ / 2, 190 + orionX, 190 - lanternZ, 0);
  for (const [x, width] of [
    [-26, 42.4],
    [orionX / 2, orionX - 9.6],
    [orionX + 26, 42.4],
  ]) {
    pave(x, 26, width, 42.4, curb);
    pave(x, lanternZ / 2, width, -lanternZ - 9.6, curb);
    pave(x, lanternZ - 26, width, 42.4, curb);
  }
  w.scene.add(pavement);
  let last = -1;
  return (renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, time: number, fast: boolean) => {
    mirror.setSize(fast ? 496 : 900, fast ? 282 : 510);
    surface.uniforms.seconds.value = time;
    if (
      reflected.aspect === camera.aspect &&
      reflected.position.x === camera.position.x &&
      reflected.position.z === camera.position.z &&
      reflected.position.y === -camera.position.y &&
      reflected.rotation.x === -camera.rotation.x &&
      reflected.rotation.y === camera.rotation.y &&
      time - last < (fast ? 0.45 : 0.19)
    )
      return;
    last = time;
    reflected.aspect = camera.aspect;
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.position.copy(camera.position);
    reflected.position.y *= -1;
    reflected.rotation.set(-camera.rotation.x, camera.rotation.y, 0, "YXZ");
    pavement.visible = false;
    renderer.setRenderTarget(mirror);
    renderer.render(w.scene, reflected);
    renderer.setRenderTarget(null);
    pavement.visible = true;
  };
}
