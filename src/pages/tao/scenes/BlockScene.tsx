import { useEffect, useRef } from "react";
import * as T from "three";
import { paperLabels, treasures } from "../content";
import type { SceneProps } from "../stage";
import { brand, sticker, timber } from "./blockWood";
import { blockLife } from "./blockLife";
import "./block.css";

const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const labels = [
  [0, -0.42, 0.92, -0.09, 1.83, 0.44],
  [0, 0.64, 0.64, 0.21, 1.25, 0.47],
  [0, -0.69, 0.25, -0.24, 1.35, 0.41],
  [0, 0.38, -0.05, 0.11, 1.89, 0.46],
  [0, -0.59, -0.45, 0.22, 1.55, 0.5],
  [0, 0.48, -0.83, -0.16, 1.63, 0.43],
  [1, 0, 0.12, -0.05, 1.88, 0.48],
  [2, 0.19, -0.37, -0.11, 1.98, 0.49],
  [1, -0.1, 0.82, 0.17, 1.13, 0.44],
  [2, -0.62, 0.36, 0.22, 1.41, 0.54],
  [1, 0, -0.63, -0.23, 1.77, 0.49],
  [0, 0.09, -0.24, -0.32, 1.71, 0.51],
  [0, -0.27, 0.47, 0.15, 1.64, 0.5],
];
const colors = ["#ffeecc", "#e4c397", "#fdedce", "#c6dbcd", "#f6e5bc", "#f5c3a6"];

export default function BlockScene({ progress, active, reduced, step }: SceneProps) {
  const surface = useRef<HTMLCanvasElement>(null);
  const peel = useRef<HTMLButtonElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const focus = useRef(-1);
  useEffect(() => {
    const canvas = surface.current!;
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 40);
    camera.position.z = 12;
    const key = new T.DirectionalLight(0xffead4, 2.34);
    key.position.set(-4, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.008;
    key.shadow.bias = -0.0002;
    scene.add(key, new T.HemisphereLight(0xfff5e9, 0xf0b793, 1.34));
    const group = new T.Group();
    scene.add(group);
    const whole = timber(3, 0);
    group.add(whole);
    const parts = treasures.map(({ glyph }, i) => {
      const wood = timber(1, i - 1);
      const mark = brand(glyph);
      wood.add(mark);
      group.add(wood);
      return { wood, mark };
    });
    const faces = [new T.Group(), new T.Group(), new T.Group()];
    group.add(...faces);
    faces[0].position.z = 1;
    faces[1].rotation.y = Math.PI / 2;
    faces[1].position.x = 1.5;
    faces[2].rotation.x = -Math.PI / 2;
    faces[2].position.y = 1.32;
    const sheets = labels.map(([side, x, y, tilt, width, height], i) => {
      const { mesh, curl } = sticker(
        paperLabels[i % paperLabels.length],
        width,
        height,
        colors[i % colors.length],
      );
      const stain = new T.Mesh(
        new T.PlaneGeometry(width, height),
        new T.MeshBasicMaterial({ color: 0x914820, transparent: true, depthWrite: false }),
      );
      stain.position.set(x, y, 0.008 + i * 0.0001);
      stain.rotation.z = tilt;
      faces[side].add(mesh, stain);
      return { mesh, curl, x, y, tilt, stain, manual: 0, t: 0 };
    });
    scene.traverse((o) => {
      if (o instanceof T.Mesh && !o.material.transparent) o.castShadow = o.receiveShadow = true;
    });
    const shade = document.createElement("canvas");
    shade.width = shade.height = 256;
    const c = shade.getContext("2d")!;
    c.filter = "blur(19px)";
    c.fillStyle = "#3a0c06";
    c.fillRect(49, 55, 158, 146);
    const shadowMap = new T.CanvasTexture(shade);
    shadowMap.colorSpace = T.SRGBColorSpace;
    const shadows = parts.map(() => {
      const mesh = new T.Mesh(
        new T.PlaneGeometry(2.5, 1.6),
        new T.MeshBasicMaterial({ map: shadowMap, transparent: true, opacity: 0.66, depthWrite: false }),
      );
      scene.add(mesh);
      return mesh;
    });
    const life = reduced ? null : blockLife(scene, group);
    let disposed = false;
    document.fonts.ready.then(() => {
      if (!disposed) dirty = true;
    });
    let lastFocus = -1,
      lastProgress = -1;
    let unit = 1,
      w = 0,
      h = 0,
      centerX = 0,
      centerY = 0,
      dirty = true;
    const resize = new ResizeObserver(() => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const small = w <= 760;
      unit = Math.min(small ? w * 0.192 : w * 0.106, small ? (h * 0.48 - 76) / 4.65 : h * 0.163);
      unit = Math.max(22, unit);
      centerX = w * (small ? 0.485 : 0.702);
      centerY = small ? (76 + h * 0.48) * 0.5 : h * 0.49;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);
      camera.left = -centerX / unit;
      camera.right = (w - centerX) / unit;
      camera.top = centerY / unit;
      camera.bottom = (centerY - h) / unit;
      camera.updateProjectionMatrix();
      Object.assign(peel.current!.style, { left: centerX + "px", top: centerY + unit * 2.12 + "px" });
      Object.assign(row.current!.style, {
        left: centerX + "px",
        top: centerY + unit * 1.26 + "px",
        width: unit * 4.83 + "px",
      });
      dirty = true;
    });
    resize.observe(canvas);
    const ray = new T.Raycaster();
    function hit(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(((e.clientX - rect.left) * 2) / w - 1, 1 - ((e.clientY - rect.top) * 2) / h),
        camera,
      );
      return ray
        .intersectObjects(group.children, true)
        .find(
          ({ object }) =>
            object.visible && object.parent?.visible && object instanceof T.Mesh && !object.material.transparent,
        )?.object;
    }
    let drag: (typeof sheets)[number] | undefined;
    let start = 0;
    const down = (e: PointerEvent) => {
      const obj = hit(e);
      drag = sheets.find((s) => s.mesh === obj);
      if (!drag) return;
      start = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (drag) {
        dirty = true;
        drag.manual = Math.min(1, Math.abs(e.clientX - start) / (unit * 1.35));
      } else {
        const obj = hit(e);
        focus.current = parts.findIndex((part) => part.wood === obj);
        canvas.style.cursor = sheets.some((s) => s.mesh === obj) ? "grab" : "auto";
      }
    };
    const up = () => {
      dirty = true;
      if (drag) drag.manual = 1;
      drag = undefined;
    };
    const leave = () => {
      focus.current = -1;
    };
    const next = () => {
      const sheet = [...sheets].reverse().find((s) => s.t < 0.95 && s.manual < 1);
      if (sheet) sheet.manual = 1;
      dirty = true;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);
    const button = peel.current!;
    button.addEventListener("click", next);
    let frame = 0,
      prev = 0,
      p = progress.current,
      time = 0;
    function render(now: number) {
      frame = requestAnimationFrame(render);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!active.current || !w) return;
      if (reduced && !dirty && lastProgress === progress.current && lastFocus === focus.current) return;
      const smooth = reduced ? 1 : 1 - Math.exp(-dt * 12);
      p += (progress.current - p) * smooth;
      if (!reduced) time += dt;
      const split = ease((p - 0.684) / 0.125);
      const turn = ease((p - 0.38) / 0.32);
      group.rotation.set(
        0.36 - 0.19 * split,
        (-0.48 + 0.83 * turn + (reduced ? 0 : 0.041 * Math.sin(time * 0.73))) * (1 - split) - 0.085 * split,
        -0.045 * (1 - split),
        "XYZ",
      );
      group.position.y = 0.23 * split;
      whole.visible = !split;
      parts.forEach(({ wood, mark }, i) => {
        wood.visible = split > 0;
        wood.position.x = (i - 1) * (1 + 0.61 * split);
        wood.position.y += ((focus.current === i ? 0.16 * split : 0) - wood.position.y) * smooth;
        mark.material.opacity = split;
        const shadow = shadows[i];
        shadow.position.set(wood.position.x + 0.3 - 0.22 * split, -1.49 + 0.34 * split, -3);
        shadow.scale.set(1.28 - 0.46 * split, 0.82 - 0.25 * split, 1);
        shadow.rotation.z = (0.145 - 0.27 * turn) * (1 - split);
      });
      sheets.forEach((s, i) => {
        const auto = ease((p - (sheets.length - i - 1) * 0.025) / 0.096);
        if (s.manual && auto === 1) s.manual = 0;
        const target = Math.max(auto, s.manual);
        s.t += (target - s.t) * (target === auto || reduced ? 1 : 1 - Math.exp(-dt * 5));
        const t = s.t;
        s.mesh.visible = t < 0.99;
        s.stain.visible = p < 0.58 && t > 0.04;
        s.stain.material.opacity = 0.1 * t * (1 - ease((p - 0.4) / 0.18));
        if (!s.mesh.visible) return;
        s.curl(Math.min(1, t * 1.36));
        s.mesh.position.set(s.x - t * t * 1.15, s.y + t * t * (3 + (i % 3)), 0.018 + i * 0.009 + t * t * 2);
        s.mesh.rotation.set(t * t * 5, Math.sin(t * 8) * t, s.tilt + t * t * (i % 2 ? 2 : -2));
        s.mesh.scale.setScalar(1 - ease((t - 0.69) / 0.31));
      });
      button.disabled = sheets.every((s) => s.manual === 1 || s.t > 0.95);
      row.current!.style.opacity = String(ease((p - 0.7) / 0.08));
      life?.(dt, time, parts[1].wood.position.y);
      renderer.render(scene, camera);
      dirty = false;
      lastProgress = p;
      lastFocus = focus.current;
    }
    frame = requestAnimationFrame(render);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      button.removeEventListener("click", next);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      key.shadow.dispose();
      renderer.dispose();
    };
  }, [active, progress, reduced]);
  return (
    <>
      <canvas className="block-canvas" ref={surface} aria-hidden="true" />
      <button type="button" ref={peel} className="block-peel" hidden={step !== 0}>
        Peel
      </button>
      <div ref={row} className="block-row" hidden={step !== 2}>
        {treasures.map(({ name, note }, i) => (
          <div
            key={name}
            tabIndex={0}
            onFocus={() => (focus.current = i)}
            onBlur={() => (focus.current = -1)}
            onPointerEnter={() => (focus.current = i)}
            onPointerLeave={() => (focus.current = -1)}
          >
            <strong>{name}</strong>
            {note}
          </div>
        ))}
      </div>
    </>
  );
}
