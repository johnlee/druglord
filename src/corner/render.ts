import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { World, random, paint, surfaces, underRoofGLSL, lanternZ } from "./world";
import { runners } from "./squad";
import { effects, firstPerson } from "./effects";
import type { Round } from "./round";
import { orion } from "./orion";
import { deli } from "./deli";
import { nightMarket } from "./market";
import { buildings, skyline } from "./city";
import { street } from "./street";
import { haze } from "./haze";
import { details } from "./details";
import { rainwater } from "./water";

function weather(w: World) {
  const rand = random(197);
  const n = 26700,
    coords = [],
    tails = [];
  for (let i = 0; i < n; i++) {
    const x = rand() * 60 - 30,
      z = rand() * 60 - 30,
      y = rand() * 23;
    coords.push(x, y, z, x, y, z);
    tails.push(0, 0.5 + rand());
  }
  const drops = new T.BufferGeometry();
  drops.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  drops.setAttribute("tail", new T.Float32BufferAttribute(tails, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { seconds: { value: 0 } },
    vertexShader: `
      uniform float seconds;
      ${underRoofGLSL}
      attribute float tail;
      varying float strength;
      void main(){
        vec3 p=position;
        // Wrap the rain field at the edge of visibility as the camera moves.
        p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+30.,60.)-30.;
        p.y=mod(p.y-seconds*(12.+3.*fract(p.x*1.66)),23.)-.32+tail*.29;
        p.x-=p.y*.164;
        p.z+=p.y*.04;
        float d=length(p-cameraPosition);
        strength=(1.-.56*tail)*smoothstep(.55,2.4,d)*(1.-smoothstep(10.,28.,d));
        strength*=.48+.52*smoothstep(-1.,2.,p.y);
        if(underRoof(p) ||
          (abs(p.x-14.25)<2.08 && abs(p.z+3.53)<.87 && p.y<1.1) ||
          (abs(p.z-11.35)<2.19 && abs(p.x+3.58)<.87 && p.y<1.06) ||
          (length(p.xz-vec2(-6.32,-5.92))<.54 && p.y<2.13)) strength=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying float strength;
      void main(){gl_FragColor=vec4(.48,.72,.95,.152*strength);}
    `,
  });
  const rain = new T.LineSegments(drops, material);
  rain.frustumCulled = false;
  w.scene.add(rain);
  const vapor = paint(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "#ffffffe0");
    gradient.addColorStop(1, "#ffffff00");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 500; i++) {
      c.fillStyle = "#00000015";
      c.beginPath();
      c.arc(rand() * 128, rand() * 128, rand() * 16, 0, Math.PI * 2);
      c.fill();
    }
  });
  const mist = Array.from({ length: 30 }, () => {
    const puff = new T.Sprite(
      new T.SpriteMaterial({
        map: vapor,
        transparent: true,
        depthWrite: false,
        color: 0x95b7d7,
        blending: T.AdditiveBlending,
      }),
    );
    w.scene.add(puff);
    return puff;
  });
  return (time: number) => {
    material.uniforms.seconds.value = time;
    for (const [i, puff] of mist.entries()) {
      const progress = (i / 30 + time * 0.31) % 1;
      const size = 0.55 + progress * 2.15;
      puff.position.set(
        -1.89 + Math.sin(i * 21.2 + time) * 0.26 + progress * 0.62,
        progress * 2.56,
        -5.86 + Math.cos(i) * 0.2,
      );
      puff.scale.set(size, size, 1);
      puff.material.opacity = 0.105 * (1 - progress);
      puff.material.rotation = i + time * 0.49;
    }
  };
}

function finish(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  hdr: T.TextureDataType,
  reduced: boolean,
  w: World,
) {
  const hands = firstPerson(reduced, w);
  const screen = new T.WebGLRenderTarget(1, 1, { type: hdr, samples: 4 });
  const glow = new T.WebGLRenderTarget(1, 1, {
    type: hdr,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const vertexShader = `
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
  `;
  const extract = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      uniforms: { image: { value: screen.texture } },
      fragmentShader: `
      varying vec2 vUv;uniform sampler2D image;
      void main(){
        vec3 c=texture2D(image,vUv).rgb;
        gl_FragColor=vec4(max(vec3(0.),c-.52),1.);
      }`,
    }),
  );
  const film = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      uniforms: { image: { value: screen.texture }, glow: { value: glow.texture } },
      fragmentShader: `
      varying vec2 vUv;uniform sampler2D image,glow;
      vec3 halo(float level){
        vec2 stepSize=exp2(level)*.52/vec2(textureSize(glow,0));
        return .25*(textureLod(glow,vUv+stepSize,level).rgb+textureLod(glow,vUv-stepSize,level).rgb+
          textureLod(glow,vUv+stepSize*vec2(-1.,1.),level).rgb+textureLod(glow,vUv+stepSize*vec2(1.,-1.),level).rgb);
      }
      void main(){
        vec3 col=texture2D(image,vUv).rgb;
        col+=halo(1.)*.12+halo(2.7)*.15+halo(4.5)*.2+halo(6.25)*.21;
        vec2 v=vUv-.5;
        col*=1.04-.83*dot(v,v);
        col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
        gl_FragColor=vec4(clamp(col,0.,1.),1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=.019*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
      }`,
    }),
  );
  return (width: number, height: number, fast: boolean, game: Round, travel: number) => {
    const samples = fast ? 0 : 4;
    if (screen.samples !== samples) {
      screen.dispose();
      screen.samples = samples;
    }
    screen.setSize(width, height);
    glow.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
    renderer.setRenderTarget(screen);
    renderer.render(scene, camera);
    hands(renderer, camera.aspect, game, travel);
    renderer.setRenderTarget(glow);
    extract.render(renderer);
    renderer.setRenderTarget(null);
    film.render(renderer);
  };
}

export async function corner(canvas: HTMLCanvasElement, files?: Record<string, string>) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: "high-performance" });
  function dispose() {
    renderer.dispose();
    renderer.forceContextLoss();
  }
  try {
    const gl = renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const software =
      !!info &&
      /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    const compact = software || navigator.maxTouchPoints > 0;
    renderer.info.autoReset = false;
    const hdr = renderer.extensions.has("EXT_color_buffer_float") ? T.HalfFloatType : T.UnsignedByteType;
    const w = new World(await surfaces(files));
    const scene = w.scene;
    const camera = new T.PerspectiveCamera(64, 1, 0.035, 165);
    scene.background = new T.Color(0x112434);
    scene.fog = new T.FogExp2(0x244055, 0.024);
    const dome = new T.Mesh(
      new T.SphereGeometry(118, 40, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
      }`,
        fragmentShader: `
      varying vec3 ray;
      void main(){
        vec3 dir=normalize(ray);
        vec3 blue=mix(vec3(.028,.067,.097),vec3(.002,.006,.018),smoothstep(0.,.96,dir.y));
        float haze=pow(max(0.,dot(dir,normalize(vec3(.28,.5,-1.)))),11.);
        gl_FragColor=vec4(blue+vec3(.047,.072,.088)*haze,1.);
      }`,
      }),
    );
    scene.add(dome);
    scene.add(new T.HemisphereLight(0x84b8fb, 0x705454, 0.57));
    const key = new T.DirectionalLight(0x9cc6ff, 0.87);
    key.position.set(-6, 14, 4);
    scene.add(key);
    skyline(w);
    buildings(w);
    deli(w);
    const idle = street(w);
    details(w);
    nightMarket(w);
    const wheel = orion(w);
    wheel(0);
    w.batch();
    renderer.shadowMap.enabled = !software;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    key.target.position.set(20, 0, lanternZ / 2);
    scene.add(key.target);
    key.position.multiplyScalar(4).add(key.target.position);
    key.castShadow = true;
    Object.assign(key.shadow.camera, {
      left: -57,
      right: 57,
      bottom: -57,
      top: 57,
      near: 0.5,
      far: 120,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.setScalar(compact ? 1024 : 2048);
    key.shadow.normalBias = 0.032;
    scene.traverse((mesh) => {
      if (
        mesh instanceof T.Mesh &&
        !mesh.material.transparent &&
        !mesh.material.isMeshBasicMaterial &&
        mesh !== dome
      ) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    // A single local light probe anchors vehicle paint and glass to this street.
    // Local lamps outside their radius contribute very little. Keep the light count
    // constant as the viewer moves to avoid compiling new shaders at corners.
    const lamps = scene.children.filter((obj): obj is T.PointLight => obj instanceof T.PointLight);
    function lighting() {
      const scores = lamps.map((light) => ({
        light,
        d: light.position.distanceTo(camera.position) / light.distance,
      }));
      scores.sort((a, b) => a.d - b.d);
      for (const [i, item] of scores.entries())
        item.light.visible = i < (software ? 5 : compact ? 12 : 18);
    }
    lighting();
    const probe = new T.WebGLCubeRenderTarget(compact ? 128 : 256, {
      type: hdr,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    const cube = new T.CubeCamera(0.15, 125, probe);
    cube.position.set(9.5, 1.8, -4.7);
    if (!software) {
      cube.update(renderer, scene);
      scene.environment = probe.texture;
      scene.environmentIntensity = 0.62;
      w.glass.envMap = probe.texture;
      w.glass.combine = T.AddOperation;
      w.glass.reflectivity = 0.59;
    }
    const water = rainwater(w, hdr);
    haze(w);
    const rain = weather(w);
    const reduced =
      document.documentElement.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cast = runners(w, reduced),
      fx = effects(scene, reduced);
    const post = finish(renderer, scene, camera, hdr, reduced, w);
    let slow = 0,
      fast = compact,
      previous = 0;
    return {
      camera,
      blocks: w.blocks,
      dispose,
      reduced,
      draw(
        x: number,
        y: number,
        z: number,
        yaw: number,
        pitch: number,
        seconds: number,
        game: Round,
        travel: number,
      ) {
        const now = performance.now();
        const elapsed = now - previous;
        previous = now;
        if (elapsed > 46 && elapsed < 2000) slow++;
        else slow = Math.max(0, slow - 1);
        if (slow >= 6) fast = true;
        const scale = Math.min(
          devicePixelRatio,
          (software ? 576 : fast ? 952 : 2112) / innerWidth,
          (software ? 384 : fast ? 650 : 1360) / innerHeight,
        );
        const width = Math.round(innerWidth * scale),
          height = Math.round(innerHeight * scale);
        if (canvas.width !== width || canvas.height !== height) {
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        }
        renderer.info.reset();
        camera.position.set(x, y, z);
        camera.rotation.set(pitch, -yaw, 0, "YXZ");
        const t = reduced ? 0 : seconds;
        lighting();
        idle(t, game.tour);
        wheel(t);
        cast(game);
        fx(camera, game);
        rain(t);
        water(renderer, camera, t, fast);
        post(width, height, fast, game, travel);
        return renderer.info.render.calls;
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
