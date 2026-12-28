import * as T from "three";
import { seeded, paperTexture } from "../paper";

const rocks = [
  [-0.62, -1.7, 0.88],
  [0.78, 1.55, 0.96],
  [-2.45, 2.8, 0.66],
  [2.65, -3.2, 0.62],
  [-1.68, -1.05, 0.38],
  [1.8, 2.21, 0.42],
  [2.34, 2, 0.26],
  [-2.05, 3.55, 0.32],
];

export function riverWorld() {
  const scene = new T.Scene();
  scene.background = new T.Color("#c3ceaa");
  const random = seeded(72);
  const grain = paperTexture(3, 47, 2.6);
  const uniforms = {
    stones: { value: rocks.map(([x, z, r]) => new T.Vector3(x, z, r)) },
    leaf: { value: new T.Vector2() },
    time: { value: 0 },
    force: { value: 0 },
    night: { value: 0 },
    canyon: { value: 0 },
  };
  const water = new T.Mesh(
    new T.PlaneGeometry(80, 100),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
      varying vec2 p;
      void main(){
        p=vec2(position.x,-position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform vec3 stones[8];
      uniform vec2 leaf;
      uniform float time,force,night,canyon;
      void main(){
        float t=time;
        float x=p.x+.32*sin(p.y*1.03);
        float shade=0.,foam=0.;
        for(int i=0;i<8;i++){
          vec2 q=p-stones[i].xy;
          float r=stones[i].z*(1.-.99*canyon);
          float d=length(q)/r;
          x-=q.x/max(.96,d*d);
          shade+=exp(-length(q-vec2(.12,.22))/r*1.6);
          foam+=exp(-abs(d-1.)*5.)*(.55+.45*cos(52.*d-t*2.+3.*q.y));
        }
        vec2 a=p-leaf;
        float f=force*exp(-dot(a,a)*.88);
        x+=f*(.37*sin(a.y*13.+t*6.+sin(a.x*7.))+.2*sin(length(a)*22.-t*6.));
        float sweep=p.y-t*.68;
        float line=x+.025*sin(x*7.+sweep*2.)+.016*sin(sweep*3.5+x*11.);
        float band=sin(line*4.+sin(sweep*.7))+sin(line*9.+sweep*.35)*.35;
        float v=line*38.+sin(line*14.)*.55;
        float ink=1.-smoothstep(.07,.33+fwidth(v)*.4,abs(sin(v)));
        float dash=smoothstep(-.56,.87,sin(sweep*2.5+sin(line*8.)*2.+line*4.)+band*.18);
        vec3 c=mix(vec3(.075,.36,.33),vec3(.28,.65,.54),.53+.26*band+.14*sin(x*2.-sweep*.7));
        c-=.47*shade+.09*ink;
        c+=vec3(.55,.51,.36)*(ink*dash*.68+foam*.8+f*ink*.8);
        c-=.23*exp(-dot(a-vec2(.07,.11),a-vec2(.07,.11))*6.);
        c*=1.-.35*canyon;
        vec2 m=p-vec2(1.39,-1.32);
        m.x+=.035*sin(9.*p.y+t)+.014*sin(21.*p.y-t);
        float moon=1.-smoothstep(.93,.966,length(m*vec2(1.,.78)));
        float trail=exp(-abs(m.x+.16*sin(18.*m.y+t))*2.-abs(m.y)*.37)*step(0.,m.y)*smoothstep(.65,1.,sin(m.y*42.+sin(m.y*23.+t)));
        c=mix(c,c*vec3(.33,.41,.59)+vec3(.01,.04,.115)+vec3(1.,.87,.56)*(moon*.84+trail*.65),night);
        float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor=vec4(c+.055*(dust-.5),1.);
      }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  scene.add(water);
  const sun = new T.DirectionalLight("#fff1c7", 2.3);
  sun.position.set(-4, 7, -3);
  const sky = new T.HemisphereLight("#fffbee", "#80c6bc", 1.4);
  scene.add(sun, sky);
  const shore = new T.Group();
  scene.add(shore);
  const stonePaint = new T.MeshStandardMaterial({ map: grain, vertexColors: true, flatShading: true });
  for (const [x, z, r] of rocks) {
    const geo = new T.IcosahedronGeometry(1, 14);
    const pos = geo.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i),
        v = pos.getY(i),
        w = pos.getZ(i);
      const grainLine = Math.sin(8 * u + 3 * w + z * 2) + 0.45 * Math.sin(20 * w - 7 * u + x * 3);
      const scale = 1 + 0.045 * grainLine + 0.14 * u * w;
      pos.setXYZ(i, u * scale, (v * 0.72 - 0.07) * scale, w * scale);
      const color = new T.Color(
        v < 0.24
          ? "#172e31"
          : v + 0.24 * u * Math.sin(z * 3) + 0.28 * w * Math.cos(x) + grainLine * 0.07 >
              0.86 + 0.1 * Math.sin(z * 4)
            ? "#899245"
            : "#465650",
      );
      colors.push(...color.multiplyScalar(0.9 + 0.14 * grainLine).toArray());
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const rock = new T.Mesh(geo, stonePaint);
    rock.position.set(x, 0, z);
    rock.rotation.y = x * 2.75;
    rock.scale.set(r, r * (1 + 0.24 * Math.sin(z)), r);
    shore.add(rock);
  }
  const banks = new T.Group();
  scene.add(banks);
  const reeds = new T.Group();
  const reedPaint = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  scene.add(reeds);
  for (const sign of [-1, 1]) {
    const edge = (z: number) => sign * (3.45 + 0.39 * Math.sin(z * 1.25 + sign) + 0.23 * Math.sin(z * 2.4));
    const geo = new T.PlaneGeometry(1, 1, 32, 160);
    const pos = geo.attributes.position;
    const colors = [];
    const tones = [
      "#5d4436",
      "#a54c2d",
      "#d58545",
      "#eeb674",
      "#98472b",
      "#763925",
      "#ce7346",
      "#df9755",
      "#80442c",
      "#ad5935",
      "#ebad69",
      "#b55833",
      "#723321",
      "#923e24",
      "#6f8137",
      "#627336",
    ];
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getY(i) * 46,
        h = pos.getX(i) + 0.5;
      const contour = Math.sin(z * 0.9 + h * 5) + 0.35 * Math.sin(4 * z + h * 10);
      pos.setXYZ(
        i,
        edge(z) + sign * (h * 1.55 + Math.pow(h, 10) * 6 + 0.09 * contour),
        h * (1 + 0.17 * contour) - 0.045,
        z,
      );
      colors.push(
        ...new T.Color(tones[Math.min(15, Math.floor(h * 16))])
          .multiplyScalar(0.8 + random() * 0.4)
          .toArray(),
      );
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    banks.add(
      new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ map: grain, side: T.DoubleSide, vertexColors: true, flatShading: true }),
      ),
    );
    const blades: number[] = [];
    const dyes: number[] = [];
    for (let clump = 0; clump < 30; clump++) {
      const rootZ = (clump / 30) * 15 - 7.5 + random() * 0.3;
      const rootX = edge(rootZ) + sign * (0.08 + random() * 0.3);
      const lean = 0.35 + random() * 0.4;
      for (let blade = 0; blade < 11; blade++) {
        const fan = (blade / 10 - 0.5) * 2.1 + (random() - 0.5) * 0.25;
        const reach = (0.5 + random() * 0.5) * (1 - Math.abs(fan) * 0.25);
        const dirX = -sign * Math.cos(fan) * lean * 1.5;
        const dirZ = Math.sin(fan);
        const span = Math.hypot(dirX, dirZ);
        const tone = new T.Color(["#d3b46a", "#6f9150", "#8fa95a", "#3f6b4a", "#557f4c"][Math.floor(random() * 5)]);
        const spine = Array.from({ length: 7 }, (_, k) => {
          const t = k / 6;
          const half = 0.034 * Math.sin(Math.PI * (0.18 + 0.82 * t));
          const bend = t * t * 0.22 * Math.sin(blade * 2.4 + clump);
          const x = rootX + dirX * reach * t + (dirZ / span) * bend;
          const z = rootZ + dirZ * reach * t - (dirX / span) * bend;
          const y = 0.1 + reach * Math.sin(t * 2.1) * 0.75;
          return { x, y, z, sideX: (-dirZ / span) * half, sideZ: (dirX / span) * half };
        });
        for (let k = 0; k < 6; k++) {
          const a = spine[k];
          const b = spine[k + 1];
          const near = tone.clone().multiplyScalar(0.5 + k * 0.09).toArray();
          const far = tone.clone().multiplyScalar(0.59 + k * 0.09).toArray();
          blades.push(
            a.x - a.sideX, a.y, a.z - a.sideZ, a.x + a.sideX, a.y, a.z + a.sideZ, b.x + b.sideX, b.y, b.z + b.sideZ,
            a.x - a.sideX, a.y, a.z - a.sideZ, b.x + b.sideX, b.y, b.z + b.sideZ, b.x - b.sideX, b.y, b.z - b.sideZ,
          );
          dyes.push(...near, ...near, ...far, ...near, ...far, ...far);
        }
      }
    }
    const grass = new T.BufferGeometry();
    grass.setAttribute("position", new T.Float32BufferAttribute(blades, 3));
    grass.setAttribute("color", new T.Float32BufferAttribute(dyes, 3));
    reeds.add(new T.Mesh(grass, reedPaint));
  }
  const leaf = new T.Group();
  scene.add(leaf);
  const shape = new T.PlaneGeometry(1, 1, 14, 36);
  const pos = shape.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2,
      v = pos.getY(i) + 0.5;
    const width = 0.39 * Math.sin(Math.PI * v) ** 0.77 * (0.66 + 0.73 * v) * (1 + 0.045 * Math.cos(v * 83));
    pos.setXYZ(
      i,
      u * width + 0.13 * v * v,
      0.055 + 0.12 * u * u * Math.sin(v * Math.PI) + 0.31 * (v - 0.62) ** 2,
      (v - 0.5) * 1.58,
    );
    const paint = new T.Color(u < 0 ? "#ffae23" : "#e54b12").lerp(new T.Color("#ffda49"), v * 0.55);
    if (Math.abs(u) < 0.03 || Math.abs(Math.sin((v + 0.13 * Math.abs(u)) * 24)) < 0.13) paint.set("#ffe795");
    colors.push(...paint.toArray());
  }
  shape.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  leaf.add(
    new T.Mesh(shape, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, map: grain })),
  );
  const stem = new T.Mesh(
    new T.TubeGeometry(
      new T.QuadraticBezierCurve3(
        new T.Vector3(0.1, 0.095, 0.68),
        new T.Vector3(0.16, 0.11, 0.94),
        new T.Vector3(0.32, 0.18, 1.03),
      ),
      10,
      0.016,
      5,
    ),
    new T.MeshBasicMaterial({ color: "#ffca54" }),
  );
  leaf.add(stem);
  return {
    scene,
    leaf,
    uniforms,
    update(depth: number, night: number) {
      banks.scale.y = 0.24 + depth * 3.5;
      reeds.position.y = -depth * 5;
      reedPaint.color.setRGB(1 - night * 0.62, 1 - night * 0.52, 1 - night * 0.36);
      shore.position.y = -depth;
      sky.intensity = 1.4 - night * 0.65;
      sun.intensity = 2.3 - night * 2.05;
      uniforms.night.value = night;
      uniforms.canyon.value = depth;
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      grain.dispose();
    },
  };
}
