import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { cameraProgressAt, chapterAt, feelingNoticedAt, lightTargetAt, localProgress, phaseAt, storyThoughts, watcherPartsAt, type SceneState } from "./witnessExperience";
import { createDissolve, createFeelingCloud, createGrade, createSprite, drawText, feelingLooks } from "./witnessField";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Gaze = { x: number; y: number; movedAt: number; turn: number };
type Props = {
  progress: RefObject<number>;
  gaze: RefObject<Gaze>;
  reduced: RefObject<boolean>;
  motionPaused: RefObject<boolean>;
  state: RefObject<SceneState>;
  onReady: () => void;
  onError: () => void;
};
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

export default function WitnessScene({ progress, gaze, reduced, motionPaused, state, onReady, onError }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      callbacks.current.onError();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-label", "A continuous camera journey out of a sunlit room, through a television head, around a still seated person.");
    renderer.domElement.setAttribute("role", "img");
    container.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const ownGeometry = <T extends THREE.BufferGeometry>(g: T) => { geometries.push(g); return g; };
    const ownMaterial = <T extends THREE.Material>(m: T) => { materials.push(m); return m; };
    const own = { geometry: ownGeometry, material: ownMaterial, texture: <T extends THREE.Texture>(t: T) => { textures.push(t); return t; } };
    const standard = (color: string, roughness = 0.8, metalness = 0) => ownMaterial(new THREE.MeshStandardMaterial({ color, roughness, metalness }));
    const sphere = ownGeometry(new THREE.SphereGeometry(1, 32, 20));
    const box = (parent: THREE.Object3D, size: [number, number, number], at: [number, number, number], mat: THREE.Material, radius = 0.03) => {
      const mesh = new THREE.Mesh(ownGeometry(new RoundedBoxGeometry(...size, 3, radius)), mat);
      mesh.position.set(...at); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    const ellipsoid = (parent: THREE.Object3D, at: [number, number, number], size: [number, number, number], mat: THREE.Material) => {
      const mesh = new THREE.Mesh(sphere, mat); mesh.position.set(...at); mesh.scale.set(...size);
      mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    const rod = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], r1: number, r2: number, mat: THREE.Material) => {
      const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b), direction = end.clone().sub(start);
      const mesh = new THREE.Mesh(ownGeometry(new THREE.CylinderGeometry(r2, r1, direction.length(), 24)), mat);
      mesh.position.copy(start.add(end).multiplyScalar(.5));
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
    };
    const fabricCanvas = document.createElement("canvas"); fabricCanvas.width = fabricCanvas.height = 128;
    const fabricCtx = fabricCanvas.getContext("2d")!;
    const pixels = fabricCtx.createImageData(128, 128);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const x = (i / 4) % 128, y = Math.floor(i / 512);
      const value = 150 + Math.sin(x * 2.5) * 28 + Math.cos(y * 2.5) * 28;
      pixels.data.set([value, value, value, 255], i);
    }
    fabricCtx.putImageData(pixels, 0, 0);
    const fabric = new THREE.CanvasTexture(fabricCanvas); fabric.wrapS = fabric.wrapT = THREE.RepeatWrapping; fabric.repeat.set(8, 8); textures.push(fabric);

    const reality = new THREE.Scene(); reality.background = new THREE.Color("#abb6b1");
    const realityCamera = new THREE.PerspectiveCamera(52, 1.5, .1, 100);
    realityCamera.position.set(0, 1.6, 5.8); realityCamera.lookAt(.2, 1.6, -1.5);
    reality.add(new THREE.HemisphereLight("#e8e4d8", "#71634e", 2.2));
    const sun = new THREE.DirectionalLight("#ffe0ab", 4.3); sun.position.set(-4, 6, -5); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -7; sun.shadow.camera.right = 7; sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7; sun.shadow.normalBias = .025; sun.shadow.bias = -.0002; sun.shadow.radius = 4; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
    sun.target.position.set(1, 0, 2); reality.add(sun, sun.target);
    const plaster = standard("#c4b9a3"), wood = standard("#66513a"), darkWood = standard("#43392d"), linen = standard("#b0aa96"), ceramic = standard("#9d6949", .42);
    linen.bumpMap = fabric; linen.bumpScale = .012;
    box(reality, [15, .15, 17], [0, -.12, 0], wood);
    for (let x = -7; x <= 7; x += .48) box(reality, [.012, .004, 16], [x, -.04, 0], darkWood, .001);
    box(reality, [1.6, 6, .22], [-5.2, 2.9, -4], plaster);
    box(reality, [3.4, 6, .22], [4.3, 2.9, -4], plaster);
    box(reality, [8.5, .6, .22], [-.6, 5.6, -4], plaster);
    box(reality, [8.5, .8, .22], [-.6, .25, -4], plaster);
    box(reality, [.2, 6, 13], [-6, 2.9, 1], plaster);
    box(reality, [.2, 6, 13], [6, 2.9, 1], plaster);
    box(reality, [12.2, .2, 13], [0, 5.98, 1], plaster).castShadow = false;

    const skyCanvas = document.createElement("canvas"); skyCanvas.width = 1024; skyCanvas.height = 512;
    const skyCtx = skyCanvas.getContext("2d")!;
    const gradient = skyCtx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#7e9fa7"); gradient.addColorStop(.51, "#d9c9a4"); gradient.addColorStop(.57, "#ead4a4"); gradient.addColorStop(.59, "#79928c"); gradient.addColorStop(1, "#9eafa0");
    skyCtx.fillStyle = gradient; skyCtx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 85; i++) {
      const y = 304 + i * 2.5; skyCtx.fillStyle = `rgba(238,221,178,${.03 + (Math.sin(i * 6) + 1) * .04})`;
      skyCtx.fillRect((Math.sin(i * 17) + 1) * 180, y, 500 + Math.cos(i) * 200, 1);
    }
    const skyTexture = new THREE.CanvasTexture(skyCanvas); skyTexture.colorSpace = THREE.SRGBColorSpace; textures.push(skyTexture);
    const outdoor = new THREE.Mesh(ownGeometry(new THREE.PlaneGeometry(22, 11)), ownMaterial(new THREE.MeshBasicMaterial({ map: skyTexture })));
    outdoor.position.set(0, 3, -9); reality.add(outdoor);
    const frameMat = standard("#413e34", .6);
    for (const x of [-4.35, -2.1, .15, 2.4]) box(reality, [.075, 4.75, .16], [x, 2.95, -3.8], frameMat, .008);
    box(reality, [6.8, .075, .16], [-.98, 2.4, -3.8], frameMat, .008);
    box(reality, [7, .12, .7], [-1, .7, -3.75], plaster);
    const curtainMat = standard("#dfd6c0"); curtainMat.side = THREE.DoubleSide;
    const curtains: THREE.Mesh[] = [];
    for (const x of [-4.45, 2.45]) {
      const geo = ownGeometry(new THREE.PlaneGeometry(1.3, 5, 32, 12));
      const attr = geo.attributes.position;
      for (let i = 0; i < attr.count; i++) attr.setZ(i, Math.sin(attr.getX(i) * 31) * .075);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, curtainMat); mesh.position.set(x, 2.9, -3.45); mesh.castShadow = true; mesh.receiveShadow = true; reality.add(mesh); curtains.push(mesh);
    }
    const rugMat = standard("#bcb09a"); rugMat.bumpMap = fabric; rugMat.bumpScale = .02;
    box(reality, [5.8, .025, 4.6], [.2, -.018, .5], rugMat, .01);
    const sofa = new THREE.Group(); sofa.position.set(3.1, 0, -.9); sofa.rotation.y = -.28; reality.add(sofa);
    box(sofa, [2.3, .42, 1.1], [0, .52, 0], linen, .14);
    box(sofa, [2.3, .9, .28], [0, 1.05, -.51], linen, .13);
    for (const x of [-1.1, 1.1]) box(sofa, [.24, .67, 1.18], [x, .76, 0], linen, .1);
    for (const x of [-.53, .53]) box(sofa, [1.03, .19, .89], [x, .81, .07], linen, .07);
    for (const x of [-.9, .9]) for (const z of [-.35, .35]) rod(sofa, [x, .05, z], [x, .4, z], .05, .04, darkWood);
    const pillow = box(sofa, [.65, .64, .2], [.7, 1.12, -.28], standard("#8c674c"), .12); pillow.rotation.z = -.16;
    const tabletop = box(reality, [2.5, .14, 1.2], [.1, .68, 1.05], wood, .16);
    tabletop.rotation.y = -.12;
    for (const x of [-.8, .95]) for (const z of [.65, 1.45]) rod(reality, [x, .05, z], [x, .65, z], .035, .04, darkWood);
    const paper = standard("#d6cab2");
    box(reality, [.62, .065, .45], [-.55, .79, .95], standard("#686a55"), .009);
    const book = box(reality, [.56, .035, .4], [-.5, .84, .96], paper, .008); book.rotation.y = .18;
    const cupGeo = ownGeometry(new THREE.LatheGeometry([new THREE.Vector2(.065, 0), new THREE.Vector2(.09, .025), new THREE.Vector2(.105, .22), new THREE.Vector2(.087, .22), new THREE.Vector2(.075, .04)], 32));
    const cup = new THREE.Mesh(cupGeo, ceramic); cup.position.set(.55, .76, .95); cup.castShadow = true; reality.add(cup);
    const handle = new THREE.Mesh(ownGeometry(new THREE.TorusGeometry(.067, .014, 12, 24)), ceramic); handle.position.set(.66, .89, .95); reality.add(handle);
    const coffee = new THREE.Mesh(ownGeometry(new THREE.CircleGeometry(.084, 32)), standard("#2e2015")); coffee.rotation.x = -Math.PI / 2; coffee.position.set(.55, .96, .95); reality.add(coffee);
    const phoneCanvas = document.createElement("canvas"); phoneCanvas.width = 384; phoneCanvas.height = 640;
    const phoneCtx = phoneCanvas.getContext("2d")!;
    const drawPhone = (replied: boolean) => {
      phoneCtx.fillStyle = "#283c42"; phoneCtx.fillRect(0, 0, 384, 640);
      phoneCtx.fillStyle = "#e7e5dc"; phoneCtx.font = "32px sans-serif"; phoneCtx.fillText("9:41", 34, 60);
      phoneCtx.font = "21px sans-serif"; phoneCtx.fillStyle = "#759a94"; phoneCtx.fillRect(25, 170, 333, 135);
      phoneCtx.fillStyle = "#ffffff"; phoneCtx.fillText("Hey, is everything", 42, 214); phoneCtx.fillText("okay?", 42, 249);
      if (replied) {
        phoneCtx.fillStyle = "#c98f5e"; phoneCtx.fillRect(25, 330, 333, 135);
        phoneCtx.fillStyle = "#ffffff"; phoneCtx.fillText("I’m here when", 42, 374); phoneCtx.fillText("you’re ready.", 42, 409);
      }
      phoneCtx.fillStyle = "#bac4c2"; phoneCtx.font = "17px sans-serif"; phoneCtx.fillText("Delivered · No reply yet", 75, replied ? 502 : 342);
    };
    drawPhone(false);
    const phoneTexture = new THREE.CanvasTexture(phoneCanvas); phoneTexture.colorSpace = THREE.SRGBColorSpace; textures.push(phoneTexture);
    box(reality, [.35, .027, .63], [-.05, .777, 1.36], standard("#202725", .45), .025);
    const phoneDisplay = new THREE.Mesh(ownGeometry(new THREE.PlaneGeometry(.31, .57)), ownMaterial(new THREE.MeshBasicMaterial({ map: phoneTexture })));
    phoneDisplay.rotation.x = -Math.PI / 2; phoneDisplay.position.set(-.05, .793, 1.36); reality.add(phoneDisplay);
    const phoneGlow = new THREE.PointLight("#b8ddd3", .08, 1.7); phoneGlow.position.set(-.05, 1, 1.36); reality.add(phoneGlow);
    const thoughts = storyThoughts.map(thought => {
      const sprite = createSprite(own, 1024, 160, drawText(thought.text, "#fff3dd", "#16201c"), 1);
      sprite.material.depthTest = false; sprite.renderOrder = 10; reality.add(sprite);
      return { ...thought, sprite, pushX: 0, pushY: 0, arrived: 0 };
    });
    const passingThoughts = ["They might be upset.", "Me, watching.", "What’s for dinner?"].map(text => {
      const sprite = createSprite(own, 1024, 160, drawText(text, "#fff6e4", "#33443c"), 3.1);
      sprite.position.z = -2.6; reality.add(sprite); return sprite;
    });
    const steamMaterial = ownMaterial(new THREE.MeshBasicMaterial({ color: "#f3e8cd", transparent: true, opacity: .16, depthWrite: false }));
    const steam = new THREE.Group(); reality.add(steam);
    for (let i = 0; i < 5; i++) {
      const wisp = new THREE.Mesh(ownGeometry(new THREE.TorusGeometry(.022 + i * .004, .003, 6, 24, Math.PI * 1.5)), steamMaterial);
      wisp.position.set(.55, 1.06 + i * .065, .95); wisp.rotation.x = .3; steam.add(wisp);
    }
    const pot = new THREE.Mesh(ownGeometry(new THREE.CylinderGeometry(.34, .24, .55, 32)), ceramic); pot.position.set(-3.4, .27, -2.5); pot.castShadow = true; reality.add(pot);
    const leafMat = standard("#4e6040");
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.4, height = .8 + (i % 5) * .24;
      const x = -3.4 + Math.cos(angle) * .5, z = -2.5 + Math.sin(angle) * .4;
      rod(reality, [-3.4, .45, -2.5], [x, height, z], .012, .007, leafMat);
      const leaf = ellipsoid(reality, [x, height, z], [.14, .32, .025], leafMat); leaf.rotation.set(.4, angle, -.6 + (i % 3) * .5);
    }
    rod(reality, [4.6, .1, -2.8], [4.6, 2.1, -2.8], .025, .025, darkWood);
    const shade = new THREE.Mesh(ownGeometry(new THREE.CylinderGeometry(.3, .53, .6, 40, 1, true)), standard("#e4c99d")); shade.position.set(4.6, 2.17, -2.8); reality.add(shade);
    const lampLight = new THREE.PointLight("#ffcf85", 8, 4); lampLight.position.set(4.6, 1.9, -2.8); reality.add(lampLight);

    const target = new THREE.WebGLRenderTarget(1500, 1000, { depthBuffer: true, samples: 4, type: THREE.HalfFloatType });
    target.texture.colorSpace = THREE.LinearSRGBColorSpace;
    const selfTarget = new THREE.WebGLRenderTarget(900, 600, { depthBuffer: true, samples: 4 });
    selfTarget.texture.colorSpace = THREE.LinearSRGBColorSpace;
    const selfCamera = new THREE.PerspectiveCamera(30, 1.5, .1, 60);
    selfCamera.position.set(-1.5, 2.5, -5.6); selfCamera.lookAt(0, 1.45, 0);
    const grade = createGrade(selfTarget.texture);
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#bdb5a6"); scene.fog = new THREE.Fog("#bdb5a6", 17, 45);
    const camera = new THREE.PerspectiveCamera(38, 1, .02, 80);
    scene.add(new THREE.HemisphereLight("#f5eede", "#827c70", 2.4));
    const key = new THREE.DirectionalLight("#ffe6bf", 3.3); key.position.set(-3.5, 7, 4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.camera.left = -5; key.shadow.camera.right = 5; key.shadow.camera.top = 5; key.shadow.camera.bottom = -5; key.shadow.normalBias = .018; key.shadow.bias = -.0001; key.shadow.radius = 5; key.shadow.autoUpdate = false; key.shadow.needsUpdate = true; scene.add(key);
    const rim = new THREE.DirectionalLight("#dae9ec", 2); rim.position.set(2, 4, -4); scene.add(rim);
    const groundMat = standard("#b8b09f", .95);
    const ground = new THREE.Mesh(ownGeometry(new THREE.PlaneGeometry(180, 180)), groundMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const shadowCanvas = document.createElement("canvas"); shadowCanvas.width = shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext("2d")!;
    const shadowGradient = shadowCtx.createRadialGradient(64, 64, 5, 64, 64, 64); shadowGradient.addColorStop(0, "rgba(29,23,17,.37)"); shadowGradient.addColorStop(1, "rgba(29,23,17,0)"); shadowCtx.fillStyle = shadowGradient; shadowCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas); textures.push(shadowTex);
    const contactMaterial = ownMaterial(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    const contact = new THREE.Mesh(ownGeometry(new THREE.PlaneGeometry(3.8, 3.8)), contactMaterial);
    contact.rotation.x = -Math.PI / 2; contact.position.y = .006; scene.add(contact);

    const person = new THREE.Group(); scene.add(person);
    const walnut = standard("#534332", .42), upholstery = standard("#544d40", .93);
    upholstery.bumpMap = fabric; upholstery.bumpScale = .012;
    box(person, [1.13, .18, 1.05], [0, .7, .04], walnut, .09);
    box(person, [1.08, .22, .95], [0, .85, .08], upholstery, .1);
    const chairBack = box(person, [1.13, .89, .13], [0, 1.3, -.43], walnut, .07); chairBack.rotation.x = -.13;
    const chairCushion = box(person, [1.02, .78, .18], [0, 1.32, -.31], upholstery, .1); chairCushion.rotation.x = -.13;
    for (const side of [-1, 1]) {
      rod(person, [side * .61, .02, -.49], [side * .49, .76, -.31], .037, .044, walnut);
      rod(person, [side * .61, .02, .59], [side * .49, .76, .4], .037, .044, walnut);
      rod(person, [side * .54, .72, .41], [side * .54, 1.14, .41], .026, .026, walnut);
      box(person, [.12, .09, 1], [side * .57, 1.17, .05], walnut, .04);
    }
    const sweater = standard("#616656", .97); sweater.bumpMap = fabric; sweater.bumpScale = .012;
    const trousers = standard("#3c4038", .95); trousers.bumpMap = fabric; trousers.bumpScale = .008;
    const skin = standard("#b48a69", .82), shoe = standard("#54473a", .67), sole = standard("#282820", .92);
    const torsoProfile = [[.0, 0], [.31, .02], [.34, .13], [.32, .3], [.36, .53], [.37, .64], [.28, .71], [.14, .77], [.12, .79]].map(([r, y]) => new THREE.Vector2(r, y));
    const torso = new THREE.Mesh(ownGeometry(new THREE.LatheGeometry(torsoProfile, 48)), sweater); torso.position.set(0, .94, -.06); torso.scale.z = .68; torso.rotation.x = -.07; torso.castShadow = true; torso.receiveShadow = true; person.add(torso);
    ellipsoid(person, [0, .97, .08], [.34, .2, .29], trousers);
    rod(person, [0, 1.67, -.01], [0, 1.91, 0], .115, .105, skin);
    const collar = new THREE.Mesh(ownGeometry(new THREE.TorusGeometry(.127, .023, 12, 40)), sweater); collar.rotation.x = Math.PI / 2; collar.position.set(0, 1.7, -.01); person.add(collar);
    for (const s of [-1, 1]) {
      const thigh = ellipsoid(person, [s * .2, .91, .42], [.18, .18, .43], trousers); thigh.rotation.y = s * -.12;
      ellipsoid(person, [s * .24, .83, .75], [.165, .18, .16], trousers);
      rod(person, [s * .24, .81, .76], [s * .27, .22, .85], .13, .1, trousers);
      ellipsoid(person, [s * .255, .49, .8], [.115, .29, .115], trousers);
      box(person, [.27, .075, .49], [s * .28, .057, .98], sole, .05);
      ellipsoid(person, [s * .28, .15, .99], [.139, .105, .255], shoe);
      ellipsoid(person, [s * .33, 1.53, -.03], [.16, .17, .15], sweater);
      rod(person, [s * .35, 1.53, 0], [s * .47, 1.17, .15], .14, .11, sweater);
      ellipsoid(person, [s * .47, 1.17, .15], [.113, .11, .12], sweater);
      rod(person, [s * .47, 1.18, .14], [s * .48, 1.18, .44], .105, .08, sweater);
      ellipsoid(person, [s * .48, 1.16, .51], [.075, .045, .1], skin);
      for (let f = 0; f < 4; f++) {
        const x = s * .48 + (f - 1.5) * .031;
        rod(person, [x, 1.155, .54], [x, 1.12, .63 - Math.abs(f - 1.5) * .018], .015, .011, skin);
        ellipsoid(person, [x, 1.12, .62 - Math.abs(f - 1.5) * .018], [.012, .015, .024], skin);
      }
      const thumb = ellipsoid(person, [s * .405, 1.14, .52], [.027, .031, .065], skin); thumb.rotation.y = s * .5;
    }

    const tv = new THREE.Group(); tv.position.set(0, 2.13, 0); person.add(tv);
    const shell = standard("#b3aa92", .55), bezel = standard("#292d29", .48), metal = standard("#888b7f", .3, .55);
    box(tv, [1.18, .87, .77], [0, 0, -.025], shell, .105);
    box(tv, [1.1, .79, .055], [0, 0, .373], bezel, .08);
    box(tv, [1.04, .73, .035], [-.025, 0, .411], shell, .07);
    box(tv, [.93, .64, .035], [-.047, .015, .44], bezel, .065);
    const screenGeo = ownGeometry(new THREE.PlaneGeometry(.86, .575, 40, 30));
    const screenPos = screenGeo.attributes.position;
    for (let i = 0; i < screenPos.count; i++) {
      const x = screenPos.getX(i) / .43, y = screenPos.getY(i) / .2875;
      screenPos.setZ(i, .038 * (1 - x * x) * (1 - y * y));
    }
    screenGeo.computeVertexNormals();
    const screenMat = ownMaterial(new THREE.MeshBasicMaterial({ map: target.texture, toneMapped: false, transparent: true, fog: false }));
    grade.apply(screenMat);
    const screen = new THREE.Mesh(screenGeo, screenMat); screen.position.set(-.047, .02, .466); screen.renderOrder = 1; tv.add(screen);
    const glass = ownMaterial(new THREE.MeshPhysicalMaterial({ color: "#aac4bf", transparent: true, opacity: .045, roughness: .18, metalness: .1, clearcoat: 1, depthWrite: false }));
    const glassPane = new THREE.Mesh(screenGeo, glass); glassPane.position.copy(screen.position); glassPane.position.z += .004; glassPane.renderOrder = 2; tv.add(glassPane);
    for (let i = 0; i < 2; i++) {
      const dial = new THREE.Mesh(ownGeometry(new THREE.CylinderGeometry(.027, .027, .024, 24)), metal); dial.rotation.x = Math.PI / 2; dial.position.set(.477, -.15 + i * .13, .454); tv.add(dial);
    }
    const led = new THREE.Mesh(sphere, ownMaterial(new THREE.MeshBasicMaterial({ color: "#ddab68" }))); led.scale.setScalar(.007); led.position.set(.48, -.27, .456); tv.add(led);
    for (let i = 0; i < 14; i++) box(tv, [.055, .007, .004], [.475, .08 + i * .013, .449], bezel, .001);
    box(tv, [.76, .57, .14], [0, -.01, -.43], bezel, .08);
    for (let i = 0; i < 12; i++) box(tv, [.57, .011, .006], [0, -.19 + i * .029, -.505], metal, .002);
    for (const x of [-.45, .45]) for (const y of [-.3, .3]) {
      const screw = new THREE.Mesh(sphere, metal); screw.scale.set(.012, .012, .004); screw.position.set(x, y, -.409); tv.add(screw);
    }
    const cablePath = new THREE.CatmullRomCurve3([new THREE.Vector3(.24, 1.85, -.43), new THREE.Vector3(.35, 1.37, -.6), new THREE.Vector3(.18, .45, -.62), new THREE.Vector3(.6, .035, -.8), new THREE.Vector3(1.1, .027, -.9)]);
    const cable = new THREE.Mesh(ownGeometry(new THREE.TubeGeometry(cablePath, 48, .012, 8, false)), bezel); cable.castShadow = true; person.add(cable);

    const dissolve = createDissolve(own, person, new Set<THREE.Object3D>([screen, glassPane]));
    dissolve.materials.forEach(material => { material.alphaHash = true; });
    scene.add(dissolve.points);
    const cloud = createFeelingCloud(own); scene.add(cloud.points);

    const markers = new THREE.Group(); scene.add(markers);
    const ink = "#4b4335";
    const sentence = createSprite(own, 720, 150, drawText("“I am watching.”", ink), 1.5);
    const picture = new THREE.Mesh(ownGeometry(new RoundedBoxGeometry(.9, .62, .03, 3, .014)), ownMaterial(new THREE.MeshBasicMaterial({ color: "#fdfaf2", transparent: true, opacity: 0, toneMapped: false, fog: false })));
    const pictureFace = new THREE.Mesh(ownGeometry(new THREE.PlaneGeometry(.84, .56)), ownMaterial(new THREE.MeshBasicMaterial({ map: selfTarget.texture, transparent: true, opacity: 0, toneMapped: false, fog: false })));
    pictureFace.position.z = .017; picture.add(pictureFace); picture.renderOrder = 5; pictureFace.renderOrder = 6;
    const tension = createSprite(own, 420, 420, context => {
      const glow = context.createRadialGradient(210, 180, 4, 210, 180, 170);
      glow.addColorStop(0, "#c4532fe0"); glow.addColorStop(.4, "#d27a4f80"); glow.addColorStop(1, "#d27a4f00");
      context.fillStyle = glow; context.fillRect(0, 0, 420, 420);
      context.font = "italic 400 46px 'Playfair Display', Georgia"; context.textAlign = "center"; context.fillStyle = ink; context.fillText("tightness", 210, 396);
    }, .95);
    const place = createSprite(own, 420, 420, context => {
      context.strokeStyle = "#71866c";
      [150, 108, 66].forEach((radius, index) => { context.globalAlpha = .35 + index * .28; context.lineWidth = 3 + index; context.beginPath(); context.arc(210, 180, radius, 0, Math.PI * 2); context.stroke(); });
      context.globalAlpha = 1; context.fillStyle = "#5d7258"; context.beginPath(); context.arc(210, 180, 18, 0, Math.PI * 2); context.fill();
      context.font = "italic 400 46px 'Playfair Display', Georgia"; context.textAlign = "center"; context.fillStyle = ink; context.fillText("from here", 210, 396);
    }, .9);
    const watcherParts = [
      { id: "sentence" as const, object: sentence, home: [-.3, 2.92, .3], opacity: (value: number) => { sentence.material.opacity = value; } },
      { id: "picture" as const, object: picture, home: [1.28, 2.66, .2], opacity: (value: number) => { picture.material.opacity = value; pictureFace.material.opacity = value; } },
      { id: "tension" as const, object: tension, home: [-1.2, 2.2, .3], opacity: (value: number) => { tension.material.opacity = value; } },
      { id: "place" as const, object: place, home: [1.28, 1.6, .2], opacity: (value: number) => { place.material.opacity = value; } },
    ].map(part => { markers.add(part.object); return { ...part, base: part.object.scale.clone(), amount: 0 }; });

    const fieldMotes = new THREE.Group(); scene.add(fieldMotes);
    const moteMaterial = ownMaterial(new THREE.MeshBasicMaterial({ color: "#eee4cc", transparent: true, opacity: .5 }));
    for (let i = 0; i < 20; i++) {
      const mote = new THREE.Mesh(sphere, moteMaterial); mote.scale.setScalar(.009 + i % 3 * .004);
      mote.position.set(Math.sin(i * 3.7) * 3, .7 + (i % 7) * .5, Math.cos(i * 2.7) * 2); fieldMotes.add(mote);
    }
    const backdropStart = new THREE.Color("#bdb5a6"), galleryWhite = new THREE.Color("#f7f6f2"), floorStart = groundMat.color.clone();
    const detailLocations = [new THREE.Vector3(-.05, .8, 1.36), new THREE.Vector3(-.35, 3.1, -3.5), new THREE.Vector3(.55, 1.08, .95)];
    const projected = new THREE.Vector3();
    const spots = detailLocations.map(() => new THREE.Vector2(.5, .5)), light = new THREE.Vector2(.5, .4), pointer = new THREE.Vector2(), raycaster = new THREE.Raycaster();
    let focusMessage = 0, focusWindow = 0, focusCup = 0;
    let width = 1, height = 1;
    let mood = 0, pulseLevel = 0, returnToRoom = 0, beside = 0, approach = 0, opened = 0, whiteness = 0, fill = 0, cloudOut = 0, cloudAlpha = 0, selfView = 0, presence = 1, homecoming = 0, lit = 0, thoughtAlpha = 0, gazeX = 0, gazeY = 0;
    let replied = false, frames = 0;
    const feelingColor = new THREE.Color(), headCenter = new THREE.Vector3(0, 2.13, .2), partHome = new THREE.Vector3();
    const resize = () => {
      width = container.clientWidth; height = container.clientHeight;
      renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
      cloud.uniforms.uHeight.value = dissolve.uniforms.uHeight.value = renderer.domElement.height;
    };
    const observer = new ResizeObserver(resize); observer.observe(container); resize();
    let frame = 0, elapsed = 0, previous = performance.now(), rendered = false, shown = 0, turnX = 0, viewAngle = 0;
    let inView = true;
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }); visibility.observe(container);
    const look = new THREE.Vector3();
    const contextLost = (event: Event) => { event.preventDefault(); callbacks.current.onError(); };
    renderer.domElement.addEventListener("webglcontextlost", contextLost);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - previous) / 1000, .5); previous = now;
      if (!inView || document.hidden || renderer.getContext().isContextLost()) return;
      const moving = !motionPaused.current && !reduced.current;
      if (moving) elapsed += dt;
      const follow = (current: number, goal: number, speed: number) => reduced.current ? goal : THREE.MathUtils.damp(current, goal, speed, dt);
      const cameraProgress = cameraProgressAt(progress.current);
      shown = reduced.current ? cameraProgress : THREE.MathUtils.damp(shown, cameraProgress, 3.6, dt);
      const passage = phaseAt(progress.current), local = localProgress(progress.current), live = state.current;
      const late = passage === "observer" || passage === "inquiry" || passage === "unframe" || passage === "rest";
      let reveal = smooth(.16, .37, shown);
      let turn = smooth(.39, .56, shown);
      if (reduced.current) { reveal = shown < .16 ? 0 : 1; turn = passage === "orbit" ? .5 : 0; }
      const allowOrbit = smooth(.38, .405, shown) * (1 - smooth(.55, .6, shown));
      returnToRoom = follow(returnToRoom, passage === "attention" ? smooth(.56, .61, shown) : 0, late ? 2.6 : 9);
      beside = follow(beside, passage === "observer" || passage === "inquiry" ? 1 : passage === "unframe" ? 1 - smooth(.25, .6, local) : 0, 2.8);
      const chapterIndex = chapterAt(progress.current), mobile = width / height < .85;
      const gazing = now - gaze.current.movedAt < 3500;
      gazeX = follow(gazeX, gaze.current.x, 4); gazeY = follow(gazeY, gaze.current.y, 4);
      const messageLight = passage === "attention" ? Math.exp(-((Math.hypot((light.x - spots[0].x) * 1.5, light.y - spots[0].y) / .1) ** 2)) : 0;
      approach = follow(approach, passage === "rest" ? 1 : passage === "unframe" && !reduced.current ? smooth(.4, .86, local) : 0, 5);
      opened = follow(opened, passage === "rest" ? 1 : passage === "unframe" ? smooth(0, .6, local) : 0, 5);
      homecoming = follow(homecoming, passage === "rest" ? 1 : 0, 1.6);
      whiteness = follow(whiteness, passage === "observer" ? .45 : passage === "inquiry" ? .7 : late ? 1 : 0, 2.2);
      fieldMotes.visible = late && approach < .95;
      moteMaterial.opacity = .5 * (1 - approach);
      const storyTold = passage === "story" ? smooth(.1, .72, local) : 0;
      const moodGoal = {
        inside: smooth(.5, 1, local) * .2, story: .2 + storyTold * .8,
        sensation: 1, pullback: .9, orbit: .8, attention: .3 + messageLight * .5,
        observer: .4, inquiry: .25, unframe: .2 * (1 - local), rest: 0,
      }[passage];
      mood = follow(mood, moodGoal, 2.4);
      pulseLevel = follow(pulseLevel, passage === "sensation" ? 1 : passage === "pullback" ? .45 : 0, 2);
      const beat = elapsed * 1.15 % 1;
      grade.uniforms.uPulse.value = moving ? pulseLevel * (Math.exp(-(((beat - .12) / .07) ** 2)) + .6 * Math.exp(-(((beat - .36) / .09) ** 2))) : pulseLevel * .35;
      grade.uniforms.uTime.value = elapsed;
      grade.uniforms.uMood.value = mood;
      grade.uniforms.uGlow.value = homecoming;
      grade.uniforms.uFeather.value = approach > .97 ? 0 : opened * .2;

      const noticed = feelingNoticedAt(progress.current);
      const tone = feelingLooks[live.feeling];
      fill = follow(fill, passage === "observer" && !noticed ? 1 : 0, 2.4);
      cloudOut = follow(cloudOut, noticed ? 1 : 0, reduced.current ? 1 : 1.7);
      cloudAlpha = follow(cloudAlpha, passage === "observer" ? 1 : 0, 2.6);
      feelingColor.set(tone.color);
      cloud.uniforms.uColor.value.lerp(feelingColor, reduced.current ? 1 : 1 - Math.exp(-3 * dt));
      grade.uniforms.uFeeling.value.copy(cloud.uniforms.uColor.value);
      cloud.uniforms.uJitter.value = follow(cloud.uniforms.uJitter.value, tone.jitter, 3);
      cloud.uniforms.uRise.value = tone.rise;
      cloud.uniforms.uTime.value = elapsed;
      if (moving) cloud.uniforms.uPhase.value += dt * tone.speed;
      cloud.uniforms.uHome.value.set(mobile ? -.62 : -1.2, mobile ? 3.05 : 2.1, mobile ? .4 : .7);
      cloud.uniforms.uOut.value = cloudOut;
      cloud.uniforms.uAlpha.value = cloudAlpha;
      cloud.points.visible = cloudAlpha > .01;
      grade.uniforms.uFill.value = fill;

      selfView = follow(selfView, passage === "inquiry" ? 1 : 0, 2.2);
      grade.uniforms.uSelf.value = selfView;
      const found = watcherPartsAt(progress.current);
      presence = follow(presence, (1 - found * .13) * (1 - smooth(.08, .72, opened)), 4);
      dissolve.materials.forEach(material => { material.opacity = presence; material.visible = presence > .01; });
      contactMaterial.opacity = presence; key.shadow.intensity = presence; glass.opacity = .045 * presence;
      dissolve.uniforms.uTime.value = elapsed;
      dissolve.uniforms.uOpen.value = opened;
      dissolve.uniforms.uAlpha.value = Math.min(1, (1 - presence) * 1.8) * (1 - smooth(.35, .95, approach));
      dissolve.points.visible = dissolve.uniforms.uAlpha.value > .01;

      const replies = live.taken === "message";
      if (replies !== replied) { replied = replies; drawPhone(replied); phoneTexture.needsUpdate = true; }
      passingThoughts.forEach((sprite, index) => {
        const cycle = moving ? (elapsed * .045 + index / 3) % 1 : .3 + index * .2;
        const reach = mobile ? .32 : 1;
        sprite.position.y = [3.55, 2.85, 4.2][index] - (mobile ? .55 : 0);
        sprite.position.x = -.7 + (-3.1 + cycle * 6.2) * reach * (index % 2 ? -1 : 1);
        sprite.scale.set(3.1 * (mobile ? .62 : 1), 3.1 * 160 / 1024 * (mobile ? .62 : 1), 1);
        sprite.material.opacity = homecoming * Math.sin(cycle * Math.PI);
      });
      const taken = passage === "rest" ? live.taken : null;
      const lightTarget = passage === "attention" && !gazing ? lightTargetAt(progress.current) : -1;
      focusMessage = follow(focusMessage, taken === "message" || passage === "story" || passage === "sensation" || passage === "pullback" || (passage === "inside" && local > .45) ? 1 : 0, 1.8);
      focusWindow = follow(focusWindow, taken === "window" || lightTarget === 1 ? 1 : 0, 2.3);
      focusCup = follow(focusCup, taken === "cup" || lightTarget === 2 ? 1 : 0, 2.3);
      turnX = follow(turnX, gaze.current.turn, 3.7);
      const targetAngle = -1.05 * Math.sin(turn * Math.PI) + turnX * 1.5 * allowOrbit + beside * .2;
      viewAngle = reduced.current ? targetAngle : THREE.MathUtils.damp(viewAngle, targetAngle, 6, dt);
      const angle = viewAngle;
      const halfFov = Math.tan(THREE.MathUtils.degToRad(19));
      const nearDistance = .49 + Math.min(.575 / (2 * halfFov), .86 / (2 * halfFov * camera.aspect)) * .88;
      const distanceReveal = reveal * (1 - returnToRoom) * (1 - approach);
      const radius = THREE.MathUtils.lerp(nearDistance, (mobile ? 9.4 : 7.4) + beside * (mobile ? 2.4 : .7), distanceReveal);
      const aimY = THREE.MathUtils.lerp(2.15, (mobile ? .9 : .88) + beside * .1, distanceReveal * (1 - smooth(0, .4, approach)));
      camera.position.set(Math.sin(angle) * radius - .047 * (1 - distanceReveal), THREE.MathUtils.lerp(2.15, 2.6, distanceReveal) - gazeY * .45 * allowOrbit, Math.cos(angle) * radius);
      look.set(-.047 * (1 - distanceReveal), aimY, 0); camera.lookAt(look);
      camera.setViewOffset(width, height, 0, height * .07 * distanceReveal, width, height);
      const gallery = whiteness;
      watcherParts.forEach((part, index) => {
        const wanted = index < found;
        part.amount = follow(part.amount, wanted ? 1 : 0, 2.6);
        const compact = mobile ? .74 : 1, latest = index === found - 1 && passage === "inquiry" ? 1.18 : 1;
        partHome.set(part.home[0] * compact, mobile ? 2.13 + (part.home[1] - 2.13) * .95 : part.home[1], part.home[2]);
        partHome.y += Math.sin(elapsed * .6 + index * 1.7) * .035;
        const spread = 1 + opened * .7;
        partHome.x *= spread; partHome.y = 2.13 + (partHome.y - 2.13) * spread;
        part.object.position.lerpVectors(headCenter, partHome, part.amount);
        part.object.scale.copy(part.base).multiplyScalar((.3 + part.amount * .7) * (mobile ? .8 : 1) * latest);
        part.object.visible = part.amount > .01;
        part.opacity(part.amount * (latest > 1 ? 1 : .62) * (1 - smooth(.35, .9, opened)));
      });
      picture.quaternion.copy(camera.quaternion);
      (scene.background as THREE.Color).copy(backdropStart).lerp(galleryWhite, gallery);
      (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
      groundMat.color.copy(floorStart).lerp(galleryWhite, gallery);
      realityCamera.fov = 52 - focusMessage * 6 - focusCup * 3 - grade.uniforms.uPulse.value * 1.6;
      const inRoom = reduced.current ? 0 : 1 - distanceReveal;
      realityCamera.position.set((moving ? Math.sin(elapsed * .12) * .025 : 0) + gazeX * .16 * inRoom, 1.6 + gazeY * .07 * inRoom, 5.8);
      realityCamera.lookAt(.2 - focusWindow * .5, 1.6 - focusMessage * .23 - focusCup * .12 + focusWindow * .13, -1.5 + focusMessage * .9);
      realityCamera.updateProjectionMatrix();
      phoneGlow.intensity = .08 + focusMessage * .65;
      sun.intensity = 4.3 - focusMessage * .65 + focusWindow * .35 + homecoming * 1.2;
      lampLight.intensity = (8 + focusCup * 4) * (1 - mood * .55);
      realityCamera.updateMatrixWorld(); scene.updateMatrixWorld(); camera.updateMatrixWorld();
      const seenHeight = .88 * Math.min(1, .86 / camera.aspect / .575), seenWidth = seenHeight * .575 * camera.aspect / .86;
      const depth = 2.4, halfHeight = depth * Math.tan(THREE.MathUtils.degToRad(realityCamera.fov / 2));
      const storyGoal = chapterIndex < 1 ? 0 : chapterIndex === 1 ? local : 1;
      thoughtAlpha = follow(thoughtAlpha, chapterIndex < 5 ? 1 : passage === "attention" ? messageLight : 0, 3);
      const throb = 1 + grade.uniforms.uPulse.value * .05;
      thoughts.forEach((thought, index) => {
        thought.arrived = follow(thought.arrived, smooth(index * .115, index * .115 + .27, storyGoal), 5);
        const x = thought.x * (mobile ? .1 : 1), y = mobile ? .78 - index * .2 : thought.y;
        const offsetX = x - gazeX, offsetY = y - gazeY, distance = Math.hypot(offsetX, offsetY) + .001;
        const push = gazing && !reduced.current && (passage === "story" || passage === "sensation") ? Math.exp(-((distance / .34) ** 2)) * .22 : 0;
        thought.pushX = follow(thought.pushX, offsetX / distance * push, 2.4);
        thought.pushY = follow(thought.pushY, offsetY / distance * push, 2.4);
        const size = (mobile ? Math.min(1.08, .56 + thought.width * .68) : thought.width) * (.5 + thought.arrived * .5) * throb * halfHeight * 3 * seenWidth;
        thought.sprite.position.set(
          (x + thought.pushX + Math.sin(elapsed * .4 + index * 2) * .012) * halfHeight * 1.5 * seenWidth,
          (y + thought.pushY + Math.cos(elapsed * .33 + index) * .014) * halfHeight * seenHeight, -depth,
        );
        realityCamera.localToWorld(thought.sprite.position);
        thought.sprite.scale.set(size, size * 160 / 1024, 1);
        thought.sprite.material.opacity = thought.arrived * thoughtAlpha;
        thought.sprite.visible = thought.sprite.material.opacity > .01;
      });
      detailLocations.forEach((location, index) => {
        projected.copy(location).project(realityCamera); spots[index].set(projected.x * .5 + .5, projected.y * .5 + .5);
      });
      lit = follow(lit, passage === "attention" ? smooth(.04, .2, local) : 0, 3.2);
      if (passage === "attention") {
        const goal = spots[lightTargetAt(progress.current)];
        let goalX = goal.x, goalY = goal.y;
        if (gazing) {
          raycaster.setFromCamera(pointer.set(gaze.current.x, gaze.current.y), camera);
          const uv = raycaster.intersectObject(screen)[0]?.uv;
          if (uv) { goalX = uv.x; goalY = uv.y; }
        }
        light.set(follow(light.x, goalX, gazing ? 7 : 2.4), follow(light.y, goalY, gazing ? 7 : 2.4));
      }
      grade.uniforms.uReach.value = follow(grade.uniforms.uReach.value, gazing ? .26 : lightTarget === 1 ? .4 : .2, 2.4);
      grade.uniforms.uFocus.value = lit;
      grade.uniforms.uSpot.value.copy(light);
      renderer.domElement.dataset.cameraAngle = angle.toFixed(3);
      renderer.domElement.dataset.cameraRadius = radius.toFixed(3);
      renderer.domElement.dataset.progress = shown.toFixed(3);
      renderer.domElement.dataset.orbit = allowOrbit > .9 ? "enabled" : "disabled";
      renderer.domElement.dataset.phase = passage;
      renderer.domElement.dataset.attention = live.taken ?? "whole";
      renderer.domElement.dataset.attentionWeight = focusMessage.toFixed(3);
      renderer.domElement.dataset.gallery = gallery.toFixed(3);
      renderer.domElement.dataset.motionTime = elapsed.toFixed(2);
      if (moving) {
        curtains.forEach((curtain, i) => { curtain.rotation.y = Math.sin(elapsed * .45 + i) * .018; });
        steam.children.forEach((wisp, i) => { wisp.position.y = 1.03 + ((elapsed * .09 + i * .07) % .4); wisp.position.x = .55 + Math.sin(elapsed * 1.2 + i) * .012; });
        fieldMotes.rotation.y = elapsed * .017;
        fieldMotes.position.y = Math.sin(elapsed * .2) * .06;
      }
      frames++;
      if (selfView < .99) {
        if (moving && frames % 8 === 0) sun.shadow.needsUpdate = true;
        renderer.setRenderTarget(target); renderer.render(reality, realityCamera);
      }
      if ((selfView > .01 || picture.visible) && frames % 4 === 0) {
        screen.visible = glassPane.visible = markers.visible = false;
        renderer.setRenderTarget(selfTarget); renderer.render(scene, selfCamera);
        screen.visible = glassPane.visible = markers.visible = true;
      }
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      if (!rendered) { rendered = true; callbacks.current.onReady(); }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()); target.dispose(); selfTarget.dispose();
      sun.shadow.dispose(); key.shadow.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [progress, gaze, reduced, motionPaused, state]);

  return <div ref={host} style={{ width: "100%", height: "100%" }} />;
}
