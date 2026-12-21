/* Penny Quest v14: hero species, more visible outfits, detective, campus backdrop, TP'd house */
Object.assign(HERO_FUR.grizzly,{
 panda:{n:'Panda',c:['#f4f3ee','#1d1d22','#1d1d22','#ffffff'],p:90,sp:'panda'},
 koala:{n:'Koala',c:['#9aa1ab','#7c838e','#5d636c','#e8ebef'],p:90,sp:'koala'},
 sloth:{n:'Sloth bear',c:['#2a2426','#1a1617','#111','#d8c8b0'],p:90,sp:'sloth'}});
Object.assign(HERO_FUR.bull,{
 longhorn:{n:'Texas longhorn',c:['#c9763a','#a85a26','#6a3a1a','#f4e6d4'],p:90,sp:'longhorn'},
 bison:{n:'Bison',c:['#5a3a24','#3f2716','#2a1a0e','#a8805a'],p:90,sp:'bison'},
 highland:{n:'Highland cow',c:['#d9884a','#b86a30','#8a4a1e','#f6d2a8'],p:90,sp:'highland'},
 buffalo:{n:'Water buffalo',c:['#5f6670','#454b54','#2e333a','#a8aeb6'],p:90,sp:'buffalo'}});
ART.hero=function(kind,e='ok',hat=null,fur=null,outfit=null){const P=HERO_FUR[kind],fk=P[fur]?fur:Object.keys(P)[0],F=P[fk].c,sp=P[fk].sp||'',O=OUTFIT_ART[outfit]||{},up=e==='happy'||e==='wow';
  const armC=sp==='panda'?F[1]:F[0],legC=F[2];
  let ears;
  if(kind==='bull'){const horn=sp==='longhorn'?`<path d="M80 70 q-40 -6 -76 -34 q34 30 70 42z" fill="#fff4dc" stroke="#e8d6b0" stroke-width="3"/><path d="M160 70 q40 -6 76 -34 q-34 30 -70 42z" fill="#fff4dc" stroke="#e8d6b0" stroke-width="3"/>`
     :sp==='buffalo'?`<path d="M80 66 q-44 -4 -50 28 q-2 12 10 14 q-2 -24 44 -30z" fill="#4a4f58"/><path d="M160 66 q44 -4 50 28 q2 12 -10 14 q2 -24 -44 -30z" fill="#4a4f58"/>`
     :sp==='bison'?`<path d="M76 68 q-16 -6 -18 -24 q12 6 24 18z" fill="#2a2a2a"/><path d="M164 68 q16 -6 18 -24 q-12 6 -24 18z" fill="#2a2a2a"/>`
     :`<path d="M74 70 q-22 -10 -26 -34 q16 6 34 24z" fill="#fff4dc" stroke="#e8d6b0" stroke-width="3"/><path d="M166 70 q22 -10 26 -34 q-16 6 -34 24z" fill="#fff4dc" stroke="#e8d6b0" stroke-width="3"/>`;
   ears=horn+`<ellipse cx="44" cy="102" rx="20" ry="10" fill="${F[1]}" transform="rotate(-20 44 102)"/><ellipse cx="196" cy="102" rx="20" ry="10" fill="${F[1]}" transform="rotate(20 196 102)"/>`}
  else if(sp==='koala')ears=`<circle cx="52" cy="74" r="34" fill="${F[0]}"/><circle cx="52" cy="74" r="20" fill="#f4f6f8"/><circle cx="188" cy="74" r="34" fill="${F[0]}"/><circle cx="188" cy="74" r="20" fill="#f4f6f8"/>`;
  else{const ec=sp==='panda'?F[1]:F[0];ears=`<circle cx="62" cy="70" r="22" fill="${ec}"/><circle cx="62" cy="70" r="11" fill="${sp==='panda'?'#3a3a40':F[3]}"/><circle cx="178" cy="70" r="22" fill="${ec}"/><circle cx="178" cy="70" r="11" fill="${sp==='panda'?'#3a3a40':F[3]}"/>`}
  if(sp==='sloth')ears=ears.replace(/r="22"/g,'r="18"');
  let face;
  if(kind==='bull')face=`<ellipse cx="120" cy="146" rx="40" ry="26" fill="${F[3]}"/><ellipse cx="106" cy="144" rx="6" ry="7" fill="#7a3d2a"/><ellipse cx="134" cy="144" rx="6" ry="7" fill="#7a3d2a"/><circle cx="120" cy="166" r="9" fill="none" stroke="#ffc21a" stroke-width="5"/>`;
  else if(sp==='koala')face=`<ellipse cx="120" cy="134" rx="18" ry="24" fill="#2b2b30"/><ellipse cx="114" cy="124" rx="5" ry="3" fill="#fff" opacity=".5"/>`;
  else if(sp==='sloth')face=`<ellipse cx="120" cy="144" rx="28" ry="26" fill="${F[3]}"/><ellipse cx="120" cy="134" rx="12" ry="8" fill="#2b1a14"/>`;
  else face=`<ellipse cx="120" cy="140" rx="30" ry="22" fill="${F[3]}"/><ellipse cx="120" cy="132" rx="11" ry="8" fill="#2b1a14"/><ellipse cx="116" cy="129" rx="4" ry="2" fill="#fff" opacity=".7"/>`;
  const extra=sp==='panda'?`<ellipse cx="92" cy="108" rx="17" ry="21" fill="#1d1d22" transform="rotate(-20 92 108)"/><ellipse cx="148" cy="108" rx="17" ry="21" fill="#1d1d22" transform="rotate(20 148 108)"/>`
   :sp==='sloth'?`<path d="M60 70 q20 -40 60 -36 q40 -4 60 36 q-16 -14 -30 -10 q-14 -16 -30 -6 q-16 -10 -30 6 q-14 -4 -30 10z" fill="#1a1617"/>`
   :sp==='bison'?`<path d="M44 96 q0 -70 76 -70 q76 0 76 70 q-14 -20 -30 -18 q-10 -22 -46 -20 q-36 -2 -46 20 q-16 -2 -30 18z" fill="#2e1c10"/>`
   :sp==='highland'?`<path d="M58 110 q-6 -60 62 -62 q68 2 62 62 q-12 -12 -20 -4 q-6 -16 -16 -6 q-8 -14 -26 -2 q-18 -12 -26 2 q-10 -10 -16 6 q-8 -8 -20 4z" fill="${F[1]}"/>`:'';
  const chest=sp==='sloth'?`<path d="M96 176 l24 22 24 -22 l-6 0 -18 14 -18 -14z" fill="#f4ead8"/>`:sp==='bison'?`<path d="M100 168 q20 30 40 0 q-4 22 -20 30 q-16 -8 -20 -30z" fill="#2e1c10"/>`:'';
  const eyesY=sp==='highland'?112:106;
  return`<defs><clipPath id="heroBody"><ellipse cx="120" cy="140" rx="86" ry="80"/></clipPath></defs><ellipse cx="120" cy="226" rx="70" ry="9" fill="#000" opacity=".12"/>${O.b||''}${ears}
  <ellipse cx="34" cy="150" rx="14" ry="22" fill="${armC}" transform="rotate(${up?-55:-20} 34 150)"/><ellipse cx="206" cy="150" rx="14" ry="22" fill="${armC}" transform="rotate(${up?55:20} 206 150)"/>
  <ellipse cx="120" cy="140" rx="86" ry="80" fill="${F[0]}"/><ellipse cx="120" cy="156" rx="64" ry="54" fill="${F[3]}" opacity=".35"/><ellipse cx="88" cy="96" rx="22" ry="11" fill="#fff" opacity=".22" transform="rotate(-25 88 96)"/>
  ${O.f?`<g clip-path="url(#heroBody)"><g transform="translate(0 -24)">${O.f}</g></g>`:''}${O.u||''}${chest}
  <ellipse cx="96" cy="202" rx="22" ry="12" fill="${legC}"/><ellipse cx="144" cy="202" rx="22" ry="12" fill="${legC}"/>
  ${extra}<circle cx="74" cy="128" r="10" fill="#ff7a8a" opacity="${e==='happy'?.55:.35}"/><circle cx="166" cy="128" r="10" fill="#ff7a8a" opacity="${e==='happy'?.55:.35}"/>
  ${sp==='panda'?eyesFor(e,94,146,eyesY,10).replace(/fill="#2b1a14"|fill="#1d2230"|fill="#222"/g,'fill="#fff"'):eyesFor(e,94,146,eyesY,10)}${face}${kind==='bull'?mouthFor(e,120,154,9).replace(/stroke-width="5"/g,'stroke-width="4"'):mouthFor(e,120,sp==='koala'?166:150,9)}${HAT_ART[hat]||''}`};
/* Inspector Sherlock Bones (basset hound detective) */
CAST.bones={n:'Inspector Sherlock Bones',b:'#c99a6a',d:'#8a6640',k:'#f2e0c4',nose:'snout',nc:'#5a3a22',face:'#f2e0c4',
 back:'<ellipse cx="58" cy="118" rx="20" ry="48" fill="#7a5230" transform="rotate(14 58 118)"/><ellipse cx="182" cy="118" rx="20" ry="48" fill="#7a5230" transform="rotate(-14 182 118)"/>',
 head:'<path d="M60 64 q60 -54 120 0 q-8 6 -60 4 q-52 2 -60 -4z" fill="#a88a5a"/><path d="M70 58 l-14 -10 M170 58 l14 -10" stroke="#a88a5a" stroke-width="8" stroke-linecap="round"/><path d="M80 52 q40 -16 80 0" stroke="#7a6640" stroke-width="3" fill="none"/>',
 body:'<path d="M64 150 q56 26 112 0 l6 64 q-62 22 -124 0z" fill="#8a7a5a"/><path d="M64 160 q56 18 112 0 l-6 20 q-50 14 -100 0z" fill="#a8946a"/>',
 front:'<circle cx="190" cy="140" r="20" fill="#cfeaff" opacity=".6" stroke="#6b4a20" stroke-width="5"/><path d="M178 156 l-18 26" stroke="#6b4a20" stroke-width="7" stroke-linecap="round"/><path d="M96 172 h16 q4 10 -8 12" stroke="#4a2e16" stroke-width="5" fill="none"/>'};
NAMES.bones='Inspector Sherlock Bones';ART.bones=(e='ok')=>critter(CAST.bones,e);
/* Tree U campus backdrop */
BG.campus=w=>{const{sh,sr,rnd,cloud,sun,tree,bld,palm,tile}=SK;sr(71);return sun(w*.82,60,22,'#fff6c8')+tile(w,700,x=>cloud(x+200,54,1.1,.9))+
 tile(w,900,(x,i)=>`<path d="M${x+40} 300 V160 h220 V300z" fill="#e8d3a6"/><path d="M${x+30} 160 h240 l-20 -24 h-200z" fill="#b23a2a"/>${[0,1,2,3,4,5].map(j=>`<path d="M${x+52+j*36} 300 V230 q14 -24 28 0 V300z" fill="#c9b07a"/><path d="M${x+56+j*36} 296 V236 q10 -18 20 0 V296z" fill="#6a4a2a" opacity=".5"/>`).join('')}${[0,1,2,3,4,5].map(j=>`<rect x="${x+56+j*36}" y="176" width="16" height="24" rx="8" fill="#8aa0bf"/>`).join('')}
 <g transform="translate(${x+380} 0)"><rect x="0" y="70" width="60" height="230" fill="#e8d3a6"/><rect x="48" y="70" width="12" height="230" fill="#cdb488"/><path d="M-6 70 h72 l-36 -40z" fill="#b23a2a"/><rect x="14" y="96" width="32" height="32" rx="16" fill="#fffbe8" stroke="#6a4a2a" stroke-width="3"/><path d="M30 112 v-10 M30 112 h8" stroke="#333" stroke-width="2.5"/>${[0,1,2,3].map(r=>`<rect x="20" y="${146+r*34}" width="20" height="20" rx="10" fill="#8aa0bf"/>`).join('')}<path d="M30 30 v-18" stroke="#b23a2a" stroke-width="4"/><path d="M30 12 l14 6 -14 6z" fill="#c8102e"/></g>
 <path d="M${x+480} 300 V190 h200 V300z" fill="#f0e0b8"/><path d="M${x+470} 190 h220 l-16 -20 h-188z" fill="#b23a2a"/>${[0,1,2,3,4].map(j=>`<rect x="${x+494+j*38}" y="206" width="20" height="30" fill="#8aa0bf"/><rect x="${x+494+j*38}" y="250" width="20" height="30" fill="#8aa0bf"/>`).join('')}
 ${[x+300,x+760,x+840].map((tx,k)=>`<rect x="${tx-6}" y="${200}" width="12" height="100" fill="#6a3a1e"/><path d="M${tx} ${80+k*10} l40 70 h-22 l34 56 h-104 l34 -56 h-22z" fill="${k%2?'#2f7a4a':'#256b3e'}"/>`).join('')}`)+`<path d="M0 278 h${w}" stroke="#d8c8a0" stroke-width="10"/>`};
SKY.campus='linear-gradient(#5aaaf0 0%,#a8d8ff 55%,#f2f8ea 100%)';GROUND.campus='#7cbf6a';
/* house pranks overlay (TP + joke signs), drawn in 120 box */
const PRANK=`<g><path d="M8 14 q14 18 4 40 q-8 14 6 30" stroke="#fff" stroke-width="4" fill="none"/><path d="M30 4 q10 24 0 50" stroke="#fff" stroke-width="4" fill="none"/><path d="M90 10 q-12 20 0 44 q10 16 -4 36" stroke="#fff" stroke-width="4" fill="none"/><path d="M110 18 q-6 20 4 34" stroke="#fff" stroke-width="4" fill="none"/><path d="M20 30 q40 -20 84 4" stroke="#fff" stroke-width="3" fill="none"/><rect x="-6" y="88" width="30" height="20" rx="2" fill="#fff" stroke="#e5484d" stroke-width="2"/><text x="9" y="96" font-size="6" text-anchor="middle" fill="#e5484d" font-weight="900">FOR</text><text x="9" y="104" font-size="6" text-anchor="middle" fill="#e5484d" font-weight="900">SALE</text><path d="M9 108 v12" stroke="#8a5a33" stroke-width="3"/><rect x="96" y="90" width="30" height="20" rx="2" fill="#fff" stroke="#1f3f8a" stroke-width="2"/><text x="111" y="98" font-size="5" text-anchor="middle" fill="#1f3f8a" font-weight="900">GO</text><text x="111" y="105" font-size="5" text-anchor="middle" fill="#1f3f8a" font-weight="900">BEARS</text><path d="M111 110 v12" stroke="#8a5a33" stroke-width="3"/></g>`;
