import * as T from "three";
import { stillFor } from "../still";
import { seeded } from "../paper";

export function mountainLife(island: T.Group, pane: T.MeshStandardMaterial) {
  const fog = document.createElement("canvas");
  fog.width = 512;
  fog.height = 96;
  const c = fog.getContext("2d")!;
  const random = seeded(785);
  for (let i = 0; i < 70; i++) {
    const x = random() * 2 - 1;
    c.setTransform(38 + 40 * random(), 0, 0, 8 + random() * 23, 256 + 182 * x, 48 + 12 * Math.sin(6 * x));
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, "#fff9e844");
    gradient.addColorStop(1, "#fff9e800");
    c.fillStyle = gradient;
    c.fillRect(-1, -1, 2, 2);
  }
  const map = new T.CanvasTexture(fog);
  map.colorSpace = T.SRGBColorSpace;
  const haze = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide });
  const banks = Array.from({ length: 7 }, () => {
    const mesh = new T.Mesh(new T.PlaneGeometry(1.04, 0.17), haze);
    mesh.visible = false;
    island.add(mesh);
    return mesh;
  });
  const white = new T.MeshLambertMaterial({ color: 0xfffbed, emissive: 0xaaa799, side: T.DoubleSide });
  const black = new T.MeshLambertMaterial({ color: 0x142532, side: T.DoubleSide });
  const crown = new T.MeshBasicMaterial({ color: 0xcf361c });
  const birds = Array.from({ length: 3 }, () => {
    const bird = new T.Group();
    bird.visible = false;
    island.add(bird);
    const sphere = new T.SphereGeometry(1, 10, 7);
    function part(material: T.Material, x: number, y: number, length: number, radius: number) {
      const mesh = new T.Mesh(sphere, material);
      mesh.scale.set(length, radius, radius);
      mesh.position.set(x, y, 0);
      bird.add(mesh);
      return mesh;
    }
    part(white, 0, 0, 0.046, 0.014);
    part(white, 0.052, 0.006, 0.046, 0.005).rotation.z = 0.14;
    part(black, 0.095, 0.014, 0.011, 0.008);
    part(crown, 0.095, 0.02, 0.008, 0.004);
    part(black, 0.113, 0.014, 0.019, 0.0025);
    for (const side of [-1, 1]) part(black, -0.064, 0, 0.045, 0.002).rotation.y = side * 0.07;
    const wings = [-1, 1].map((sign) => {
      const wing = new T.Group();
      wing.scale.z = sign;
      bird.add(wing);
      const panel = (material: T.Material, points: number[]) => {
        const geometry = new T.BufferGeometry();
        geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
        geometry.setIndex([0, 1, 2, 2, 3, 0]);
        geometry.computeVertexNormals();
        wing.add(new T.Mesh(geometry, material));
      };
      panel(white, [-0.03,0,0, 0.024,0,0, 0.04,0.02,0.076, -0.019,0.014,0.088]);
      panel(black, [-0.019,0.014,0.088, 0.04,0.02,0.076, 0.018,0.013,0.135, -0.034,0,0.161]);
      return wing;
    });
    bird.traverse((o) => { o.castShadow = true; });
    return { bird, wings };
  });
  let mist = 0, flight = 0, glow = 0, phase = 0;
  return (dt: number, time: number, flat: number, seeds: number) => {
    const idle = stillFor();
    const active = mist > 0;
    const fade = (v: number, start: number) => T.MathUtils.clamp(v + dt * (idle > start ? 0.64 : -1), 0, 1);
    mist = fade(mist, 2.5);
    flight = fade(flight, 5);
    glow = fade(glow, 10);
    pane.emissive.set("#ffad36").multiplyScalar(2 * seeds + 3 * glow);
    if (!active && !mist) return false;
    haze.opacity = mist * (1 - flat) * 0.38;
    banks.forEach((bank, i) => {
      const a = i * 0.898 + time * 0.059;
      bank.visible = haze.opacity > 0;
      bank.position.set(0.99 * Math.sin(a), 0.14 + 0.06 * Math.cos(i * 4 + time * 0.36), 0.99 * Math.cos(a));
      bank.rotation.y = -island.rotation.y;
    });
    if (flight) phase += dt * 0.54;
    else phase = 0;
    birds.forEach(({ bird, wings }, i) => {
      const a = phase - i * 0.31;
      const radius = 0.76 + (i === 1 ? 0.09 : -0.04 * i);
      bird.visible = flight > 0;
      bird.position.set(radius * Math.sin(a), (0.88 + 0.055 * Math.cos(a * 3 + i)) * (1 - flat) + 0.14 * flat, radius * Math.cos(a));
      bird.rotation.set(-0.22, a, 0, "YXZ");
      bird.scale.setScalar(flight * (0.98 - i * 0.09));
      const flap = 0.25 + Math.sin(time * 5.3 + i) * (0.4 + 0.32 * Math.cos(time * 1.6 + i));
      wings[0].rotation.x = flap;
      wings[1].rotation.x = -flap;
    });
    return true;
  };
}
