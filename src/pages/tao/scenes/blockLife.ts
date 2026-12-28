import * as T from "three";
import { seeded } from "../paper";
import { stillFor } from "../still";

export function blockLife(scene: T.Scene, wood: T.Group) {
  const random = seeded(284);
  const dust = new T.InstancedMesh(
    new T.TetrahedronGeometry(1),
    new T.MeshLambertMaterial({ color: 0xffcf7d, emissive: 0x985322, transparent: true, depthWrite: false }),
    46,
  );
  const chips = Array.from({ length: dust.count }, () => ({
    x: random() * 4.2 - 2.1, y: random(), z: random() * 2 + 0.2,
    size: 0.014 + random() * 0.022, speed: 0.04 + random() * 0.05,
  }));
  const mote = new T.Object3D();
  dust.visible = false;
  dust.frustumCulled = false;
  scene.add(dust);
  const shoot = new T.Group();
  wood.add(shoot);
  shoot.visible = false;
  const path = new T.QuadraticBezierCurve3(new T.Vector3(), new T.Vector3(-0.1, 0.22, 0), new T.Vector3(0.025, 0.442, 0));
  shoot.add(new T.Mesh(new T.TubeGeometry(path, 16, 0.016, 6), new T.MeshStandardMaterial({ color: 0x729638 })));
  const leaves = [1, -1].map((side, index) => {
    const blade = new T.PlaneGeometry(1, 1, 10, 20);
    const pos = blade.attributes.position;
    const colors = [];
    const tint = new T.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = pos.getY(i) + 0.5;
      const x = pos.getX(i);
      const width = Math.sin(Math.PI * t);
      pos.setXYZ(i, x * 0.27 * width, t * 0.44, width * (0.077 + 0.08 * Math.abs(x)));
      tint.set(Math.abs(x) < 0.01 ? 0xbacf5c : x < 0 ? 0x529043 : 0x78a837);
      colors.push(tint.r, tint.g, tint.b);
    }
    blade.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    blade.computeVertexNormals();
    const leaf = new T.Mesh(blade, new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true }));
    leaf.position.copy(path.getPoint(index ? 0.82 : 1));
    shoot.add(leaf);
    return { leaf, side, growth: 0 };
  });
  shoot.traverse((object) => {
    object.castShadow = true;
    object.raycast = () => {};
  });
  let light = 0, growth = 0;
  return (dt: number, time: number, offset: number) => {
    const idle = stillFor();
    const fade = (v: number, start: number) => T.MathUtils.clamp(v + dt * (idle > start ? 0.65 : -1), 0, 1);
    light = fade(light, 2.5);
    dust.visible = light > 0;
    if (!light && !growth) return;
    dust.material.opacity = 0.84 * light;
    chips.forEach(({ x, y, z, size, speed }, i) => {
      const t = (y + speed * time) % 1;
      mote.position.set(x + 0.15 * Math.sin(i + time * 0.7), 2.22 - t * 3.12, z);
      mote.scale.set(1, 0.43, 0.28).multiplyScalar(size * Math.sin(t * Math.PI));
      mote.rotation.set(i + time * 0.62, i * 71 + time, i * 3 + time * 0.48);
      mote.updateMatrix();
      dust.setMatrixAt(i, mote.matrix);
    });
    dust.instanceMatrix.needsUpdate = true;
    growth = fade(growth, 5);
    shoot.visible = growth > 0;
    shoot.position.set(0.05, 1.306 + offset, 0.04);
    shoot.scale.setScalar(growth);
    shoot.rotation.z = 0.044 * Math.sin(time * 1.85);
    leaves.forEach((bud, i) => {
      bud.growth = fade(bud.growth, i ? 9.8 : 5.7);
      bud.leaf.scale.setScalar(bud.growth * (i ? 0.81 : 1));
      bud.leaf.rotation.set(0.07, bud.side * 0.39, -bud.side * (0.16 + bud.growth * 0.99));
    });
  };
}
