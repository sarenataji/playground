import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import type { Feeling } from "./witnessExperience";

type Own = {
  geometry: <T extends THREE.BufferGeometry>(g: T) => T;
  material: <T extends THREE.Material>(m: T) => T;
  texture: <T extends THREE.Texture>(t: T) => T;
};

export const feelingLooks: Record<Feeling, { color: string; jitter: number; speed: number; rise: number }> = {
  worry: { color: "#6d6791", jitter: .2, speed: 1.5, rise: 0 },
  tiredness: { color: "#74858f", jitter: .07, speed: .35, rise: -.06 },
  anger: { color: "#bd4a30", jitter: .15, speed: 2.6, rise: .1 },
  joy: { color: "#dc9c35", jitter: .11, speed: .9, rise: .16 },
};

export function createGrade(selfMap: THREE.Texture) {
  const uniforms = {
    uTime: { value: 0 }, uMood: { value: 0 }, uPulse: { value: 0 }, uFill: { value: 0 }, uSelf: { value: 0 }, uFeather: { value: 0 }, uGlow: { value: 0 }, uFocus: { value: 0 }, uSpot: { value: new THREE.Vector2(.5, .4) }, uReach: { value: .2 },
    uFeeling: { value: new THREE.Color(feelingLooks.worry.color) }, uSelfMap: { value: selfMap },
  };
  const apply = (material: THREE.MeshBasicMaterial) => {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = `
        uniform float uTime, uMood, uPulse, uFill, uSelf, uFeather, uGlow, uFocus, uReach;
        uniform vec2 uSpot;
        uniform vec3 uFeeling;
        uniform sampler2D uSelfMap;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
        }
        ${shader.fragmentShader}`.replace("#include <map_fragment>", `#include <map_fragment>
        vec3 view = mix(diffuseColor.rgb, texture2D(uSelfMap, vMapUv).rgb, uSelf);
        vec3 untouched = view;
        float reach = length((vMapUv - vec2(.5, .42)) * vec2(1.25, 1.));
        float luma = dot(view, vec3(.2126, .7152, .0722));
        view = mix(view, luma * vec3(.62, .82, 1.02), uMood * .78);
        view *= 1. - uMood * (.24 + .52 * smoothstep(.16, .68, reach));
        float chest = length((vMapUv - vec2(.5, 0.)) * vec2(1.5, 1.)) / .36;
        view += (vec3(.72, .17, .05) * exp(-chest * chest) + vec3(.2, .035, .015) * smoothstep(.2, .7, reach)) * uPulse;
        float inLight = 1. - smoothstep(uReach * .3, uReach, length((vMapUv - uSpot) * vec2(1.5, 1.)));
        view = mix(view, mix(luma * vec3(.15, .19, .23), untouched * 1.35, inLight), uFocus);
        view *= 1. + uGlow * vec3(.34, .24, .08);
        float drift = noise(vMapUv * 3.2 + vec2(uTime * .16, -uTime * .1)) * .65 + noise(vMapUv * 7.5 - uTime * .2) * .35;
        view = mix(view, uFeeling * (.45 + drift * .95), uFill * (.74 + drift * .26));
        diffuseColor.rgb = view;
        if (uFeather > .001) {
          vec2 edge = smoothstep(vec2(0.), vec2(uFeather), min(vMapUv, 1. - vMapUv));
          diffuseColor.a *= edge.x * edge.y;
        }`);
    };
  };
  return { uniforms, apply };
}

const pointFragment = `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .0, d) * vAlpha * uAlpha;
    if (a < .004) discard;
    gl_FragColor = vec4(vColor, a);
    #include <colorspace_fragment>
  }`;

export function createFeelingCloud(own: Own) {
  const count = 1500;
  const position = new Float32Array(count * 3), seed = new Float32Array(count * 4);
  const direction = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    direction.randomDirection().multiplyScalar(Math.cbrt(Math.random()));
    position.set([direction.x, direction.y, direction.z], i * 3);
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  const geometry = own.geometry(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  const uniforms = {
    uTime: { value: 0 }, uOut: { value: 0 }, uAlpha: { value: 0 }, uHeight: { value: 800 }, uJitter: { value: .2 }, uPhase: { value: 0 }, uRise: { value: 0 },
    uColor: { value: new THREE.Color(feelingLooks.worry.color) }, uHome: { value: new THREE.Vector3(-1.2, 2.1, .7) },
  };
  const material = own.material(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float uTime, uOut, uHeight, uJitter, uPhase, uRise;
      uniform vec3 uColor, uHome;
      attribute vec4 seed;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float leaving = smoothstep(seed.x * .45, .55 + seed.x * .45, uOut);
        vec3 p = position;
        float lift = fract(seed.w + uTime * uRise) - .5;
        p.y += lift * 1.3 * step(.001, abs(uRise));
        p += uJitter * vec3(sin(uPhase * (1. + seed.x) + seed.y * 40.), cos(uPhase * (1.2 + seed.y) + seed.z * 40.), sin(uPhase * (.8 + seed.z) + seed.x * 40.));
        float spin = uPhase * .22 + length(position) * 1.5;
        p.xz = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p.xz;
        vec3 around = vec3(0., 2.13, .02) + p * vec3(.95, .72, .84);
        vec3 beside = uHome + p * vec3(.5, .46, .42);
        vec3 placed = mix(around, beside, leaving);
        placed.y += sin(leaving * 3.14159) * .35;
        vec4 mv = modelViewMatrix * vec4(placed, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (.045 + seed.z * .1) * uHeight * 1.45 / -mv.z;
        vColor = uColor * (.72 + seed.y * .6);
        vAlpha = (.12 + seed.w * .3) * (1. - smoothstep(.36, .5, abs(lift)) * step(.001, abs(uRise)));
      }`,
    fragmentShader: pointFragment,
  }));
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false; points.renderOrder = 4;
  return { points, uniforms };
}

export function createDissolve(own: Own, figure: THREE.Object3D, skip: Set<THREE.Object3D>) {
  figure.updateWorldMatrix(true, true);
  const meshes: THREE.Mesh[] = [];
  figure.traverse(child => { if (child instanceof THREE.Mesh && !skip.has(child)) meshes.push(child); });
  const size = new THREE.Vector3(), bounds = new THREE.Box3();
  const weights = meshes.map(mesh => { bounds.setFromObject(mesh).getSize(size); return size.x * size.y + size.y * size.z + size.z * size.x; });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const position: number[] = [], color: number[] = [], seed: number[] = [];
  const point = new THREE.Vector3();
  meshes.forEach((mesh, index) => {
    const sampler = new MeshSurfaceSampler(mesh).build();
    const tint = (mesh.material as THREE.MeshStandardMaterial).color;
    for (let i = 0; i < Math.ceil(weights[index] / total * 11000); i++) {
      sampler.sample(point); point.applyMatrix4(mesh.matrixWorld);
      position.push(point.x, point.y, point.z); color.push(tint.r, tint.g, tint.b);
      seed.push(Math.random(), Math.random(), Math.random(), Math.random());
    }
  });
  const geometry = own.geometry(new THREE.BufferGeometry());
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 4));
  const uniforms = { uTime: { value: 0 }, uOpen: { value: 0 }, uAlpha: { value: 0 }, uHeight: { value: 800 }, uPath: { value: new THREE.Color("#8fa58c") } };
  const material = own.material(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float uTime, uOpen, uHeight;
      uniform vec3 uPath;
      attribute vec3 color;
      attribute vec4 seed;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float open = smoothstep(seed.x * .5, .5 + seed.x * .5, uOpen);
        vec3 outward = normalize(position - vec3(0., 1.35, 0.) + (seed.xyz - .5) * .8);
        vec3 p = position + outward * open * (.5 + seed.y * 3.4);
        p += open * .22 * vec3(sin(uTime * .3 + seed.z * 30.), cos(uTime * .24 + seed.x * 30.), sin(uTime * .2 + seed.y * 30.));
        p += (1. - open) * .02 * vec3(sin(uTime + seed.x * 40.), cos(uTime + seed.y * 40.), 0.);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (.012 + seed.w * .022) * uHeight * 1.45 / -mv.z;
        vColor = mix(color, uPath, open * .75);
        vAlpha = mix(.85, .5 * (1. - open * .35), open);
      }`,
    fragmentShader: pointFragment,
  }));
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false; points.renderOrder = 3;
  return { points, uniforms, materials: new Set(meshes.map(mesh => mesh.material as THREE.MeshStandardMaterial)) };
}

export function createSprite(own: Own, width: number, height: number, draw: (context: CanvasRenderingContext2D) => void, scale: number) {
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d")!;
  const texture = own.texture(new THREE.CanvasTexture(canvas)); texture.colorSpace = THREE.SRGBColorSpace;
  const paint = () => { context.clearRect(0, 0, width, height); draw(context); texture.needsUpdate = true; };
  paint();
  document.fonts.load("italic 400 64px 'Playfair Display'").then(paint, () => undefined);
  const material = own.material(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false }));
  const sprite = new THREE.Sprite(material); sprite.scale.set(scale, scale * height / width, 1); sprite.renderOrder = 6;
  return sprite;
}

export const drawText = (text: string, color: string, shadow = "") => (context: CanvasRenderingContext2D) => {
  context.font = "italic 400 76px 'Playfair Display', Georgia"; context.textAlign = "center"; context.textBaseline = "middle";
  context.fillStyle = color; context.shadowColor = shadow || "transparent"; context.shadowBlur = shadow ? 18 : 0;
  context.fillText(text, context.canvas.width / 2, context.canvas.height / 2);
};
