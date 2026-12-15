import * as T from "three";
import { type World, quarter, crossings, lanternZ, isOuterApproach } from "./world";

// Broad shafts of light scatter through the rain and low mist. Each billboard
// is depth-tested, so passing behind a building occludes the glow naturally.
export function haze(w: World) {
  const plane = new T.PlaneGeometry();
  const geometry = new T.InstancedBufferGeometry();
  geometry.setAttribute("position", plane.attributes.position);
  geometry.setIndex(plane.index);
  const points: number[] = [],
    sizes: number[] = [],
    colors: number[] = [];
  function add(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    color: number,
    intensity: number,
  ) {
    const c = new T.Color(color).multiplyScalar(intensity);
    points.push(x, y, z);
    sizes.push(width, height);
    colors.push(c.r, c.g, c.b);
  }
  for (const { x, z } of crossings) {
    const origin = new T.Vector3(x, 0, z);
    const hues =
      z === 0 ? [0xff3a1b, 0xff871d, 0x2fe3ff, 0xff4f85] : [0xff7722, 0x48e6ff, 0xf59b47, 0xe965c4];
    for (let i = 0; i < 4; i++) {
      const pos = new T.Vector3();
      const rotate = (x: number, y: number, z: number) =>
        pos
          .set(x, y, z)
          .applyAxisAngle(new T.Vector3(0, 1, 0), i * quarter)
          .add(origin);
      const amber = i % 2 === 1;
      rotate(5.38, 5.84, -7.65);
      add(pos.x, pos.y, pos.z, 5.34, 8.12, amber ? 0xff9a54 : 0x93dcff, 0.069);
      rotate(5.38, 7.54, -7.65);
      add(pos.x, pos.y, pos.z, 2.8, 2.7, amber ? 0xffac6a : 0x9ee1ff, 0.38);
      rotate(2.36, 4.91, -5.01);
      add(pos.x, pos.y, pos.z, 1.95, 1.95, amber ? 0x20ffbe : 0xff2812, 0.24);
      if (isOuterApproach(x, z, i)) {
        for (const side of [-1, 1]) {
          const row = side > 0 ? 0xff624a : 0x96deff;
          rotate(side * 1.9, 1.53, -29.32);
          add(pos.x, pos.y, pos.z, 15.7, 6.63, row, 0.081);
          rotate(side * 2.8, 6.62, -32.6);
          add(pos.x, pos.y, pos.z, 7.3, 11.6, 0x8bc6fa, 0.155);
        }
        rotate(0, 4, -44);
        add(pos.x, pos.y, pos.z, 39, 31, 0x60b6f4, 0.092);
      }
      rotate(7.23, 7.27, -7.04);
      add(pos.x, pos.y, pos.z, 5.6, 7.3, hues[i], 0.079);
    }
  }
  add(9, 3, lanternZ - 7, 10, 6, 0xff7d2a, 0.105);
  add(0, 5.5, lanternZ + 15, 15, 7, 0xff4517, 0.086);
  add(49, 4, -8, 12, 7, 0x36f8fe, 0.12);
  add(52, 6, -50, 19, 10, 0xff44ab, 0.096);
  for (const side of [-1, 1]) {
    add(11.93, 0.842, -3.53 + side * 0.62, 1.66, 1.23, 0xffebc1, 0.21);
    add(11.38, 0.74, -3.53 + side * 0.62, 3.6, 1.35, 0xffebc1, 0.088);
    add(-3.58 + side * 0.767, 0.963, 9.04, 1.19, 0.88, 0xff3e0e, 0.232);
  }
  for (const x of [8.85, 12.03, 16.42]) add(x, 2.76, -6.25, 5.4, 3.45, 0xffb872, 0.049);
  geometry.setAttribute("centerPoint", new T.InstancedBufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute("dimensions", new T.InstancedBufferAttribute(new Float32Array(sizes), 2));
  geometry.setAttribute("tint", new T.InstancedBufferAttribute(new Float32Array(colors), 3));
  geometry.instanceCount = points.length / 3;
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      attribute vec3 centerPoint, tint;
      attribute vec2 dimensions;
      varying vec2 screen;
      varying vec3 glow;
      void main(){
        vec4 p=viewMatrix*vec4(centerPoint,1.);
        p.xy+=position.xy*dimensions;
        screen=position.xy*2.;
        glow=tint*smoothstep(.36,1.94,-p.z);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 screen;
      varying vec3 glow;
      void main(){
        float s=max(0.,1.-length(screen));
        gl_FragColor=vec4(glow,s*s);
      }`,
  });
  const layer = new T.Mesh(geometry, material);
  layer.frustumCulled = false;
  w.scene.add(layer);
}
