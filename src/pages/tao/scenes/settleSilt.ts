import * as T from "three";

export function siltLayer(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true });
  const camera = new T.Camera();
  const scene = new T.Scene();
  const uniforms = {
    clock: { value: 0 },
    mud: { value: 1 },
    hand: { value: new T.Vector2(0.5, 0.55) },
    impulse: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    transparent: true,
    uniforms,
    vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      uniform float clock,mud,impulse;
      uniform vec2 hand;
      float hash(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float cloud(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float detail(vec2 p){
        float c=0.,a=.55;
        for(int i=0;i<5;i++){
          c+=a*cloud(p);
          p=mat2(1.65,-1.23,1.23,1.65)*p+4.;
          a*=.52;
        }
        return c;
      }
      void main(){
        vec2 q=st-hand;
        float spin=impulse*exp(-dot(q,q)*21.)*5.;
        vec2 p=hand+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*q;
        float t=clock*.15;
        vec2 flow=p*vec2(5.,3.)+vec2(0.,t-1.6*mud);
        for(int i=0;i<4;i++){
          flow+=.42*vec2(sin(flow.y*2.+t),cos(flow.x*1.8-t));
        }
        float smoke=detail(flow+.7*detail(flow*1.7+vec2(t,0.)));
        float curls=detail(flow*2.+smoke*2.);
        float bed=.226-.064*mud+.014*sin(16.*st.x)+.025*cloud(st*22.);
        float grain=hash(gl_FragCoord.xy)-.5;
        float sediment=1.-smoothstep(bed-.016,bed+.004,st.y+.009*grain);
        float density=bed+.85*mud-st.y+(.46*smoke+.25*curls-.34)*min(1.,4.*mud);
        float alpha=smoothstep(-.11,.14,density)*smoothstep(.0,.14,mud);
        vec3 pigment=mix(vec3(.27,.145,.072),vec3(.93,.69,.34),smoothstep(.08,.92,smoke*.7+curls*.3));
        pigment*=.75+.45*st.y+.2*st.x;
        pigment=mix(pigment,vec3(.37,.234,.12)+grain*.15+.16*smoke,sediment);
        gl_FragColor=vec4(pigment+grain*.055,max(sediment,alpha));
      }`,
  });
  const plane = new T.PlaneGeometry(2, 2);
  scene.add(new T.Mesh(plane, material));
  let resized = true;
  const observer = new ResizeObserver(() => {
    resized = true;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });
  observer.observe(canvas);
  return {
    uniforms,
    get resized() {
      return resized;
    },
    draw: () => {
      renderer.render(scene, camera);
      resized = false;
    },
    dispose() {
      observer.disconnect();
      plane.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
