import { pigment, seeded } from "../paper";

type Pen = CanvasRenderingContext2D;

export function brush(c: Pen, path: string, width: number, color = pigment.ink, amount = 1, dry = false) {
  if (amount <= 0) return;
  const parts = path.split(/(?=M)/);
  if (parts.length > 1) {
    parts.forEach((part) => brush(c, part, width, color, amount, dry));
    return;
  }
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", path);
  const length = line.getTotalLength();
  const count = Math.ceil(length / (dry ? 2 : 3));
  const random = seeded(Math.round(length * 31));
  const points = Array.from({ length: Math.ceil(count * Math.min(1, amount)) + 1 }, (_, i) => {
    const t = i / count;
    const p = line.getPointAtLength(t * length);
    const q = line.getPointAtLength(t * length + (i === count ? -1 : 1));
    const angle = Math.atan2(q.y - p.y, q.x - p.x) + (i === count ? Math.PI : 0);
    const r =
      width *
      (dry ? Math.min(1, 0.15 + 12 * t, 0.1 + 10 * (1 - t)) : 1) *
      (0.16 + 0.34 * Math.sin(Math.PI * t) ** 0.6 + 0.11 * Math.sin(9 * t) + random() * 0.07);
    return { x: p.x, y: p.y, dx: -Math.sin(angle) * r, dy: Math.cos(angle) * r };
  });
  c.save();
  c.strokeStyle = color;
  c.lineCap = "round";
  const strands = dry ? 84 : 10;
  for (let j = 0; j < strands; j++) {
    const offset = j % 2 ? random() * 2 - 1 : (j / strands) * 2 - 1;
    c.globalAlpha = dry ? 0.18 + random() * 0.6 : 0.62;
    c.lineWidth = dry ? 0.65 + random() * (Math.abs(offset) > 0.8 ? 1 : 2.35) : width * 0.36;
    c.beginPath();
    for (const p of points) {
      const f = offset + (random() - 0.5) * 0.06;
      c.lineTo(p.x + p.dx * f, p.y + p.dy * f);
    }
    c.stroke();
  }
  c.restore();
}

export const strokes = [
  ["M224 53 Q249 59 259 92", 33],
  ["M375 34 Q364 71 323 105", 35],
  ["M139 131 Q275 112 441 105", 25],
  ["M298 122 Q291 152 263 184", 27],
  ["M204 171 Q216 228 210 373", 27],
  ["M211 189 L375 169 Q401 166 395 186 L385 359", 30],
  ["M213 246 Q270 231 358 230", 17],
  ["M211 298 Q285 284 351 283", 17],
  ["M214 349 Q314 338 382 340", 24],
  ["M52 118 Q98 133 112 168", 38],
  ["M30 242 L111 222 Q127 221 114 240 L84 281 Q152 299 91 389", 34],
  ["M21 420 C131 312 248 481 485 424", 39],
] as const;

export function calligraphy(c: Pen) {
  const base = document.createElement("canvas");
  base.width = base.height = 1000;
  const complete = base.getContext("2d")!;
  complete.scale(2, 2);
  let count = 0;
  return (progress: number) => {
    const stroke = progress * strokes.length;
    if (stroke < count) {
      complete.clearRect(0, 0, 500, 500);
      count = 0;
    }
    while (count < Math.floor(stroke)) {
      const [path, width] = strokes[count++];
      brush(complete, path, width, pigment.ink, 1, true);
    }
    c.clearRect(0, 0, 500, 500);
    c.drawImage(base, 0, 0, 500, 500);
    if (count < strokes.length) {
      const [path, width] = strokes[count];
      brush(c, path, width, pigment.ink, stroke - count, true);
    }
  };
}

export function illustration(index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 460;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  const draw = (path: string, width = 3, color = pigment.ink) => brush(c, path, width, color);
  const wash = (path: string, color: string) => {
    c.fillStyle = color;
    c.fill(new Path2D(path));
  };
  const green = pigment.malachiteDeep;
  const grey = "#35433e35";
  const clay = "#b2462aab";
  if (index === 0) {
    wash("M14 162L196 121 286 166 86 213Z", "#bd894b44");
    draw("M10 162 L81 211 L281 169 M88 208 L84 216 L273 176", 3);
    wash("M20 33Q48 67 77 79L55 126Q29 106 0 95Z", "#327c6c88");
    draw("M13 31Q43 66 79 77Q78 103 54 129L10 106", 5);
    draw("M73 82 Q100 83 116 93 L138 114 Q136 124 119 115 L110 108 M63 113 Q81 138 102 127");
    draw("M74 105 L124 126", 10);
    draw("M92 109 Q96 128 104 130 Q112 130 105 116 M108 117Q114 135 119 128", 2);
    wash("M119 107 L201 121 195 166 Q146 162 105 143Z", "#293334ba");
    draw("M106 143L119 106 L203 120 196 165 Q154 164 106 143", 3);
    draw("M120 143L191 158", 2, pigment.xuan);
    wash("M294 40 L213 82 238 121 300 99Z", "#9c453599");
    draw("M294 43L211 81Q215 103 239 124L292 99", 6);
    draw(
      "M216 91 Q202 90 183 105 L176 115 M207 103 Q190 110 203 127 L210 137Q217 138 214 124 M216 110 Q219 128 226 128 L235 119",
    );
    for (let i = 0; i < 8; i++)
      draw(
        `M208 143 Q${232 + i * 4} ${151 - i * 4} ${255 + i * 4} ${113 + i * 6}`,
        5 + (i % 4),
        i % 2 ? green : "#6c944b",
      );
    for (let i = 0; i < 14; i++)
      draw(`M${85 + i * 7} ${169 + 10 * Math.sin(i * 4)} q-8 -7 4 -10 q10 4 -3 11`, 2.5, green);
  } else if (index === 1) {
    draw("M9 206 Q48 165 132 132 T257 45 M176 210 Q201 170 288 133", 4, "#97744399");
    wash("M66 14L123 7 156 89 100 113Z", "#38544ed9");
    draw("M69 13 Q75 47 98 113 Q126 112 159 88 L131 19", 5);
    draw("M111 113L115 134 Q91 161 118 174 Q142 188 180 167 Q185 152 138 140 L133 109", 3);
    wash("M114 136 Q125 151 140 141 Q180 147 181 166 Q126 190 105 163Z", pigment.ink);
    draw("M109 166Q135 183 178 164", 2, pigment.xuan);
    wash("M153 9L220 9 Q204 47 196 62 L237 101 197 135 147 84Z", "#254c49aa");
    draw("M150 12 L145 82 Q151 94 198 138 L236 101 Q214 68 196 62 L222 12", 6);
    draw("M206 132L221 152Q224 170 249 158L267 124 Q272 109 251 112 L236 124 225 113");
    wash("M222 148Q243 145 247 115 Q275 102 266 131 Q244 187 222 148", pigment.ink);
    draw("M238 157Q251 151 264 121", 2, pigment.xuan);
    draw("M166 28 L175 72 210 109 M91 34L116 91", 2, "#f5e9c777");
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 4; i++)
        draw(`M${20 + j * 10} ${161 - j * 6} q${i * 9 - 14} -28 ${i * 12 - 24} ${-25 - i * 6}`, 2.6, green);
  } else {
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(302, -12);
        c.scale(-1, 1);
      }
      wash("M17 185 Q7 104 65 91 L94 109 118 153 92 193Z", side ? clay : "#31695ccc");
      draw("M17 186 Q5 110 62 91 L95 108 115 148 M33 182 L48 140", 5);
      draw("M62 92L68 76 Q52 48 79 40 Q97 29 106 52 L117 58 112 65 Q123 90 94 88 L90 105", 3);
      wash("M65 86 Q27 44 63 28 Q90 13 106 42 Q87 33 83 60 Q68 51 75 73Z", pigment.ink);
      if (side) wash("M58 48 C19 42 39 7 60 19 Q73 27 58 48", pigment.ink);
      draw("M88 55 Q94 48 101 53", 2);
      wash("M91 67 Q101 71 110 66 Q100 89 91 67", pigment.ink);
      draw("M54 125 Q76 138 94 149 L119 131 Q137 140 132 149 L95 170 49 156", 4);
      draw("M121 130 Q109 91 125 106 L128 116 Q137 84 141 98 L132 141", 2);
      draw("M62 98L85 126 92 110", 3, pigment.xuan);
      c.restore();
    }
    draw("M36 185 Q136 172 265 182 L249 192 46 196 M68 196L66 225 M229 194L232 224", 6);
    draw("M136 156Q151 161 169 155L165 172 141 172Z", 3);
    draw("M151 150 Q161 135 150 126", 2, grey);
  }
  return canvas;
}

const trails = strokes.map(([path]) => {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", path);
  const length = line.getTotalLength();
  return Array.from({ length: 33 }, (_, i) => {
    const { x, y } = line.getPointAtLength((i / 32) * length);
    return { x, y };
  });
});

export function nibAt(progress: number) {
  const stroke = Math.min(progress * strokes.length, strokes.length - 0.001);
  return trails[Math.floor(stroke)][Math.round((stroke % 1) * 32)];
}
