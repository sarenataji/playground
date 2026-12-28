import { pigment } from "../paper";
import { stillFor } from "../still";
import { strokes, brush } from "./nameInk";

export function nameLife(ctx: CanvasRenderingContext2D) {
  const paths = strokes.map(([d]) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    return path;
  });
  const fish = [pigment.cinnabar, pigment.ink, pigment.clay].map((color) => {
    const sheet = document.createElement("canvas");
    sheet.width = 192;
    sheet.height = 144;
    const c = sheet.getContext("2d")!;
    c.scale(3, 3);
    c.translate(32, 24);
    c.shadowColor = "#f9edce";
    c.shadowBlur = 5;
    brush(c, "M7 3 Q1 11 -7 13 M7 -3 Q1 -11 -7 -13", 6, color);
    brush(c, "M16 0 Q3 -4 -21 0", 17, "#fff4d4");
    brush(c, "M15 0 Q10 -3 4 -2", 10, color);
    brush(c, "M1 -4 Q-6 1 -14 0", 7, color);
    c.fillStyle = pigment.ink;
    for (const y of [-4, 4]) {
      c.beginPath();
      c.arc(12, y, 1.15, 0, 7);
      c.fill();
    }
    return sheet;
  });
  const tail = new Path2D("M2 0 Q-5 -9 -20 -10 Q-17 -4 -10 0 Q-17 3 -21 9 Q-6 9 2 0");
  const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  wash.addColorStop(0, "#142521ce");
  wash.addColorStop(0.56, "#30514855");
  wash.addColorStop(1, "#274c4100");
  let bloom = 0, swim = 0, age = 0, ring = 0, rx = 0, ry = 0;
  return {
    update(dt: number) {
      const idle = stillFor();
      const visible = bloom > 0;
      bloom = Math.max(0, Math.min(1, bloom + dt * (idle > 2.5 ? 0.75 : -1.1)));
      swim = Math.max(0, Math.min(1, swim + dt * (idle > 5 ? 0.65 : -0.95)));
      if (swim) age += dt;
      else age = ring = 0;
      if (idle > 10 && !ring) ring = 0.001;
      if (ring) ring += dt;
      return visible || bloom > 0;
    },
    bleed(write: number, lift: number, time: number) {
      if (!bloom) return;
      const stroke = write * paths.length;
      const index = Math.ceil(stroke) - 1;
      const path = paths[index];
      const point = path.getPointAtLength(path.getTotalLength() * (stroke - index));
      const size = strokes[index][1] * (0.96 + 0.19 * Math.sin(time * 1.7));
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.scale(size, size * 0.88);
      ctx.globalAlpha = bloom * (1 - lift) * 0.67;
      ctx.fillStyle = wash;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    },
    river(bend: (y: number) => number, lift: number, open: number) {
      if (!swim) return;
      const opacity = swim * Math.max(0, 2 * lift - 1);
      fish.forEach((body, i) => {
        const y = (64 + i * 139 + age * (32 + i * 2)) % 456;
        const x = bend(y) + (i - 1) * 19 * (1 - open);
        const beat = Math.sin(age * 4 + i * 2);
        if (!i && !ring) {
          rx = x;
          ry = y;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(16, bend(y + 8) - bend(y - 8)) + beat * 0.09);
        const size = (1.21 - i * 0.18) * (1 - open * 0.33);
        ctx.scale(size, size);
        ctx.globalAlpha = opacity * Math.min(1, y / 48, (456 - y) / 48);
        ctx.drawImage(body, -32, -24, 64, 48);
        ctx.translate(-18, 0);
        ctx.rotate(beat * 0.55);
        ctx.fillStyle = i === 1 ? "#14211fbd" : "#ac3926ba";
        ctx.fill(tail);
        ctx.restore();
      });
      if (ring && ring < 4) {
        ctx.globalAlpha = opacity * Math.sin(Math.PI * ring / 4) * 0.75;
        ctx.strokeStyle = open > 0.5 ? pigment.malachiteDeep : pigment.xuan;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 6 + ring * 14, 4 + ring * 9, -0.2, 0, 7);
        ctx.stroke();
      }
    },
  };
}
