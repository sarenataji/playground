import * as T from "three";
import { seeded } from "../paper";
import { stillFor } from "../still";
import { ease, group, type Cut } from "./gatePaper";
import type { valley } from "./gateValley";

function crane(parent: T.Group, cut: Cut) {
  const node = group(parent);
  const legs = group(node);
  cut(legs,"M-3 -52L-7 -26L-5 0L-14 2L-8 -1L-10 -26L-7 -52Z M9 -50L7 -25L10 0L1 2L7 -1L4 -25L4 -50Z","#39423f",-2,1);
  const body = group(node);
  cut(body,"M22 -76Q58 -66 68 -30Q50 -40 22 -48Z","#22303a",-1,1);
  cut(body,"M-32 -76Q-10 -98 24 -80Q42 -70 54 -47Q30 -44 6 -46Q-24 -50 -32 -76Z","#f8f4e4");
  const neck = group(body,-24,-74);
  cut(neck,"M-7 5Q-22 -16 -13 -39Q-9 -52 -20 -55L-17 -62Q0 -59 -3 -38Q-8 -18 9 -6Z","#f8f4e4",1);
  cut(neck,"M-13 -8Q-20 -22 -12 -40Q-9 -50 -17 -54L-15 -56Q-5 -52 -8 -38Q-14 -22 -7 -9Z","#22303a",3,1);
  cut(neck,"M-22 -58Q-18 -66 -10 -62L-13 -57Z","#c23b22",4,1);
  cut(neck,"M-20 -58L-46 -51L-20 -54Z","#b98442",2,1);
  const wings = [-3,4].map((z)=>{
    const wing = group(body,-4,-72,z);
    cut(wing,"M-14 4Q-34 -52 4 -112Q12 -78 30 -64Q36 -44 50 -36Q40 -4 12 6Z",z<0 ? "#dfe2d2" : "#fffaf0",0,1);
    cut(wing,"M4 -112Q12 -78 30 -64Q36 -44 50 -36L38 -30Q14 -56 -6 -86Z","#2a3942",1,1);
    return wing;
  });
  node.visible = false;
  return { node, legs, neck, wings, visit: 0 };
}

export function breathe(hills: T.Group, cut: Cut, land: ReturnType<typeof valley>, reduced: boolean) {
  const random = seeded(17);
  const unroll = new T.Plane(new T.Vector3(0,1,0),reduced ? 900 : 0);
  land.rivers.forEach((mesh)=>{ (mesh.material as T.Material).clippingPlanes = [unroll]; });
  const far = land.hinges.length;
  const cranes = [
    { ...crane(hills,cut), x: 214, y: 318, size: .72, after: 4.5 },
    { ...crane(hills,cut), x: 128, y: 352, size: .54, after: 10 },
  ];
  const phases = Array.from({length: 12},()=>random()*6);
  return (open: number, time: number, dt: number, legend: number) => {
    const rise = (a: number, b: number) => {
      const t = T.MathUtils.clamp((open-a)/(b-a),0,1);
      return 1 + 2.2*(t-1)**3 + 1.2*(t-1)**2;
    };
    land.sun.position.y = 330*(1-ease(open,.02,.5)) + 3*Math.sin(time*.3);
    land.hinges.forEach((hinge,i)=>{
      const up = rise(.08+i/far*.28,.44+i/far*.28);
      hinge.visible = up>.01;
      hinge.rotation.x = 1.5*(1-up);
    });
    land.mists.forEach(({node,x},i)=>{
      const come = ease(open,.45+i*.06,.85+i*.04);
      node.position.x = x+(i%2 ? 1 : -1)*(620*(1-come)+30*Math.sin(time*.11+phases[i]));
    });
    if(!reduced) unroll.constant = 50+560*ease(open,.4,.92);
    land.glints.forEach((glint,i)=>{
      glint.visible = open>.9;
      glint.scale.x = .62+.38*Math.sin(time*.9+phases[i%12]+i);
      glint.position.x = 14*Math.sin(time*.23+i);
    });
    land.pines.forEach(({node,s},i)=>{
      const up = rise(.6+i*.03,.8+i*.03);
      node.visible = up>.02;
      node.scale.set(s,s*Math.max(.001,up),s);
      node.rotation.z = .022*Math.sin(time*.8+phases[i])+.012*Math.sin(time*2.1+i);
    });
    land.birds.forEach(({node,x,y,s},i)=>{
      const lap = (time*11+i*13)%1150;
      node.visible = open>.8;
      node.position.set(x+260*(1-ease(open,.78,1))+(lap>420 ? lap-1150 : lap)*1.3,y-14*Math.sin(time*.35+i)-lap*.03,-100);
      node.scale.set(s,s*(.72+.5*Math.sin(time*5.2+phases[i])*Math.max(.15,Math.sin(time*.6+i))),s);
    });
    cranes.forEach((bird,i)=>{
      const welcome = !reduced && open===1 && legend<.88 && stillFor()>bird.after;
      const before = bird.visit;
      bird.visit = T.MathUtils.clamp(before+(welcome ? dt/3.8 : -dt/2.1),0,1);
      const v = bird.visit;
      bird.node.visible = v>0;
      if(!v) return;
      const glide = 1-(1-v)**2.2;
      const landed = ease(v,.86,1);
      const flap = Math.sin(time*7+i)*(1-ease(v,.55,.9));
      bird.node.position.set(bird.x+470*(1-glide),bird.y-560*(1-glide)-26*Math.sin(v*Math.PI),-38);
      bird.node.scale.setScalar(bird.size*(.75+.25*glide));
      bird.node.rotation.z = -.2*(1-landed);
      bird.legs.rotation.z = -1.05*(1-landed);
      bird.neck.rotation.z = -.5*(1-landed)+.2*Math.max(0,Math.sin(time*.5+i*2)-.55)*landed;
      bird.wings.forEach((wing,j)=>{
        wing.scale.set(1,Math.max(.03,(1-landed)*(.62+.5*flap)*(j ? 1 : .88)),1);
        wing.rotation.z = .5+.9*landed;
        wing.visible = landed<.99;
      });
    });
  };
}
