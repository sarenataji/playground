import * as T from "three";
import { stillFor } from "../still";
import { seeded } from "../paper";

const ease = T.MathUtils.smoothstep;
const { sin, cos } = Math;

export function riverLife(scene: T.Scene, leaf: T.Group) {
  const textures: T.CanvasTexture[] = [];
  function paint(draw: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.translate(128, 128);
    draw(ctx);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    textures.push(texture);
    return texture;
  }
  function sheet(map: T.CanvasTexture, size: number) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({
        map,
        opacity: 0,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    return mesh;
  }
  const carp = paint((c) => {
    c.filter = "blur(5px)";
    c.fillStyle = "#082e2d";
    c.fill(
      new Path2D(
        "M0 -106C-38 -97 -31 -24 -10 25Q7 60 0 72Q-23 79 -29 112Q-3 104 4 88Q12 105 35 109Q29 79 12 71C31 18 43 -100 0 -106M-17 -62Q-60 -41 -48 -10L-17 -27M19 -59Q57 -48 53 -12L18 -27",
      ),
    );
  });
  const koi = [sheet(carp, 1.55), sheet(carp, 1.14)];
  const wings = sheet(
    paint((c) => {
      for (let i = 0; i < 2; i++) {
        c.scale(-1, 1);
        c.lineWidth = 2;
        for (const d of ["M0 -23C132 -92 159 -28 67 -22Z", "M0 -19C98 -23 143 34 81 21Q31 9 0 -19"]) {
          const wing = new Path2D(d);
          c.fillStyle = "#f7f5caac";
          c.strokeStyle = "#384d47";
          c.fill(wing);
          c.stroke(wing);
        }
        c.strokeStyle = "#faf0c9";
        c.stroke(new Path2D("M5 -22L99 -42M4 -19L96 11"));
      }
    }),
    1.14,
  );
  const insect = sheet(
    paint((c) => {
      c.fillStyle = "#392f28";
      c.fill(new Path2D("M0 -49Q19 -37 7 -5L4 87L-4 85L-7 -4Q-20 -42 0 -49"));
      c.fillStyle = "#df5426";
      c.fillRect(-7, -39, 14, 32);
      for (let i = 0; i < 9; i++) c.fillRect(-4, -5 + i * 10, 8, 8);
      for (const x of [-7, 7]) {
        c.beginPath();
        c.arc(x, -48, 8, 0, Math.PI * 2);
        c.fillStyle = "#4f2722";
        c.fill();
        c.fillStyle = "#ffc36b";
        c.fillRect(x - 3, -53, 5, 4);
      }
    }),
    1.14,
  );
  insect.renderOrder = 1;
  const swift = paint((c) => {
    c.fillStyle = "#182629";
    c.fill(
      new Path2D(
        "M-53 0Q-34 -12 -17 -10Q-1 -86 73 -118Q12 -57 12 -7L54 -16L27 0L54 18L10 8Q11 61 76 117Q-6 80 -17 10Q-36 11 -53 0",
      ),
    );
    c.fillStyle = "#e0cba0";
    c.fill(new Path2D("M-41 0L-28 -4L-31 5Z"));
  });
  const birds = [sheet(swift, 0.94), sheet(swift, 0.71)];
  const glow = paint((c) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 125);
    g.addColorStop(0, "#ffffdb");
    g.addColorStop(0.09, "#fff993");
    g.addColorStop(0.16, "#ffdd55aa");
    g.addColorStop(0.48, "#ffc6493b");
    g.addColorStop(1, "#ffbf3400");
    c.fillStyle = g;
    c.fillRect(-128, -128, 256, 256);
  });
  const random = seeded(927);
  const flies = Array.from({ length: 16 }, (_, i) => ({
    spark: sheet(glow, 0.56),
    reflection: sheet(glow, 0.35),
    x: (i % 2 ? -1 : 1) * (2.46 + random() * 0.72),
    z: (random() - 0.5) * 6.9,
    phase: random() * 7,
  }));
  let perch = 0,
    flight = 0;
  return {
    update(p: number, t: number, dt: number, pushing: boolean) {
      const still = pushing ? 0 : stillFor();
      const day = 1 - ease(p, 0.51, 0.56);
      const canyon = ease(p, 0.55, 0.59) * (1 - ease(p, 0.695, 0.72));
      const night = ease(p, 0.908, 0.92);
      const fade = (mesh: typeof insect, delay: number, beat: number, strength = 1) => {
        const arrive = still > delay && beat > 0;
        const amount = T.MathUtils.damp(mesh.material.opacity, arrive ? strength : 0, arrive ? 1.9 : 4, dt);
        mesh.material.opacity = Math.min(beat, amount);
        mesh.visible = mesh.material.opacity > 0.001;
      };
      koi.forEach((fish, i) => {
        fade(fish, 2.5 + i * 1.6, day, 0.48);
        if (!fish.visible) return;
        const z = 5 - ((t * 0.72 + i * 4.6 + 1.2) % 10);
        const x = i ? -1.61 + 0.87 * sin(z * 1.11) : 1.68 + 0.66 * sin(z * 1.23);
        fish.position.set(x, 0.016, z);
        fish.rotation.z = (i ? -0.87 * cos(z * 1.11) : -0.72 * cos(z * 1.23)) + 0.1 * sin(t * 4 + i);
        fish.scale.setScalar(
          (1 - ease(Math.abs(z), 3.7, 5)) *
            ease(Math.hypot(x - leaf.position.x, z - leaf.position.z), 0.75, 1.45),
        );
      });
      fade(insect, 5, day);
      if (insect.visible) {
        perch = T.MathUtils.damp(perch, still > 8.6 ? 1 : 0, 2.3, dt);
        const hover = 1 - perch;
        insect.position.set(
          0.82 + hover * (0.72 + 0.28 * sin(3 * t)),
          0.83 + hover * (0.58 + 0.12 * sin(t * 4)),
          1.56 + hover * (0.31 * cos(t * 2) + 1.3 * (1 - insect.material.opacity)),
        );
        insect.rotation.z = 0.57 + hover * 0.35 * sin(t * 2);
        wings.position.copy(insect.position);
        wings.rotation.copy(insect.rotation);
        wings.scale.x = 0.96 + hover * 0.26 * cos(t * 51);
      } else perch = 0;
      wings.visible = insect.visible;
      wings.material.opacity = insect.material.opacity;
      if ((still > 2.5 && canyon) || birds.some((b) => b.visible)) flight += dt;
      else flight = 0;
      birds.forEach((bird, i) => {
        fade(bird, 2.5 + i * 0.7, canyon);
        if (!bird.visible) return;
        const u = ((flight + 11 - i * 0.7) % 11) / 5.7;
        bird.position.set(3.45 - 6.9 * u, 1.04 + 0.26 * sin(u * 5 + i), -3.6 + u * 2.5 - i);
        bird.rotation.x = -0.93 + 0.23 * sin(u * 5 + i);
        bird.rotation.z = 0.34 + 0.21 * sin(u * 6);
        bird.scale.y = 0.85 + 0.15 * sin(t * 13 + i);
        bird.visible = u <= 1;
      });
      flies.forEach(({ spark, reflection, x, z, phase }, i) => {
        fade(spark, 2.5 + i * 0.52, night);
        reflection.visible = spark.visible;
        if (!spark.visible) return;
        const pulse = 0.65 + 0.32 * sin(t * 2.4 + phase * 3);
        spark.position.set(
          x + 0.19 * sin(t * 0.87 + phase),
          0.82 + 0.23 * sin(t * 1.31 + phase),
          z + 0.27 * cos(t * 0.74 + phase),
        );
        spark.scale.setScalar(pulse);
        reflection.position.set(spark.position.x * 0.91, 0.018, spark.position.z + 0.18);
        reflection.scale.set(0.43, 1 + 0.24 * sin(t * 4 + phase), 1);
        reflection.material.opacity = spark.material.opacity * pulse * 0.68;
      });
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
    },
  };
}
