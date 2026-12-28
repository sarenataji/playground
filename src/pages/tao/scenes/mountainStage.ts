import * as T from "three";
import type { SceneProps } from "../stage";

export const ease = (a: number, b: number, p: number) => T.MathUtils.smoothstep(p, a, b);

export function makeStage(
  canvas: HTMLCanvasElement,
  { active, progress, reduced }: Pick<SceneProps, "active" | "progress" | "reduced">,
  right: boolean,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
  const key = new T.DirectionalLight(0xffdda0, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.8, bottom: -1.6, near: 0.1, far: 12 });
  key.shadow.normalBias = 0.005;
  key.shadow.bias = -0.00015;
  scene.add(key, key.target);
  let dirty = true;
  const resize = () => {
    dirty = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const phone = w <= 760;
    const scale = phone ? Math.min(w * 0.415, (h * 0.54 - 76) * 0.45) : Math.min(w * 0.23, h * 0.344);
    const x = w * (phone ? 0.48 : right ? 0.707 : 0.285);
    const y = phone ? h * 0.27 + 38 : h * 0.5;
    Object.assign(camera, {
      left: -x / scale,
      right: (w - x) / scale,
      top: y / scale,
      bottom: (y - h) / scale,
    });
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function run(draw: (p: number, dt: number, time: number, resized: boolean) => boolean | void) {
    let p = progress.current,
      time = 0,
      last = performance.now();
    renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!active.current) {
        p = progress.current;
        return;
      }
      if (!reduced) time += dt;
      p = reduced ? progress.current : T.MathUtils.damp(p, progress.current, 12, dt);
      if (draw(p, dt, time, dirty) === false && !dirty) return;
      dirty = false;
      renderer.render(scene, camera);
    });
    return () => {
      observer.disconnect();
      renderer.setAnimationLoop(null);
      const materials = new Set<T.Material>();
      scene.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose();
          materials.add(object.material);
        }
      });
      const textures = new Set<T.Texture>();
      for (const material of materials) {
        for (const value of Object.values(material)) if (value instanceof T.Texture) textures.add(value);
        material.dispose();
      }
      textures.forEach((texture) => texture.dispose());
      key.shadow.dispose();
      renderer.dispose();
    };
  }
  return { scene, camera, key, run };
}
