import type { Group } from "three";
import { group, type Cut } from "./gatePaper";

export function master(node: Group, cut: Cut) {
  cut(node,"M-18 -109Q-46 -92 -44 -40L-66 -4Q-32 8 36 -2L25 -62L37 -72L15 -101Z","#b44828");
  cut(node,"M-8 -104L18 -57L5 -8L35 -3L27 -79L7 -105Z","#edaa57",3);
  cut(node,"M-22 -88Q-53 -40 12 -34L49 -55L41 -75Q11 -56 -22 -88Z","#dc7035",6);
  cut(node,"M-18 -136Q-15 -167 13 -152L23 -132L31 -124L24 -121L20 -102L-12 -97Z","#f3ba83",5);
  cut(node,"M-20 -111Q-42 -141 -17 -154Q-32 -178 -9 -180Q10 -177 -2 -158Q20 -158 20 -141Q-4 -151 -7 -124Z","#e9e6d6",8);
  cut(node,"M-30 -161L9 -157L8 -153L-31 -157Z","#dfa343",11);
  cut(node,"M-11 -133Q-8 -109 16 -117L26 -115Q28 -92 42 -88L33 -89Q45 -67 34 -49Q36 -67 8 -78Q-11 -90 -11 -133Z M5 -131Q17 -140 23 -132Z","#fff5d8",12);
  cut(node,"M10 -128L21 -129Q17 -123 10 -128","#342c29",15);
}

export function buffalo(node: Group, cut: Cut) {
  const legs = [-91,70,-72,89].map((x,i)=>{
    const leg = group(node,x,-54,i<2 ? -7 : 6);
    cut(leg,"M-17 -19L18 -17Q17 0 7 13L4 39L15 52L-6 52L-10 39L-10 16Q-24 5 -17 -19Z",i<2?"#111f2b":"#29363a");
    return leg;
  });
  const tail = group(node,-112,-96,-2);
  cut(tail,"M-1 7Q-31 37 -25 63L-36 81Q-47 71 -31 55Q-33 8 1 -7Z","#28363c");
  cut(node,"M-117 -96C-103 -130 -44 -103 -11 -114Q61 -142 97 -106L123 -99L119 -69Q94 -59 89 -44Q50 -16 -26 -31Q-68 -34 -91 -47Q-130 -53 -117 -96Z","#28363c");
  cut(node,"M-112 -94Q-96 -125 -17 -110Q39 -130 77 -111Q34 -115 29 -87Q-29 -100 -60 -83Q-80 -107 -112 -94","#425057",3);
  cut(node,"M107 -96Q151 -111 169 -145Q161 -103 120 -86Z","#d7b779",4);
  cut(node,"M83 -110Q110 -114 128 -100L144 -74Q168 -56 141 -49Q115 -50 98 -66L78 -79L59 -99L86 -93Z","#222d34",9);
  cut(node,"M107 -104Q44 -104 26 -155Q31 -106 89 -91Q104 -88 107 -104Z","#f1d197",13);
  cut(node,"M114 -83Q120 -88 124 -82Q119 -77 114 -83 M132 -69L144 -74L146 -71L133 -65Z","#ebbe77",16);
  cut(node,"M-60 -113L38 -120L27 -70L-47 -62Z","#86392a",10);
  cut(node,"M-48 -75L28 -82L27 -78L-47 -71Z","#f6bf64",13);
  master(group(node,-13,-99,14,.88),cut);
  return { legs, tail };
}

export function building(node: Group, cut: Cut, tower: boolean) {
  const roof = (y: number, s: number) => {
    const base = group(node,0,y,12,s);
    cut(base,"M-240 -23Q-171 -3 -106 -80L-114 -92Q0 -79 114 -92L107 -80Q166 -7 240 -23L210 4Q0 26 -210 4Z","#203f4b");
    cut(base,"M-240 -23Q-144 3 0 -4Q156 1 240 -23L221 -11Q0 25 -221 -11Z M-112 -89Q0 -80 112 -89L106 -83Q0 -73 -106 -83Z","#e6ae62",4);
    let tiles = "";
    for(let i=-12;i<=12;i++) tiles += `M${i*8} -77L${i*15} -9L${i*15+2} -9Z `;
    cut(base,tiles,"#57787a",3,0);
  };
  cut(node,"M-179 0L-169 -176H169L179 0H86L83 -87C83 -165 -83 -165 -83 -87L-86 0Z",tower?"#a74d30":"#61392e");
  cut(node,"M-197 -165H197V-150H-197Z M-187 -9H-79V4H-187Z M79 -9H187V4H79Z","#df9952",5);
  roof(-174,1);
  if(tower) {
    cut(node,"M-126 -202V-277H126V-202Z","#b54b29",-5);
    for(let i=-2;i<=2;i++) cut(group(node,i*44,-242),"M-17 -22H17V18H-17Z","#493836");
    roof(-273,.78);
    const guard = group(node,100,-2,20,.86);
    cut(guard,"M-29 0L-21 -71L-42 -59L-67 -98L-54 -105L-36 -89L-12 -110H15L33 -42L23 -39L30 0Z","#2e4142");
    cut(guard,"M-19 -112V-133H8V-105Z M-67 -98L-72 -119L-65 -127L-56 -104Z","#efb176",4);
    cut(guard,"M-31 -132L-6 -155L25 -131Z M-22 -63L23 -66L25 -58L-24 -56Z","#ce552e",8);
  } else {
    cut(node,"M-158 -147H158V0H-158Z","#492e27",4);
    for(let i=0;i<3;i++) {
      const shelf=group(node,0,-108+i*44,8);
      cut(shelf,"M-156 0H156V6H-156Z","#c37a46");
      let slips="",ties="";
      for(let j=-7;j<=7;j++){
        const x=j*20;
        slips+=`M${x-8} -2v-${24+(j*j+i*3)%10}q8 -4 16 0V-2Z `;
        ties+=`M${x-8} -12h16v4h-16Z `;
      }
      cut(shelf,slips,"#e9b66a",4);
      cut(shelf,ties,"#90462b",7,0);
    }
    master(group(node,42,15,28,1.12),cut);
  }
}
