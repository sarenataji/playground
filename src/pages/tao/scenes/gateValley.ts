import * as T from "three";
import { paperCanvas, seeded } from "../paper";
import { group, type Cut } from "./gatePaper";

export function valley(parent: T.Group, cut: Cut) {
  const random = seeded(52);
  const sun = cut(parent, "M-115 -282a92 92 0 1 0 184 0a92 92 0 1 0 -184 0", "#fff0bf", -530);
  const hinges: T.Group[] = [];
  const peaks = [
    "M-325 420Q-266 373 -239 317L-197 286Q-185 206 -159 184L-135 180L-114 138L-84 150Q-61 140 -45 39L-24 30L-8 4L16 0L36 17L49 71Q73 84 82 127L92 187L113 198L137 178L158 184L172 214L190 282Q245 365 340 420Z",
    "M-340 420Q-235 355 -195 271L-179 267L-142 217L-121 108L-104 91L-83 94L-63 123L-41 108L-29 47L-9 34L6 0L35 10L48 28Q65 32 76 120L98 178L110 180L122 215Q132 224 162 231L179 259Q212 369 340 420Z",
  ];
  function peak(x: number, y: number, z: number, w: number, h: number, top: string, bottom: string, variant: number) {
    const hinge = group(parent, x, y + h, z);
    hinges.push(hinge);
    const node = group(hinge, 0, -h);
    node.scale.set(w / 680, h / 420, 1);
    const path = peaks[variant];
    const canvas = paperCanvas(768, 32 + variant, 2);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(768 / 680, 768 / 420);
    ctx.translate(340, 0);
    const wash = ctx.createLinearGradient(0, 0, 0, 410);
    wash.addColorStop(0, top);
    wash.addColorStop(.67, bottom);
    wash.addColorStop(1, "#d1ded1");
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = wash;
    ctx.fillRect(-340, 0, 680, 420);
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 120; i++) {
      const a = random() * 400 - 200, b = random() * 260;
      const side = a < 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.bezierCurveTo(a + 12, b + 70, a + side * 22, b + 95, a + side * 90, b + 147);
      ctx.quadraticCurveTo(a + side * 20, b + 130, a, b);
      ctx.fillStyle = i % 3 ? "#0b334823" : "#ffe8a629";
      ctx.fill();
    }
    ctx.strokeStyle = "#f8d993";
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D(path));
    for (let i = 0; i < 470; i++) {
      const a = random() * 430 - 215;
      const b = random() * 350;
      ctx.fillStyle = i % 5 ? "#14384666" : "#ffe19f88";
      ctx.fillRect(a, b, random() * 6, 1 + random() * 2);
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.flipY = false;
    map.offset.x = .5;
    map.repeat.set(1 / 680, 1 / 420);
    cut(node, path, "#ffffff", 0, 6, map);
  }
  peak(-355,-290,-420,900,600,"#80a9a6","#b4cfc2",0);
  peak(395,-410,-400,1200,740,"#638faf","#a5c9bc",1);
  peak(170,-293,-290,770,550,"#196595","#80bcb0",0);
  peak(-215,-156,-225,690,402,"#1a8276","#629ba1",1);
  peak(422,-183,-185,780,400,"#24877d","#398797",1);
  const mist = "M-430 0Q-396 -8 -328 -9L-190 -12Q-180 -37 -134 -22Q-92 -70 -34 -26Q-12 -35 19 -14L180 -9Q248 -5 294 0Q183 10 -27 6Z";
  const mists = [[-145,-72,-258,.73],[340,-42,-201,.82],[45,27,-166,.8],[460,71,-144,.6]].map(([x,y,z,s]) => {
    const node = group(parent,x,y,z,s);
    cut(node,mist,"#e1e7cf",0,1);
    return { node, x };
  });
  peak(-371,-73,-130,810,390,"#175779","#287c70",0);
  peak(527,-95,-110,810,380,"#154d6e","#237269",0);
  cut(parent,"M-1600 95Q-800 48 5 73T1650 72V950H-1600Z","#599b86",-86);
  const river = "M-60 68C340 59 82 107 -60 133C-307 180 493 145 109 234C-85 279 -488 268 -530 580H380C61 382 -210 374 209 262C650 144 -110 184 -12 144C174 104 403 54 -60 68Z";
  const gilt = cut(parent,river,"#ffe5a3",-77,3);
  const stream = cut(group(parent,0,2,-71,.98),river,"#a7d6d1");
  const glints = Array.from({length: 23},() => {
    const y = 276 + random()*185;
    return cut(group(parent,80 - y*.6 + random()*155,y,-65,random()+.35),"M-54 0Q0 -3 54 0Q0 2 -54 0","#fff3cf",0,0);
  });
  const pine = "M-8 3Q0 -25 -16 -43L-50 -58L-17 -49L-25 -81L-18 -84Q-10 -62 -5 -62L11 -98L3 -63L33 -75L-3 -52Q9 -31 4 -3Z M-68 -57Q-61 -69 -51 -67Q-40 -81 -23 -62L-14 -57Z M-10 -72Q4 -84 20 -82Q35 -94 49 -73Z M-48 -86Q-41 -102 -22 -98Q-4 -118 19 -102Q34 -105 38 -92Z";
  const pines = [[-258,160,.77],[-215,166,.5],[289,205,1.1],[335,200,.64],[425,161,.82],[-385,285,1.4]].map(([x,y,s]) => {
    const node = group(parent,x,y,-50,s);
    cut(node,pine,"#123e40");
    return { node, s };
  });
  cut(parent,"M-1120 94Q-694 87 -465 115Q-117 148 -181 194Q-353 218 -460 562H-1120Z","#175866",-47);
  cut(parent,"M900 91Q475 97 285 188Q132 212 211 243Q365 276 93 549H900Z","#164951",-44);
  const birds = [[-113,-128,.84],[-65,-148,.52],[-41,-126,.37]].map(([x,y,s]) => {
    const node = group(parent,x,y,-100,s);
    cut(node,"M-24 -9Q-8 -9 0 0Q10 -14 27 -12Q11 -9 1 5Q-9 -4 -24 -9","#23464a",0,1);
    return { node, x, y, s };
  });
  return { stream, sun, hinges, mists, glints, pines, birds, rivers: [gilt, stream] };
}
