import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paperCanvas } from "../paper";

export function timber(width: number, offset: number) {
  const geometry = new RoundedBoxGeometry(width, 2.64, 2, 8, 0.057);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offset,
      y = pos.getY(i),
      z = pos.getZ(i);
    const rough = 0.006 * Math.sin(x * 29 + y * 12 + z * 8) + 0.009 * Math.sin(x * 6 + y * 4 - z * 5);
    pos.setY(i, y + rough * Math.pow(Math.abs(y) / 1.32, 5));
    pos.setZ(i, z + rough * 0.5 * Math.pow(Math.abs(z), 5));
  }
  const mat = new T.MeshStandardMaterial({ roughness: 0.81 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.cut = { value: offset };
    shader.vertexShader =
      "varying vec3 board; uniform float cut;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n board=position+vec3(cut,0.,0.);",
      );
    shader.fragmentShader =
      `varying vec3 board;
      float hashWood(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
      float grainNoise(vec2 p){
        vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
        return mix(mix(hashWood(i),hashWood(i+vec2(1,0)),f.x),mix(hashWood(i+vec2(0,1)),hashWood(i+1.),f.x),f.y);
      }
    ` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec2 q=board.xz-vec2(-.58,-.27);
      float y=board.y;
      q+=.026*sin(y*1.9+q.yx*2.)+.009*sin(y*4.+q*7.);
      float r=length(q*vec2(1.,1.19));
      float rings=94.*r+1.6*sin(r*14.)+4.*grainNoise(q*3.)+.7*grainNoise(q*16.)+.14*grainNoise(q*72.);
      float band=pow(.5+.5*cos(rings),5.);
      float fiber=grainNoise(vec2(r*375.,y*4.))+grainNoise(vec2(r*93.,y*2.));
      float knot=length((board.xy-vec2(.56,-.51))*vec2(1.,.46));
      float eye=exp(-16.*knot)*(.4+.52*cos(knot*155.))*smoothstep(.94,1.,board.z);
      float tone=eye+.16+.24*band+.09*sin(rings*.41)+.26*(fiber-1.)+.1*grainNoise(vec2(r*45.,y));
      diffuseColor.rgb=mix(vec3(.99,.765,.445),vec3(.47,.21,.071),tone);
      diffuseColor.rgb*=.93+.135*hashWood(floor((board.xy+board.zz)*430.));
    `,
      );
  };
  const wood = new T.Mesh(geometry, mat);
  wood.position.x = offset;
  return wood;
}

export function brand(glyph: string) {
  const image = document.createElement("canvas");
  image.width = image.height = 512;
  const c = image.getContext("2d")!;
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  function paint() {
    c.clearRect(0, 0, 512, 512);
    c.font = '700 455px "LXGW WenKai TC","Kaiti TC",serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#542712";
    c.shadowColor = "#793407";
    c.shadowBlur = 9;
    c.fillText(glyph, 256, 262);
    map.needsUpdate = true;
  }
  paint();
  document.fonts.load('700 455px "LXGW WenKai TC"', glyph).then(paint, paint);
  const material = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: -0.06,
    transparent: true,
    depthWrite: false,
  });
  const mark = new T.Mesh(new T.PlaneGeometry(0.91, 0.91), material);
  mark.position.z = 1.009;
  return mark;
}

export function sticker(label: string, width: number, height: number, paper: string) {
  const image = paperCanvas(512, 24, 1.9);
  const c = image.getContext("2d")!;
  c.globalCompositeOperation = "multiply";
  c.fillStyle = paper;
  c.fillRect(0, 0, 512, 512);
  c.globalCompositeOperation = "source-over";
  c.scale(1, width / height);
  c.fillStyle = "#312719";
  c.font = `700 ${Math.min(((512 * height) / width) * 0.54, 885 / label.length)}px "Gowun Batang", Georgia, serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(label, 256, (256 * height) / width, 450);
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.94 });
  const geometry = new T.PlaneGeometry(width, height, 42, 10);
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  let old = -1;
  function curl(t: number) {
    if (old === t) return;
    old = t;
    const r = 0.14 + 0.32 * t;
    for (let i = 0; i < pos.count; i++) {
      const x = (uv.getX(i) - 0.5) * width,
        y = (uv.getY(i) - 0.5) * height;
      const d = Math.max(0, 0.94 * x + 0.341 * y - width * (0.465 - t * 1.45));
      const angle = Math.min(d / r, 2.85);
      const tail = d - r * angle;
      const delta = r * Math.sin(angle) + tail * Math.cos(angle) - d;
      pos.setXYZ(i, x + 0.94 * delta, y + 0.341 * delta, r * (1 - Math.cos(angle)) + tail * Math.sin(angle));
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  curl(0);
  return { mesh, curl };
}
