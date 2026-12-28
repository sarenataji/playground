import * as T from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { paperTexture } from "../paper";
import type { SceneProps } from "../stage";

export const ease = (p: number, a: number, b: number) => T.MathUtils.smoothstep(p, a, b);

export function group(parent: T.Object3D, x = 0, y = 0, z = 0, scale = 1) {
  const node = new T.Group();
  node.position.set(x, y, z);
  node.scale.setScalar(scale);
  parent.add(node);
  return node;
}

export function theatre(canvas: HTMLCanvasElement, { active, progress, reduced }: Pick<SceneProps, "active" | "progress" | "reduced">) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const world = group(scene);
  world.scale.y = -1;
  const camera = new T.PerspectiveCamera(43.603, 1, 1, 4500);
  camera.position.z = 1000;
  const light = new T.DirectionalLight(0xffefd5, 1.65);
  light.position.set(-380, 640, 1200);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(1536);
  Object.assign(light.shadow.camera, { left: -850, right: 950, top: 800, bottom: -800, far: 3000 });
  light.shadow.normalBias = 1;
  scene.add(light, new T.HemisphereLight(0xfff8eb, 0xe0f3ff, 2.05));
  const grain = paperTexture(1 / 340, 47, 1.8);
  const svg = new SVGLoader();
  function cut(parent: T.Object3D, d: string, color: string, z = 0, depth = 2, map = grain) {
    const shapes = svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(path => path.toShapes(true));
    const geo = depth ? new T.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 30 }) : new T.ShapeGeometry(shapes, 12);
    const material = new T.MeshStandardMaterial({ color, map, side: T.DoubleSide });
    const mesh = new T.Mesh(geo, material);
    mesh.position.z = z;
    mesh.castShadow = !!depth;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  const probe = new T.Vector3();
  function place(node: T.Object3D, x: number, y: number, z: number, size: number) {
    probe.set(x,y,z).applyMatrix4(node.matrixWorld).project(camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const unit = h*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360)*1000);
    return { x: (1+probe.x)*w/2, y: (1-probe.y)*h/2, size: size*unit };
  }
  let mobile = false;
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    mobile = w <= 760;
    renderer.setSize(w, h, false);
    camera.zoom = Math.min(1, w / h * (mobile ? 1.12 : .9));
    camera.setViewOffset(w, h, mobile ? 0 : -.18 * w, mobile ? .19 * h : 0, w, h);
    camera.updateProjectionMatrix();
  });
  observer.observe(canvas);
  function play(draw: (p: number, time: number, dt: number, mobile: boolean) => void) {
    let p = progress.current, time = 0, last = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      if (!active.current) {
        p = progress.current;
        return;
      }
      if (!reduced) time += dt;
      p = reduced ? progress.current : T.MathUtils.damp(p, progress.current, 16, dt);
      draw(p, time, dt, mobile);
      renderer.render(scene, camera);
    });
    return () => {
      observer.disconnect();
      renderer.setAnimationLoop(null);
      scene.traverse(obj => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      grain.dispose();
      light.shadow.dispose();
      renderer.dispose();
    };
  }
  return { world, camera, cut, play, place };
}
export type Cut = ReturnType<typeof theatre>["cut"];
