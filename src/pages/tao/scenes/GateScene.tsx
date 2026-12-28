import { useEffect, useRef } from "react";
import * as T from "three";
import type { SceneProps } from "../stage";
import { seeded } from "../paper";
import { ease, group, theatre } from "./gatePaper";
import { valley } from "./gateValley";
import { breathe } from "./gateLife";
import { buffalo, building } from "./gateFigures";
import { spots } from "../spots";
import "./gate.css";

export default function GateScene({ progress, active, reduced }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const { world, camera, cut, play, place } = theatre(canvas.current!, { progress, active, reduced });
    const hills = group(world);
    const land = valley(hills,cut);
    const { stream } = land;
    const reflection = stream.clone();
    reflection.material = stream.material.clone();
    reflection.material.transparent = true;
    reflection.material.depthTest = false;
    reflection.renderOrder = 3;
    reflection.castShadow = false;
    reflection.receiveShadow = false;
    stream.parent!.add(reflection);
    const live = breathe(hills,cut,land,reduced);
    const site = document.querySelector(".site");
    let intro = reduced || progress.current>.02 ? 1 : 0;
    const veil = new T.Mesh(new T.PlaneGeometry(5000,4000),new T.MeshBasicMaterial({
      color: "#c9dad0", transparent: true, depthWrite: false, side: T.DoubleSide,
    }));
    veil.position.z = 124;
    veil.renderOrder = 2;
    world.add(veil);
    const palace = group(world);
    building(palace,cut,false);
    const gate = group(world);
    building(gate,cut,true);
    const rider = group(world);
    const { legs, tail } = buffalo(rider,cut);
    const book = group(world);
    book.scale.setScalar(.84);
    const random = seeded(904);
    const slips = Array.from({length: 19},(_,i)=>{
      const slat = group(book);
      cut(slat,"M-9 -128Q-4 -132 9 -129V129L-9 130Z",i%3 ? "#f4cb82" : "#e3ac5f");
      cut(slat,"M-10 -105H10V-100H-10Z M-10 100H10V105H-10Z","#85432c",3);
      let ink = "";
      for(let j=0;j<14;j++) {
        const y = j*13-89;
        const a = random()*9-4;
        ink += `M-5 ${y}l${random()*6+4} -2l-2 3l-7 1Z M${a} ${y+2}l2 -1q${random()*6-3} 4 ${-random()*6} 7Z `;
        if(random()>.35) ink += `M-5 ${y+5}l${random()*9+1} -1l1 2l-9 1Z `;
      }
      const strokes = cut(slat,ink,"#503327",4,0);
      return {slat,strokes};
    });
    const pointer = new T.Vector2(), offset = new T.Vector2();
    const move = (event: PointerEvent) => {
      if (active.current && event.pointerType === "mouse") pointer.set(event.clientX / innerWidth - .5,event.clientY / innerHeight - .5);
    };
    if(!reduced) window.addEventListener("pointermove",move);
    const dispose = play((p,time,dt)=>{
      if(intro<1 && site?.classList.contains("is-open")) intro = Math.min(1,intro+dt/4.2*(1+p*70));
      live(intro,time,dt,p);
      offset.lerp(pointer,1-Math.exp(-dt*4));
      const x = p*420, z = 1000-p*280;
      camera.position.set(x+offset.x*90,offset.y*46,z);
      camera.rotation.set(-offset.y*46/1000,offset.x*90/1000,0);
      hills.position.x = x*.84;
      const enter = ease(p,.065,.16), leave = ease(p,.29,.41);
      palace.visible = enter>0 && leave<1;
      palace.position.set(x+610*(1-enter)-650*leave,121+60*leave,16);
      palace.scale.setScalar(.53+.48*enter);
      palace.rotation.z = -.39*leave;
      const approach = ease(p,.46,.58), exit = ease(p,.89,.99);
      gate.visible = approach>0 && exit<1;
      gate.position.set(x+72+480*(1-approach),107,10);
      gate.scale.setScalar((.32+.43*approach)*(1-exit*.55));
      const depart = ease(p,.296,.389);
      const travel = ease(p,.34,.55);
      rider.visible = depart>0 && exit<1;
      rider.scale.setScalar((.94-.32*approach)*(1-.92*exit));
      rider.position.set(x-400*(1-depart)-70+94*travel-102*approach+151*ease(p,.89,.959),135+20*approach-93*exit,72-82*ease(p,.95,.98));
      const gait = Math.sin((depart+travel+exit)*Math.PI*6);
      tail.rotation.z = .1*Math.sin(time*1.3)+.3*Math.max(0,Math.sin(time*.7)-.8)*Math.sin(time*13);
      legs.forEach((leg,i)=>leg.rotation.z = gait*(i===0||i===3 ? .25 : -.25));
      const open = ease(p,.695,.795), close = ease(p,.86,.905);
      book.visible = open>0 && close<1;
      book.position.set(x,300*(1-ease(p,.695,.738))+420*close,167+open*57);
      book.rotation.set(.37-open*.27,-.14,.05);
      slips.forEach(({slat,strokes},i)=>{
        const curl = Math.max(0,i-18*open);
        const angle = curl*.46;
        slat.position.set(171-19*Math.min(i,18*open)-41*Math.sin(angle),0,41*(1-Math.cos(angle))+curl*.48);
        slat.rotation.y = angle;
        strokes.visible = p>.724+i*.006;
      });
      const mist = ease(p,.692,.745)*(1-close);
      const fog = ease(p,.922,.999);
      veil.material.opacity = .79*mist+.98*fog;
      veil.visible = veil.material.opacity>0;
      const water = ease(p,.965,.999);
      reflection.visible = water>0;
      reflection.material.opacity = water;
      if(intro>.84) spots.bough = place(hills,322,128,-44,54);
    });
    return ()=>{
      delete spots.bough;
      window.removeEventListener("pointermove",move);
      dispose();
    };
  },[progress,active,reduced]);
  return <canvas className="gate-stage" ref={canvas} aria-hidden="true" />;
}
