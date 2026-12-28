import * as T from "three";
import { stillFor } from "../still";
import { ease } from "./mountainStage";

export function vesselLife(pot: T.Group, stem: T.Group, paper: T.Texture) {
  const steam = new T.MeshBasicMaterial({ color: 0xfffae2, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide });
  const curls = [-1, 1].map((side) => {
    const geometry = new T.PlaneGeometry(1, 1, 8, 40);
    const colors = [];
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      colors.push(1, 1, 1, Math.sin(Math.PI * uv.getX(i)) ** 2 * Math.sin(Math.PI * uv.getY(i)));
    }
    geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
    const mesh = new T.Mesh(geometry, steam);
    mesh.visible = false;
    pot.add(mesh);
    return { mesh, side };
  });
  const butterfly = new T.Group();
  butterfly.visible = false;
  pot.add(butterfly);
  const body = new T.Mesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: 0x492619 }));
  body.scale.set(0.009, 0.009, 0.062);
  butterfly.add(body);
  const cream = new T.MeshStandardMaterial({ color: 0xfff4cd, map: paper, side: T.DoubleSide });
  const ochre = new T.MeshStandardMaterial({ color: 0xe57324, map: paper, side: T.DoubleSide });
  const wings = [-1, 1].map((sign) => {
    const pivot = new T.Group();
    pivot.scale.x = sign;
    butterfly.add(pivot);
    function fold(material: T.Material, points: number[]) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
      geometry.setAttribute("uv", new T.Float32BufferAttribute([0,0, 1,0, 1,1, 0,1], 2));
      geometry.setIndex([0,1,2, 0,2,3]);
      geometry.computeVertexNormals();
      pivot.add(new T.Mesh(geometry, material));
    }
    fold(ochre, [0,0,0.015, 0.113,0.025,0.019, 0.087,0,0.08, 0.043,-0.01,0.087]);
    fold(cream, [0,0,0.029, 0,0,-0.028, 0.146,0.014,-0.102, 0.109,0.035,0.003]);
    fold(ochre, [0.109,0.035,0.003, 0.146,0.014,-0.102, 0.157,0.026,-0.063, 0.134,0.039,-0.006]);
    const feeler = new T.Mesh(new T.CylinderGeometry(0.001, 0.002, 0.046, 4), body.material);
    feeler.position.set(0.01, 0.011, -0.067);
    feeler.rotation.set(-1, 0, -0.5);
    pivot.add(feeler);
    return pivot;
  });
  butterfly.traverse((o) => { o.castShadow = true; });
  const perch = new T.Vector3();
  const tip = new T.Vector3();
  const leaf = stem.children[stem.children.length - 1];
  let warmth = 0, arrival = 0, age = 0;
  return (dt: number, time: number, height: number, rim: number) => {
    const idle = stillFor();
    const active = warmth > 0;
    warmth = T.MathUtils.clamp(warmth + dt * (idle > 2.5 ? 0.75 : -0.95), 0, 1);
    arrival = T.MathUtils.clamp(arrival + dt * (idle > 5 ? 1.1 : -1.15), 0, 1);
    if (!active && !warmth) return false;
    steam.opacity = warmth * 0.51;
    curls.forEach(({ mesh, side }) => {
      mesh.visible = warmth > 0;
      const { position, uv } = mesh.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const t = uv.getY(i);
        const wave = Math.sin(8 * t - time * 1.65 + side);
        const x = side * (0.052 + 0.04 * t) + t * (wave * 0.091 + 0.07 * Math.cos(time + side));
        position.setXYZ(i, x + (uv.getX(i) - 0.5) * (0.045 + 0.15 * t), t * (0.46 + side * 0.08), 0);
      }
      mesh.position.y = height;
      position.needsUpdate = true;
    });
    if (arrival) age += dt;
    else age = 0;
    butterfly.visible = arrival > 0;
    const air = 1 - ease(0, 4.9, age) * arrival;
    perch.set(rim * 0.985, height + 0.03, rim * 0.17);
    const grown = ease(0.66, 0.91, stem.scale.x);
    if (grown) {
      tip.set(0, 0.31, 0.035);
      leaf.localToWorld(tip);
      pot.worldToLocal(tip);
      perch.lerp(tip, grown);
    }
    butterfly.position.copy(perch);
    butterfly.position.x += air * (0.24 + 0.26 * Math.sin(age * 2.3));
    butterfly.position.y += air * (0.19 - grown * 0.28 + 0.065 * Math.sin(age * 4.6));
    butterfly.position.z += air * 0.24;
    butterfly.scale.setScalar(arrival);
    butterfly.rotation.set(0.26, 0.61 + air * Math.sin(age * 2), air * 0.3 * Math.sin(age * 3));
    const flap = 0.76 + 0.55 * T.MathUtils.lerp(Math.sin(age * 1.9), Math.sin(age * 27), air);
    wings[0].rotation.z = -flap;
    wings[1].rotation.z = flap;
    return true;
  };
}
