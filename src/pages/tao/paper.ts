import * as THREE from "three";

export const pigment = {
  ink: "#17211f",
  azurite: "#1f5688",
  azuriteDeep: "#12324f",
  azuritePale: "#8fb4cc",
  malachite: "#2f7f69",
  malachiteDeep: "#174f49",
  malachitePale: "#a8cdb8",
  ochre: "#dda866",
  clay: "#a9583a",
  cinnabar: "#c23b22",
  silk: "#e4ddc4",
  xuan: "#f0f1ea",
};

export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paperCanvas(size = 512, seed = 7, strength = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d")!;
  const random = seeded(seed);
  const image = context.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 236 + (random() - 0.5) * 22 * strength;
    image.data.set([value, value, value, 255], i);
  }
  context.putImageData(image, 0, 0);
  for (let i = 0; i < size * 0.9; i++) {
    const x = random() * size;
    const y = random() * size;
    const angle = random() * Math.PI * 2;
    const length = 6 + random() * 26;
    context.strokeStyle = random() > 0.5 ? `rgba(255,255,255,${0.35 * strength})` : `rgba(150,145,130,${0.22 * strength})`;
    context.lineWidth = 0.4 + random() * 0.9;
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(
      x + Math.cos(angle + 0.6) * length * 0.5, y + Math.sin(angle + 0.6) * length * 0.5,
      x + Math.cos(angle) * length, y + Math.sin(angle) * length,
    );
    context.stroke();
  }
  return canvas;
}

export function paperTexture(repeat = 1, seed = 7, strength = 1) {
  const texture = new THREE.CanvasTexture(paperCanvas(512, seed, strength));
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
