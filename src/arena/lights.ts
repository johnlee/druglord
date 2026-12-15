import * as T from "three";
import { edge } from "./sim";

export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Reflect only the district and cast, before the HUD, labels and first-person layer.
export function pavement(scene: T.Scene) {
  const rand = random(23);
  const grit = paint(512, 512, (c) => {
    const im = c.createImageData(512, 512);
    for (let i = 0; i < im.data.length; i += 4) {
      im.data[i] = rand() * 255;
      im.data[i + 1] = rand() * 255;
      im.data[i + 2] = rand() * 255;
      im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
  grit.anisotropy = 1;
  grit.wrapS = grit.wrapT = T.RepeatWrapping;
  grit.colorSpace = T.NoColorSpace;
  const mirror = new T.WebGLRenderTarget(384, 224);
  const reflected = new T.PerspectiveCamera();
  const road = new T.Mesh(
    new T.PlaneGeometry(edge * 2, edge * 2),
    new T.ShaderMaterial({
      uniforms: { grit: { value: grit }, reflection: { value: mirror.texture } },
      vertexShader: `
 varying vec3 world;
 varying vec4 clip;
 void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 clip=projectionMatrix*viewMatrix*vec4(world,1.);
 gl_Position=clip;
 }`,
      fragmentShader: `
 uniform sampler2D grit,reflection;
 varying vec3 world;
 varying vec4 clip;
 float line(float d,float w){return 1.-smoothstep(w,w+max(.006,fwidth(d)),abs(d));}
 void main(){
 vec2 p=world.xz;
 vec2 uv=vec2(.5)+vec2(.5,-.5)*clip.xy/clip.w;
 float distanceToEye=length(cameraPosition-world);
 vec3 g=texture2D(grit,p*.108).rgb-.5;
 float ripple=texture2D(grit,p*vec2(.015,.062)).g-.5;
 float wet=smoothstep(.18,.78,texture2D(grit,p*.0011).b+.25*ripple);
 vec2 offset=vec2(g.x*.009,(g.z+ripple)*.047)*(1.18-.8*wet);
 vec3 glow=texture2D(reflection,uv+offset).rgb;
 glow+=texture2D(reflection,uv+offset*.4+vec2(0.,.013)).rgb;
 glow+=texture2D(reflection,uv+offset*.68-vec2(0.,.011)).rgb;
 glow/=3.;
 vec2 lane=abs(mod(p+12.5,25.)-12.5);
 float center=line(lane.x-.085,.027)*step(5.,lane.y);
 float stripes=line(lane.y-4.6,.91)*step(lane.x,3.65)*step(.45,fract(p.x*1.35));
 stripes+=line(lane.x-4.6,.91)*step(lane.y,3.65)*step(.45,fract(p.y*1.35));
 float shoulder=line(lane.x-3.7,.045)*step(5.7,lane.y)+line(lane.y-3.7,.045)*step(5.7,lane.x);
 vec3 paint=vec3(.65,.32,.054)*center+vec3(.29,.34,.41)*(stripes+shoulder);
 vec3 ground=vec3(.021,.034,.06)*(.95+.65*g.x+.36*ripple);
 ground+=paint*(.72+g.r+.22*ripple);
 float fresnel=1.-clamp(cameraPosition.y/distanceToEye,0.,1.);
 vec3 rgb=ground+glow*(.18+.45*wet+.18*g.y)*(.24+fresnel);
 rgb=mix(rgb,vec3(.09,.105,.185),smoothstep(25.,95.,distanceToEye));
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  road.rotation.x = -Math.PI / 2;
  scene.add(road);
  // Reuse the reflection for stationary views between actor refreshes.
  let last = -1,
    aspect = 0;
  return {
    draw(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, time: number) {
      if (
        aspect === camera.aspect &&
        reflected.position.x === camera.position.x &&
        reflected.position.z === camera.position.z &&
        reflected.position.y === -camera.position.y &&
        reflected.rotation.y === camera.rotation.y &&
        reflected.rotation.x === -camera.rotation.x &&
        time - last < 0.2
      )
        return;
      last = time;
      aspect = camera.aspect;
      reflected.projectionMatrix.copy(camera.projectionMatrix);
      reflected.position.copy(camera.position);
      reflected.position.y *= -1;
      reflected.rotation.set(-camera.rotation.x, camera.rotation.y, 0, "YXZ");
      road.visible = false;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, reflected);
      renderer.setRenderTarget(null);
      road.visible = true;
    },
    dispose() {
      mirror.dispose();
      grit.dispose();
    },
  };
}

export function atmosphere(scene: T.Scene, reduced: boolean) {
  scene.fog = new T.FogExp2(0x676897, 0.014);
  const sky = paint(16, 512, (c) => {
    const gradient = c.createLinearGradient(0, 0, 0, 512);
    for (const [at, color] of [
      [0, "#07132c"],
      [0.28, "#243365"],
      [0.415, "#835291"],
      [0.475, "#ff8e88"],
      [0.51, "#ffc182"],
      [1, "#434478"],
    ] as const)
      gradient.addColorStop(at, color);
    c.fillStyle = gradient;
    c.fillRect(0, 0, 16, 512);
  });
  const dome = new T.Mesh(
    new T.SphereGeometry(166, 32, 32),
    new T.MeshBasicMaterial({ side: T.BackSide, map: sky, fog: false }),
  );
  scene.add(dome);
  const halo = paint(128, 128, (c) => {
    const f = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, "#fffffff2");
    f.addColorStop(0.14, "#ffffff64");
    f.addColorStop(0.44, "#ffffff22");
    f.addColorStop(1, "#ffffff00");
    c.fillStyle = f;
    c.fillRect(0, 0, 128, 128);
  });
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: halo,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      forceSinglePass: true,
    }),
    256,
  );
  glow.frustumCulled = false;
  scene.add(glow);
  const matrix = new T.Matrix4(),
    lights: { position: T.Vector3; size: T.Vector3; color: T.Color }[] = [];
  function lamp(x: number, y: number, z: number, color: number, size: number) {
    lights.push({
      position: new T.Vector3(x, y, z),
      size: new T.Vector3(size, size, size),
      color: new T.Color(color),
    });
  }
  const rain = new T.BufferGeometry(),
    rand = random(86),
    pts: number[] = [];
  for (let i = 0; i < 680; i++) {
    const x = rand() * 32 - 16,
      z = rand() * 32 - 16,
      y = rand() * 18 - 6;
    pts.push(x, y, z, x - 0.025, y - 0.23, z);
  }
  rain.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const streaks = new T.LineSegments(
    rain,
    new T.LineBasicMaterial({ color: 0xc7e7ff, transparent: true, opacity: 0.18, depthWrite: false }),
  );
  if (!reduced) scene.add(streaks);
  return {
    lamp,
    update(camera: T.Camera, time: number) {
      const p = camera.position;
      dome.position.copy(p);
      glow.count = 0;
      for (const m of lights) {
        if (m.position.distanceToSquared(p) >= 900) continue;
        glow.setMatrixAt(glow.count, matrix.compose(m.position, camera.quaternion, m.size));
        glow.setColorAt(glow.count++, m.color);
      }
      glow.instanceMatrix.needsUpdate = true;
      if (glow.instanceColor) glow.instanceColor.needsUpdate = true;
      if (!reduced) {
        streaks.position.set(Math.round(p.x / 4) * 4, 0, Math.round(p.z / 4) * 4);
        const v = rain.attributes.position;
        for (let i = 0; i < v.count; i += 2) {
          const y = ((pts[i * 3 + 1] + 6 + 18 - ((time * 10) % 18)) % 18) - 6;
          v.setY(i, y);
          v.setY(i + 1, y - 0.23);
        }
        v.needsUpdate = true;
      }
    },
    dispose() {
      sky.dispose();
      halo.dispose();
      rain.dispose();
      streaks.material.dispose();
      glow.dispose();
    },
  };
}
