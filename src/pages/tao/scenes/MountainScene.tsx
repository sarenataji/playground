import { useEffect, useRef } from "react";
import * as T from "three";
import { paperTexture, seeded } from "../paper";
import type { SceneProps } from "../stage";
import { ease, makeStage } from "./mountainStage";
import { mountainLife } from "./mountainLife";
import { spots } from "../spots";
import "./mountain.css";

const { sin, cos, abs, sqrt, PI } = Math;
function height(x: number, z: number) {
  const r = Math.hypot(x, z);
  const ridge = Math.sign(z) * sqrt(Math.max(0, abs(z) - z * z));
  const flutes = x * 28 + 3 * sin(7 * z) + sin(12 * x + 5 * z);
  const mass = Math.exp(-2.5 * Math.hypot(x - ridge, 0.055)) * (0.86 + 0.15 * cos(6.5 * z - 0.5) + 0.05 * sin(15 * z));
  const rock = 0.22 + mass + 0.07 * cos(flutes) + 0.025 * cos(flutes * 2.7) + 0.035 * sin(33 * z + 11 * x);
  const h = Math.max(0, 1 - r * r) ** 0.68 * rock;
  const terrace = 1 - ease(0.105, 0.21, Math.hypot(x, z - 0.5));
  return T.MathUtils.lerp(h + 0.005 * sin(64 * h), 0.41, terrace);
}

function terrain() {
  const geometry = new T.PlaneGeometry(2, 2, 240, 240).rotateX(-PI / 2);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i),
      b = pos.getZ(i);
    const x = a * sqrt(1 - (b * b) / 2),
      z = b * sqrt(1 - (a * a) / 2);
    pos.setXYZ(i, x, height(x, z), z);
  }
  geometry.computeVertexNormals();
  const side = { value: -1 },
    flat = { value: 0 },
    seeds = { value: 0 };
  const material = new T.MeshLambertMaterial({ map: paperTexture(3, 77, 1.7) });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { sideLight: side, flatness: flat, seeds });
    shader.vertexShader =
      "varying vec3 rock;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nrock = position;");
    shader.fragmentShader =
      "varying vec3 rock; uniform float sideLight, flatness, seeds;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec2 q = rock.xz;
      float d = q.x - sign(q.y)*sqrt(max(0.,abs(q.y)-q.y*q.y));
      float w = mix(.085, max(.001,fwidth(d)*.55), flatness);
      float exchange = 1. - abs(sideLight);
      float lit = smoothstep(-w,w,sideLight*d + exchange*q.y);
      float grain = diffuseColor.r;
      vec3 blue = vec3(.014,.073,.18), gold = vec3(1.,.735,.32);
      float dotDist = length(vec2(q.x,abs(q.y)-.5));
      float seed = 1.-smoothstep(-.004,.004,dotDist-mix(.046,.108,flatness));
      vec3 ink = mix(blue,gold,lit);
      float strata = .94 + .06*sin(rock.y*190.+q.x*4.);
      vec3 stone = mix(vec3(.016,.092,.22),vec3(.85,.47,.13),lit);
      vec3 relief = stone * (.36*grain + outgoingLight.g*1.35) * strata;
      vec3 printColor = mix(ink,mix(gold,blue,lit),seed) * (.77+.25*grain);
      outgoingLight = mix(relief, printColor, flatness);
      if(q.y < 0.) outgoingLight = mix(outgoingLight,blue,seed*seeds);
      #include <opaque_fragment>
    `,
      );
  };
  const mesh = new T.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, side, flat, seeds };
}

export default function MountainScene({ passage, progress, active, reduced, step }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const left = useRef<HTMLSpanElement>(null),
    right = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const input = slider.current!;
    const { scene, camera, key, run } = makeStage(canvas.current!, { progress, active, reduced }, true);
    const hill = terrain(),
      island = new T.Group(),
      details = new T.Group();
    scene.add(island, new T.HemisphereLight(0xe3f4ff, 0x9ab7d2, 1.12));
    island.add(hill.mesh, details);
    const random = seeded(9);
    function part(
      parent: T.Object3D,
      geometry: T.BufferGeometry,
      color: string,
      x: number,
      y: number,
      z: number,
    ) {
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }));
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }
    part(island, new T.CylinderGeometry(1, 0.94, 0.12, 160), "#195272", 0, -0.062, 0);
    part(island, new T.CylinderGeometry(1.007, 1.007, 0.014, 160), "#dfae57", 0, -0.008, 0);
    part(island, new T.CylinderGeometry(0.945, 0.91, 0.024, 160), "#b47c38", 0, -0.127, 0);
    function pine(x: number, z: number, h: number) {
      const y = height(x, z);
      part(details, new T.CylinderGeometry(0.004, 0.01, h * 1.2, 6), "#362623", x, y + h * 0.38, z);
      for (let j = 0; j < 5; j++) {
        const size = h * (0.47 - j * 0.06);
        const crown = part(
          details,
          new T.DodecahedronGeometry(size, 1),
          j % 2 ? "#215444" : "#34725a",
          x + sin(j * 4) * size * 0.33,
          y + h * (0.48 + j * 0.135),
          z,
        );
        crown.scale.set(1, 0.4, 0.76);
        crown.rotation.z = random() * 0.26 - 0.13;
      }
    }
    pine(0, -0.5, 0.245);
    for (const [x, z] of [
      [-0.54, 0.19],
      [-0.62, 0.25],
      [-0.75, 0.12],
      [0.65, 0.26],
      [0.68, 0.38],
      [0.52, 0.66],
      [-0.25, 0.68],
      [-0.34, 0.64],
      [-0.46, -0.28],
      [0.32, -0.36],
    ])
      pine(x, z, 0.105 + random() * 0.12);
    const house = new T.Group();
    details.add(house);
    house.rotation.y = 0.88;
    house.position.set(0, 0.41, 0.5);
    part(house, new T.BoxGeometry(0.22, 0.027, 0.17), "#873622", 0, 0.01, 0);
    for (const x of [-0.08, 0.08])
      for (const z of [-0.06, 0.06])
        part(house, new T.BoxGeometry(0.014, 0.125, 0.014), "#b53b18", x, 0.078, z);
    const window = part(house, new T.BoxGeometry(0.115, 0.098, 0.09), "#a37240", 0, 0.079, 0);
    for (const x of [-0.03, 0.03])
      part(house, new T.BoxGeometry(0.006, 0.11, 0.006), "#612315", x, 0.08, 0.047);
    const roof = new T.LatheGeometry(
      [
        [0, 0.24],
        [0.04, 0.175],
        [0.12, 0.14],
        [0.19, 0.155],
        [0.12, 0.126],
        [0, 0.126],
      ].map(([r, y]) => new T.Vector2(r, y)),
      4,
    );
    part(house, roof, "#173348", 0, 0, 0).rotation.y = PI / 4;
    part(house, new T.SphereGeometry(0.015), "#dfa93d", 0, 0.236, 0);
    for (let i = 0; i < 4; i++) {
      const points = Array.from({ length: 120 }, (_, j) => {
        const z = 0.26 + j * 0.00595,
          x = 0.23 + 0.025 * sin(z * 11) + i * 0.008;
        return new T.Vector3(x, height(x, z) + 0.013, z);
      });
      part(
        details,
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 160, 0.005, 5, false),
        i % 2 ? "#c2eddf" : "#57b6c4",
        0,
        0,
        0,
      );
    }
    const sun = new T.Mesh(
      new T.CircleGeometry(0.146, 96),
      new T.MeshBasicMaterial({ color: 0xffda86, map: paperTexture(), transparent: true }),
    );
    scene.add(sun);
    const life = reduced ? null : mountainLife(island, window.material);
    let manual = 0,
      origin = -1,
      angle = -1,
      previous = -1;
    input.oninput = () => {
      manual = input.valueAsNumber / 100;
      origin = progress.current;
    };
    const dispose = run((p, dt, time, resized) => {
      const rise = ease(0.68, 0.84, p),
        flat = ease(0.735, 0.84, p);
      const auto = 2 * ease(0.255, 0.505, p) - 1 - 0.99 * ease(0.52, 0.62, p);
      const weight = 1 - ease(0.003, 0.068, abs(progress.current - origin));
      if (weight === 0) origin = -1;
      const target = T.MathUtils.lerp(auto, manual, weight);
      const before = angle;
      angle = reduced || weight === 1 || previous < 0 ? target : T.MathUtils.damp(angle, target, 18, dt);
      const still = abs(before - angle) < 0.00001 && abs(previous - p) < 0.000001;
      previous = p;
      const seeds = ease(0.54, 0.61, p);
      const moving = life?.(dt, time, flat, seeds);
      if (!moving && !resized && still && (reduced || rise === 0)) return false;
      if (weight < 1) input.value = String(Math.round(angle * 100));
      hill.side.value = T.MathUtils.lerp(T.MathUtils.clamp(angle * 12, -1, 1), 1, ease(0.53, 0.59, p));
      hill.flat.value = flat;
      hill.seeds.value = seeds;
      hill.mesh.scale.y = 1 - 0.999 * flat;
      details.scale.y = 1 - 0.999 * flat;
      details.visible = flat < 0.96;
      if (!life) window.material.emissive.set("#ffad36").multiplyScalar(2 * hill.seeds.value);
      island.rotation.y = -0.88 * (1 - rise) + rise * ((p - 0.8) * 3 + time * 0.055);
      const pitch = 0.46 + rise * (PI / 2 - 0.4601),
        center = 0.48 * (1 - rise);
      camera.position.set(0, center + 5 * sin(pitch), 5 * cos(pitch));
      camera.lookAt(0, center, 0);
      camera.updateMatrixWorld();
      island.visible = reduced || passage.current <= 0.002;
      if (flat === 1) {
        const hub = new T.Vector3(0, center, 0).project(camera);
        const node = canvas.current!;
        spots.disc = {
          x: ((1 + hub.x) * node.clientWidth) / 2,
          y: ((1 - hub.y) * node.clientHeight) / 2,
          size: (1.007 * node.clientWidth) / (camera.right - camera.left),
          turn: island.rotation.y,
        };
      }
      sun.position.set(angle * 0.91, 1.06 - 0.68 * angle * angle, -1.12);
      sun.quaternion.copy(camera.quaternion);
      sun.material.opacity = 1 - ease(0.68, 0.76, p);
      key.position.set(angle * 4, 4 - 2.7 * abs(angle), -0.65);
      for (const [i, label] of [left.current!, right.current!].entries()) {
        const point = new T.Vector3((i ? 1 : -1) * 0.79, 0.56, 0.36).project(camera);
        label.style.left = (point.x + 1) * 50 + "%";
        label.style.top = (1 - point.y) * 50 + "%";
        label.style.opacity = String(1 - ease(0.65, 0.73, p));
        const name = (i ? 1 : -1) * hill.side.value > 0 ? "yang" : "yin";
        if (label.textContent !== name) label.textContent = name;
      }
    });
    return () => {
      input.oninput = null;
      dispose();
    };
  }, [progress, active, passage, reduced]);
  return (
    <>
      <canvas className="mountain-view" ref={canvas} aria-hidden="true" />
      <span className="mountain-label" ref={left} />
      <span className="mountain-label" ref={right} />
      <input
        className="mountain-slider"
        ref={slider}
        type="range"
        min="-100"
        max="100"
        defaultValue="-100"
        aria-label="Sun position"
        hidden={step >= 2}
      />
    </>
  );
}
