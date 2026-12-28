import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paperTexture, seeded } from "../paper";
import type { SceneProps } from "../stage";
import { makeStage, ease } from "./mountainStage";
import { vesselLife } from "./vesselLife";
import { spots } from "../spots";
import "./vessel.css";

const { sin, cos, PI } = Math;
const mix = T.MathUtils.lerp;
const rows = 112;
const segments = 128;

function radius(t: number) {
  return 0.374 + 0.24 * sin(PI * t * 0.88) ** 0.8 - 0.105 * ease(0.65, 0.96, t) + 0.042 * ease(0.93, 1, t);
}

function lathe(parent: T.Group, material: T.Material, count: number) {
  const geometry = new T.PlaneGeometry(1, 1, segments, count - 1);
  const pos = geometry.attributes.position;
  const mesh = new T.Mesh(geometry, material);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return (profile: number[][], cut: number, spin: number) => {
    for (let col = 0; col <= segments; col++) {
      const a = cut + (2 * PI - 2 * cut) * (1 - col / segments);
      const u = sin(a),
        v = cos(a);
      const wobble = 0.0035 * sin(2 * (a + spin)) + 0.0015 * sin(3 * (a + spin));
      for (let j = 0; j < count; j++) {
        const [r, y] = profile[j];
        const size = r * (1 + wobble * y);
        pos.setXYZ(j * (segments + 1) + col, u * size, y * (1 + wobble * 0.12), v * size);
      }
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  };
}

function sprig(parent: T.Group) {
  const branch = new T.Group();
  parent.add(branch);
  const path = new T.CatmullRomCurve3(
    [
      [0, 0, 0],
      [-0.04, 0.29, 0],
      [0.12, 0.56, 0],
      [0.18, 0.8, 0.03],
    ].map((v) => new T.Vector3(...v)),
  );
  branch.add(
    new T.Mesh(new T.TubeGeometry(path, 30, 0.008, 6), new T.MeshStandardMaterial({ color: 0x526325 })),
  );
  for (let i = 0; i < 7; i++) {
    const geometry = new T.PlaneGeometry(1, 1, 8, 16);
    const pos = geometry.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const t = 0.5 + pos.getY(j),
        x = pos.getX(j);
      pos.setXYZ(j, 0.17 * x * sin(PI * t), t * 0.34, 0.12 * sin(PI * t) + 0.04 * Math.abs(x) * sin(PI * t));
    }
    geometry.computeVertexNormals();
    const leaf = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color: i % 2 ? 0x236547 : 0x568233, side: T.DoubleSide }),
    );
    leaf.position.copy(path.getPoint(0.35 + 0.1 * i));
    leaf.rotation.set(0.25, ((i % 3) - 1) * 0.58, (i % 2 ? 1 : -1) * (1.45 - i * 0.15));
    leaf.scale.setScalar(1 - i * 0.055);
    leaf.castShadow = true;
    branch.add(leaf);
  }
  return branch;
}

export default function VesselScene({ passage, progress, active, reduced }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current!;
    const { scene, camera, key, run } = makeStage(node, { progress, active, reduced }, false);
    key.position.set(-3, 4, 2);
    key.intensity = 3.8;
    scene.add(new T.HemisphereLight(0xfff1dc, 0xf2a67e, 1.75));
    const rim = new T.DirectionalLight(0xffebc0, 2.3);
    rim.position.set(2, 2, -3);
    scene.add(rim);
    const wheel = new T.Group(),
      pot = new T.Group();
    scene.add(wheel, pot);
    const paper = paperTexture(2, 45, 1.55);
    for (const [r, y, h, color] of [
      [0.77, -0.17, 0.1, 0x55291c],
      [0.98, -0.093, 0.12, 0x894124],
      [0.985, -0.047, 0.015, 0xd08e55],
      [0.98, -0.02, 0.04, 0xb27248],
    ]) {
      const disk = new T.Mesh(
        new T.CylinderGeometry(r, r * 0.99, h, 128),
        new T.MeshStandardMaterial({ color, map: paper }),
      );
      disk.position.y = y;
      disk.receiveShadow = true;
      wheel.add(disk);
    }
    for (const r of [0.46, 0.52, 0.68, 0.71, 0.9, 0.93]) {
      const ring = new T.Mesh(
        new T.TorusGeometry(r, 0.003, 5, 128),
        new T.MeshStandardMaterial({ color: 0x733b24 }),
      );
      ring.rotation.x = PI / 2;
      wheel.add(ring);
    }
    const clayMap = paperTexture(2, 28, 1.45);
    const marks = (clayMap.image as HTMLCanvasElement).getContext("2d")!;
    marks.strokeStyle = "rgba(105,65,30,.24)";
    for (let i = 0; i < 14; i++) {
      for (let j = 1; j < 12; j++) {
        marks.beginPath();
        marks.ellipse(30 + ((i * 229) % 450), 20 + ((i * 71) % 195), 2.75 * j, 1.35 * j, i * 0.3, -2, 2.8);
        marks.stroke();
      }
    }
    const clay = new T.MeshStandardMaterial({
      color: 0xb34f31,
      map: clayMap,
      bumpMap: clayMap,
      bumpScale: 0.002,
      roughness: 0.34,
      side: T.DoubleSide,
    });
    const wall = lathe(pot, clay, 2 * rows + 5);
    const section = new T.MeshStandardMaterial({ color: 0xe08053, map: paper, side: T.DoubleSide });
    const ends = [-1, 1].map(() => {
      const mesh = new T.Mesh(new T.PlaneGeometry(1, 1, 1, rows + 2), section);
      mesh.frustumCulled = false;
      pot.add(mesh);
      return mesh;
    });
    const light = new T.MeshStandardMaterial({
      color: 0xffebbd,
      emissive: 0x754b1d,
      map: paper,
      side: T.DoubleSide,
      transparent: true,
    });
    const tea = new T.MeshStandardMaterial({
      color: 0xc76a0b,
      emissive: 0x371400,
      roughness: 0.22,
      side: T.DoubleSide,
    });
    const volume = new T.Group(),
      liquid = new T.Group();
    pot.add(volume, liquid);
    const hollow = lathe(volume, light, rows + 3);
    const fill = lathe(liquid, tea, rows + 3);
    const pour = new T.CylinderGeometry(0.016, 0.028, 1, 20, 32, true);
    const coords = pour.attributes.position;
    const tint = [];
    for (let i = 0; i < coords.count; i++) {
      const t = coords.getY(i) + 0.5;
      coords.setX(i, coords.getX(i) - 0.15 * t ** 6);
      tint.push(1, 1, 1, 1 - ease(0.68, 1, t));
    }
    pour.setAttribute("color", new T.Float32BufferAttribute(tint, 4));
    pour.computeVertexNormals();
    const stream = new T.Mesh(
      pour,
      new T.MeshStandardMaterial({ color: 0xdf800e, roughness: 0.2, vertexColors: true, transparent: true }),
    );
    const ripple = new T.Mesh(
      new T.TorusGeometry(0.08, 0.004, 6, 48),
      new T.MeshBasicMaterial({ color: 0xffca6a }),
    );
    ripple.rotation.x = PI / 2;
    pot.add(stream, ripple);
    const random = seeded(32);
    const blocks = Array.from({ length: 9 }, (_, i) => {
      const block = new T.Group();
      const page = new T.Mesh(
        new RoundedBoxGeometry(0.186, 0.3, 0.18, 3, 0.012),
        new T.MeshStandardMaterial({ color: [0xf6dfab, 0xf2cc88, 0xffefcd][i % 3], map: paper }),
      );
      page.castShadow = page.receiveShadow = true;
      const band = new T.Mesh(
        new T.BoxGeometry(0.187, 0.035, 0.182),
        new T.MeshStandardMaterial({ color: 0xb43219 }),
      );
      band.position.y = 0.101;
      block.add(page, band);
      block.rotation.y = random() * 0.14;
      wheel.add(block);
      return { block, base: 1.36 + random() * 0.1 };
    });
    const stem = sprig(wheel);
    const life = reduced ? null : vesselLife(pot, stem, paper);
    let rimRadius = 0;
    let landed = reduced || passage.current >= 0 ? 1 : 0;
    const point = new T.Vector3();
    const spot = (y: number, z: number, size: number, flat: number) => {
      point.set(0, y, z).project(camera);
      return {
        x: ((1 + point.x) * node.clientWidth) / 2,
        y: ((1 - point.y) * node.clientHeight) / 2,
        size: (size * node.clientWidth) / (camera.right - camera.left),
        flat,
      };
    };
    let drag: number | undefined,
      velocity = 0,
      spin = 0,
      stamp = 0;
    node.onpointerdown = (e) => {
      node.setPointerCapture(e.pointerId);
      drag = e.clientX;
      stamp = e.timeStamp;
      velocity = 0;
    };
    node.onpointermove = (e) => {
      if (drag === undefined) return;
      const delta = (e.clientX - drag) * 0.012;
      spin += delta;
      velocity = T.MathUtils.clamp((delta * 1000) / Math.max(8, e.timeStamp - stamp), -8, 8);
      drag = e.clientX;
      stamp = e.timeStamp;
    };
    node.onlostpointercapture = () => {
      drag = undefined;
    };
    node.onkeydown = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        spin += e.key === "ArrowLeft" ? -0.3 : 0.3;
      }
    };
    let lastSpin = Infinity,
      previous = -1;
    const dispose = run((p, dt, time) => {
      const shape = ease(0.01, 0.335, p),
        open = ease(0.125, 0.33, p);
      const cut = 1.23 * ease(0.337, 0.421, p) * (1 - ease(0.64, 0.704, p));
      if (drag === undefined && !reduced) {
        spin += dt * (velocity + 1.24 * (1 - ease(0.23, 0.36, p)));
        velocity *= Math.exp(-4 * dt);
      }
      const total = mix(0.48, 1.42, shape);
      const arrived = reduced || passage.current > -0.004;
      landed = arrived ? Math.min(1, landed + dt * 1.9) : 0;
      const plop = reduced ? 1 : 1 - Math.exp(-6 * landed) * cos(landed * 9);
      wheel.visible = arrived;
      pot.visible = landed > 0;
      pot.scale.set(2 - plop, Math.max(0.01, plop), 2 - plop);
      const moving = life?.(dt, time, total, rimRadius);
      if (Math.abs(lastSpin - spin) < 0.0001 && Math.abs(previous - p) < 0.000001) return moving ?? false;
      lastSpin = spin;
      previous = p;
      wheel.rotation.y = spin;
      clayMap.offset.x = -spin / (2 * PI);
      const outer: number[][] = [],
        inner: number[][] = [];
      const bottom = mix(total - 0.012, 0.106, open);
      const cavity = (t: number) => [mix(0.007, radius(t) - 0.069, open), mix(bottom, total, t)];
      for (let i = 0; i <= rows; i++) {
        const t = i / rows;
        const rings = 0.004 * sin(t * 167) + 0.002 * sin(t * 83 + 0.6);
        const lump = 0.51 + 0.09 * sin(t * PI) - 0.49 * t ** 5;
        outer.push([mix(lump, radius(t), shape) + rings, total * t]);
        inner.push(cavity(t));
      }
      const lip = outer[rows][0],
        inside = inner[rows][0];
      rimRadius = (lip + inside) / 2;
      wall(
        [[0, 0.001], ...outer, [(lip + inside) / 2, total + 0.019], ...inner.slice().reverse(), [0, bottom]],
        cut,
        spin,
      );
      ends.forEach((mesh, index) => {
        mesh.visible = cut > 0.001;
        const pos = mesh.geometry.attributes.position;
        const a = index ? cut : -cut;
        const w = 0.0035 * sin(2 * (a + spin)) + 0.0015 * sin(3 * (a + spin));
        for (let i = 0; i <= rows; i++) {
          for (const [k, [r, y]] of [outer[i], inner[i]].entries()) {
            pos.setXYZ(
              (i + 1) * 2 + k,
              r * sin(a) * (1 + w * y),
              y * (1 + w * 0.12),
              r * cos(a) * (1 + w * y),
            );
          }
        }
        pos.setXYZ(0, 0, 0.001, 0);
        pos.setXYZ(1, 0, bottom, 0);
        for (const k of [0, 1]) {
          const r = (lip + inside) / 2,
            y = total + 0.019;
          pos.setXYZ(
            (rows + 2) * 2 + k,
            r * sin(a) * (1 + w * y),
            y * (1 + w * 0.12),
            r * cos(a) * (1 + w * y),
          );
        }
        pos.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      });
      const level = 0.86 * ease(0.493, 0.623, p);
      light.opacity = ease(0.38, 0.43, p) * (1 - ease(0.49, 0.55, p));
      volume.visible = light.opacity > 0.001;
      liquid.visible = level > 0.001 && p < 0.705;
      function contents(fraction: number) {
        const points = Array.from({ length: rows + 1 }, (_, i) => cavity((i / rows) * fraction));
        return [[0, bottom], ...points, [0, points[rows][1]]];
      }
      if (volume.visible) hollow(contents(0.997), 0, spin);
      if (liquid.visible) fill(contents(level), 0, spin);
      const surface = mix(bottom, total, level),
        streamHeight = 2.02 - surface;
      stream.visible = p > 0.465 && p < 0.63;
      const width = ease(0.465, 0.492, p) * (1 - ease(0.596, 0.63, p));
      stream.scale.set(width, streamHeight, width);
      stream.position.set(-0.135, surface + streamHeight * 0.5, 0);
      ripple.visible = liquid.visible && stream.visible;
      ripple.position.set(-0.135, surface + 0.005, 0);
      ripple.scale.setScalar(width * (1 + 0.35 * sin(p * 185)));
      blocks.forEach(({ block, base }, i) => {
        const lift = ease(0.733 + i * 0.024, 0.8 + i * 0.024, p);
        const show = ease(0.689, 0.726, p) * (1 - lift);
        block.visible = show > 0.001;
        block.position.set(
          ((i % 3) - 1) * 0.197,
          base - 0.52 * (1 - ease(0.69, 0.724, p)) + lift * 0.87,
          (Math.floor(i / 3) - 1) * 0.196,
        );
        block.scale.setScalar(show);
        block.rotation.z = lift * 0.7;
      });
      stem.position.y = 0.99;
      stem.scale.setScalar(ease(0.91, 0.997, p));
      const pitch = 0.38 - 0.2 * ease(0.3, 0.408, p) + 0.25 * ease(0.625, 0.75, p);
      const center = 0.23 + 0.35 * shape + 0.21 * ease(0.68, 0.8, p);
      camera.position.set(0, center + 5 * sin(pitch), 5 * cos(pitch));
      camera.lookAt(0, center, 0);
      camera.updateMatrixWorld();
      if (p < 0.01) spots.wheel = spot(0, 0, 0.98, sin(pitch));
      spots.rim = spot(total + 0.015, rimRadius, 0.1, 0);
    });
    return () => {
      node.onpointerdown = node.onpointermove = node.onlostpointercapture = node.onkeydown = null;
      dispose();
    };
  }, [active, progress, passage, reduced]);
  return (
    <canvas
      className="vessel-view"
      ref={canvas}
      tabIndex={0}
      aria-label="Spin the vessel with a horizontal drag or the arrow keys"
    />
  );
}
