import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { situations, type Situation } from "../content";
import { paperCanvas, seeded } from "../paper";
import type { SceneProps } from "../stage";
import { ease, group, theatre } from "./gatePaper";
import { boatLife } from "./boatLife";
import { spots } from "../spots";
import "./boat.css";

function inscription() {
  const paper = paperCanvas(1024,22,1.7);
  const texture = new T.CanvasTexture(paper);
  texture.colorSpace = T.SRGBColorSpace;
  texture.flipY = false;
  texture.offset.set(.5,.5);
  texture.repeat.set(1/440,1/200);
  const ctx = paper.getContext("2d")!;
  const blank = ctx.getImageData(0,0,1024,1024);
  function write(choice?: Situation) {
    ctx.putImageData(blank,0,0);
    if(choice) {
      ctx.save();
      ctx.scale(1,2.2);
      [choice.push,choice.soften,choice.next].forEach((line,i)=>{
        ctx.fillStyle = "#9d472d";
        ctx.font = "bold 34px serif";
        ctx.fillText(["The push","Soften","Next"][i],94,145+i*82);
        ctx.fillStyle = "#272532";
        ctx.font = "35px serif";
        ctx.fillText(line,290,145+i*82,655);
      });
      ctx.restore();
    }
    texture.needsUpdate = true;
  }
  return { texture, write };
}

export default function BoatScene({ active, progress, step, reduced }: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [choice,setChoice] = useState<Situation>();
  const request = useRef<{value?: Situation}>({});
  useEffect(()=>{
    const { world,play,cut,camera,place } = theatre(canvas.current!,{active,progress,reduced});
    const random = seeded(589);
    const view = group(world);
    const landscape = group(view);
    const life = reduced ? null : boatLife(landscape,cut);
    cut(landscape,"M-81 -55a81 81 0 1 0 162 0a81 81 0 1 0 -162 0","#ffedbd",-320);
    cut(landscape,"M-1750 42V-21Q-805 -133 -654 -108L-521 -46Q-412 -146 -336 -75Q-222 -58 -148 -8L-48 10Q89 22 184 -51Q228 -68 260 -61Q345 -139 395 -113L588 -23L1250 -84V50Z","#a6878d",-211);
    cut(landscape,"M-1800 50V-84Q-668 -43 -576 -68Q-419 -83 -356 -21Q-238 -48 -199 -10L-139 1L-65 28H89Q214 13 278 -23Q345 -14 382 -58Q410 -79 498 -63L950 -115V55Z","#666985",-159);
    cut(landscape,"M-1800 23Q-538 17 0 25T1800 23V1050H-1800Z","#575e87",-110);
    let highlight = "", wave = "";
    for(let i=0;i<230;i++){
      const y = 26+random()*435;
      const x = i<95 ? (random()-.5)*(y*.78+36) : random()*1690-845;
      const w = 4+random()*58;
      const path = `M${x-w} ${y}q${w} -${random()*4} ${2*w} 0q-${w} ${random()*4+1} -${2*w} 0Z `;
      if(i<95) highlight+=path;
      else wave+=path;
    }
    cut(landscape,highlight,"#ffcca0",-102,0);
    cut(landscape,wave,"#8586a8",-105,0);
    const fleet = [-256,162,-118,305,75,-45].map((x,i)=>{
      const boat = group(landscape,x,52+random()*72,-70);
      cut(boat,"M-49 0L-28 21H27L49 0Z",i%2?"#e7b894":"#f3e4ca");
      cut(boat,"M-27 0L2 -28L25 0Z","#ffefce");
      cut(boat,"M2 -28L25 0H3Z","#c79079",3);
      return boat;
    });
    const ripples = [0,1,2].map(()=>cut(view,"M-150 0Q-150 -20 0 -20Q150 -20 150 0Q142 -17 0 -17Q-142 -17 -150 0 M-150 0Q-134 17 0 17Q134 17 150 0Q150 20 0 20Q-150 20 -150 0","#ffdbaf",-33,0));
    const boat = group(view);
    const {texture,write} = inscription();
    const halves = [-1,1].map(sign=>{
      const sheet = group(boat);
      const face = cut(sheet,`M-220 0H220L120 ${sign*100}H-120Z`,"#fff6da",0,0,texture);
      const corners = [-1,1].map(side=>{
        const hinge = group(sheet,side*220);
        const tip = cut(hinge,`M${side*220} 0V${sign*100}H${side*120}Z`,"#fff6da",0,0,texture);
        tip.position.x = -side*220;
        return { hinge, axis: new T.Vector3(-side,sign,0).normalize() };
      });
      return {sheet,corners,face};
    });
    const sail = group(boat,0,20,-16);
    cut(sail,"M-143 0L6 -140L131 0Z","#fff4cf");
    cut(sail,"M6 -140L131 0H-15Z","#d69471",3);
    const seam = cut(boat,"M-220 0H220L120 100Z","#efb78e",1,0);
    let last: typeof request.current | undefined, elapsed = 0;
    return play((p,time,dt,mobile)=>{
      if(last!==request.current){
        last=request.current;
        elapsed=0;
        write(last.value);
      }
      elapsed += dt;
      const away = ease(p,.62,1);
      const t = reduced ? 2 : Math.max(last.value ? elapsed/2.5 : 0,ease(p,.55,.62));
      const fold = ease(t,.24,.8);
      const land = ease(t,.76,1);
      camera.position.y = mobile ? 14+away*44 : 0;
      landscape.position.y = mobile ? 16 : 0;
      life?.(time,dt,mobile);
      const size = (mobile ? .93 : .78)*(1-.92*away);
      const y = (mobile ? 151 : 135)-47*fold+91*land;
      const base = y*(1-away)+39*away+Math.sin(time*1.7)*3*land;
      boat.position.set(48*Math.sin(away*Math.PI*2),base,56-away*105);
      boat.scale.setScalar(size);
      spots.boat = {
        ...place(view,boat.position.x+size*(mobile ? 120 : 140),base+size*(mobile ? 128 : 142)+3*Math.sin(time*1.3+1),boat.position.z,size*84),
        turn: -.9+.2*Math.sin(time*.4), flat: 1, hold: .7,
      };
      boat.rotation.set(-.17+.12*fold,.24*Math.sin(fold*Math.PI)+.08*land,.025*Math.sin(time)*land);
      halves.forEach(({sheet,corners,face},i)=>{
        sheet.rotation.x = i ? -.13*fold : Math.PI*.91*ease(t,.23,.57);
        face.material.map = t>.54 ? seam.material.map : texture;
        corners.forEach(({hinge,axis},j)=>hinge.setRotationFromAxisAngle(axis,(i===j?1:-1)*3.11*ease(t,.42+j*.07,.73+j*.07)));
      });
      sail.visible = t>.58;
      sail.rotation.x = (1-ease(t,.58,.86))*1.57;
      seam.visible = t>.74;
      seam.rotation.x = -.13*fold;
      fleet.forEach((b,i)=>{
        b.visible = p>.635+i*.034;
        b.scale.setScalar(ease(p,.635+i*.034,.8+i*.032)*(.47+i%3*.21));
        b.rotation.z = Math.sin(time+i)*.045;
      });
      ripples.forEach((r,i)=>{
        const phase = (t-.96-i*.085)*1.35;
        r.visible = !reduced && phase>0 && phase<1 && !away;
        if (!r.visible) return;
        r.scale.setScalar(.7+phase*1.42);
        r.position.y = y+size*100+15;
        r.material.transparent = true;
        r.material.opacity = .8*(1-phase);
      });
    });
  },[progress,active,reduced]);
  return <>
    <canvas ref={canvas} className="boat-stage" aria-hidden="true" />
    <div className="boat-choices" inert={step>0}>
      <div role="group" aria-label="What are you pushing on?">
        {situations.map(item=><button key={item.id} type="button" aria-pressed={choice===item} onClick={()=>{
          request.current={value:item};
          setChoice(item);
        }}>{item.label}</button>)}
      </div>
      <section aria-live="polite">
        {choice && <dl>
          <dt>The push</dt><dd>{choice.push}</dd>
          <dt>Soften</dt><dd>{choice.soften}</dd>
          <dt>Next</dt><dd>{choice.next}</dd>
        </dl>}
      </section>
    </div>
  </>;
}
