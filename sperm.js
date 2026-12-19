/* Zoomable, layered sperm anatomy explorer. Needs data.js */
(function(){
const $=s=>document.querySelector(s);
const lerp=(a,b,x)=>a+(b-a)*x;
const ease=x=>x*x*(3-2*x);
let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};

/* x-ranges along the sperm (schematic units); centre line y = 200 */
const X={head0:70,head1:292,neck1:335,mid1:560,ann1:566,prin1:1150,end1:1285};
const CY=200;
function hh(x){            // half-height of the tail outline
  if(x<X.head1) return 0;
  if(x<X.neck1) return lerp(20,17,(x-X.head1)/(X.neck1-X.head1));
  if(x<X.mid1)  return 38;
  if(x<X.ann1)  return 42;
  if(x<X.prin1) return lerp(28,17,(x-X.ann1)/(X.prin1-X.ann1));
  return lerp(15,3,(x-X.prin1)/(X.end1-X.prin1));
}
const HEAD='M70 200 C70 150 130 135 200 135 C255 135 292 165 292 200 C292 235 255 265 200 265 C130 265 70 250 70 200 Z';
const ACRO='M70 200 C70 150 130 135 175 136 C150 165 142 235 175 264 C130 265 70 250 70 200 Z';

function tailOutline(){
  const top=[],bot=[];
  for(let x=X.head1-6;x<=X.end1;x+=5){const h=hh(Math.max(x,X.head1));top.push([x,CY-h]);bot.push([x,CY+h]);}
  return 'M'+top.map(p=>p.join(' ')).join(' L')+' L'+bot.reverse().map(p=>p.join(' ')).join(' L')+' Z';
}

/* ---------- build the (static) sperm drawing ---------- */
function build(){
  seed=11;
  let o=`<defs><clipPath id="headClip"><path d="${HEAD}"/></clipPath>
    <clipPath id="nucClip"><ellipse cx="208" cy="200" rx="84" ry="52"/></clipPath></defs>`;

  // membrane layer: outlines, perinuclear theca
  o+=`<g class="layer" data-layer="membrane">
    <path d="${tailOutline()}" fill="#16243a" stroke="#cbd5e1" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="${HEAD}" fill="#16243a" stroke="#cbd5e1" stroke-width="2.6"/>
    <g class="part" data-part="pt"><ellipse cx="210" cy="200" rx="90" ry="58" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 4"/></g>
  </g>`;

  // DNA layer: nucleus, toroids, retained histones
  let dna=`<ellipse cx="208" cy="200" rx="84" ry="52" fill="#08203a" stroke="#38bdf8" stroke-opacity=".5"/>`;
  for(let gx=132;gx<=288;gx+=17) for(let gy=158;gy<=244;gy+=14){
    const x=gx+(rnd()-.5)*6+((gy/14|0)%2?8:0), y=gy+(rnd()-.5)*4;
    if(((x-208)/80)**2+((y-200)/48)**2>1) continue;
    dna+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.6" ry="4.6" fill="#0e3a52" stroke="#67e8f9" stroke-width="1.5"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.2" ry="1.4" fill="#08203a"/>`;
  }
  let hist='';
  for(let i=0;i<9;i++){const a=rnd()*6.28, r=.78+rnd()*.15; hist+=`<circle cx="${(208+Math.cos(a)*82*r).toFixed(1)}" cy="${(200+Math.sin(a)*50*r).toFixed(1)}" r="4" fill="#fbbf24" stroke="#78350f"/>`;}
  o+=`<g class="layer" data-layer="dna"><g class="part" data-part="dna">${dna}</g><g class="part" data-part="histones">${hist}</g></g>`;

  // RNA squiggles (in the head's perinuclear rim, neck and midpiece cytoplasm)
  const sq=(x,y,r)=>`<path d="M0 0 q3 -5 6 0 t6 0 t6 0 t6 0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>`;
  let rna='';
  for(let i=0;i<14;i++){const a=rnd()*6.28; rna+=sq(208+Math.cos(a)*92,200+Math.sin(a)*56,rnd()*180);}
  for(let i=0;i<5;i++) rna+=sq(150+rnd()*100,185+rnd()*30,rnd()*180);
  for(let i=0;i<4;i++) rna+=sq(296+rnd()*30,191+rnd()*18,rnd()*60);
  o+=`<g class="layer" data-layer="rna"><g class="part" data-part="rna">${rna}</g></g>`;

  // axoneme + ODF (whole tail, drawn under mitochondria / fibrous sheath)
  let odfTop=[],odfBot=[];
  for(let x=X.neck1;x<=X.prin1;x+=10){const h=Math.min(11,hh(x)*.42);odfTop.push(`${x} ${CY-h}`);odfBot.push(`${x} ${CY+h}`);}
  odfBot.reverse();
  let axo=`<g class="part" data-part="odf"><path d="M${odfTop.join(' L')} L${odfBot.join(' L')} Z" fill="#64748b" fill-opacity=".7" stroke="#94a3b8" stroke-width=".8"/></g>`;
  axo+=`<g class="part" data-part="axo">`;
  for(const dy of[-3.5,0,3.5]) axo+=`<path d="M${X.neck1-18} ${CY+dy} L${X.end1-6} ${CY+dy*(1-0)}" stroke="#e2e8f0" stroke-width="1.7" stroke-dasharray="${dy===0?'':'1 0'}"/>`;
  axo+=`</g>`;
  o+=`<g class="layer" data-layer="axo">${axo}</g>`;

  // mitochondrial helix
  let mito='';
  for(let i=0;i<22;i++){
    const cx=X.neck1+8+i*10;
    mito+=`<g transform="rotate(-18 ${cx} ${CY})"><ellipse cx="${cx}" cy="${CY}" rx="4.4" ry="33" fill="#fb923c" fill-opacity=".82" stroke="#7c2d12" stroke-width="1"/>
      <path d="M${cx-2.5} ${CY-18} L${cx+2.5} ${CY-14} M${cx-2.5} ${CY-4} L${cx+2.5} ${CY} M${cx-2.5} ${CY+10} L${cx+2.5} ${CY+14}" stroke="#7c2d12" stroke-width=".9" opacity=".7"/></g>`;
  }
  o+=`<g class="layer" data-layer="mito"><g class="part" data-part="mito">${mito}</g></g>`;

  // fibrous sheath + annulus
  let fs=`<g class="part" data-part="fs">`;
  for(let x=X.ann1+8;x<X.prin1;x+=9){const h=hh(x)*.9;fs+=`<path d="M${x} ${CY-h} Q${x+3} ${CY} ${x} ${CY+h}" fill="none" stroke="#a78bfa" stroke-width="1.5" opacity=".85"/>`;}
  for(const s of[-1,1]){let d='';for(let x=X.ann1;x<=X.prin1;x+=20) d+=(d?' L':'M')+`${x} ${CY+s*hh(x)*.86}`;fs+=`<path d="${d}" fill="none" stroke="#a78bfa" stroke-width="3.4" stroke-linecap="round"/>`;}
  fs+=`</g><g class="part" data-part="annulus"><rect x="${X.mid1-1}" y="${CY-45}" width="9" height="90" rx="3" fill="#fda4af" stroke="#9f1239"/></g>`;
  o+=`<g class="layer" data-layer="fs">${fs}</g>`;

  // acrosome
  o+=`<g class="layer" data-layer="acrosome"><g class="part" data-part="acrosome" clip-path="url(#headClip)">
      <path d="${ACRO}" fill="#fde68a" fill-opacity=".9" stroke="#b45309" stroke-width="1.6"/>
      <path d="M172 140 C146 170 146 230 172 262" fill="none" stroke="#b45309" stroke-width="2.4"/>
      <circle cx="105" cy="190" r="3" fill="#b45309" opacity=".5"/><circle cx="118" cy="212" r="3" fill="#b45309" opacity=".5"/><circle cx="96" cy="208" r="2.4" fill="#b45309" opacity=".5"/><circle cx="125" cy="176" r="2.6" fill="#b45309" opacity=".5"/>
    </g></g>`;

  // neck: connecting piece, centrioles
  let neck=`<path d="M292 182 Q300 176 308 182 L308 218 Q300 224 292 218 Z" fill="#5b2a6b" stroke="#f0abfc" stroke-width="1.4"/>`;
  for(let i=0;i<4;i++) neck+=`<rect x="${310+i*6}" y="${CY-16+i}" width="4.5" height="${32-2*i}" rx="1.5" fill="#7c3a8f" stroke="#f0abfc" stroke-width=".7"/>`;
  neck+=`<g><rect x="299" y="184" width="9" height="32" rx="2" fill="#f0abfc" stroke="#701a75"/>${[0,1,2,3,4,5].map(i=>`<line x1="299" y1="${189+i*5}" x2="308" y2="${189+i*5}" stroke="#701a75" stroke-width=".8"/>`).join('')}</g>`;
  neck+=`<rect x="316" y="${CY-4.5}" width="22" height="9" rx="2" fill="#f0abfc" stroke="#701a75"/>`;
  o+=`<g class="layer" data-layer="centriole"><g class="part" data-part="centrioles">${neck}</g></g>`;
  return o;
}

/* ---------- cross sections (inset) ---------- */
function xsec(kind){
  const C=100, ring=(n,r,f,start=-90)=>{let s='';for(let i=0;i<n;i++){const a=(start+i*360/n)*Math.PI/180;s+=f(C+r*Math.cos(a),C+r*Math.sin(a),start+i*360/n,i);}return s;};
  let o='';
  const axoneme=(r)=>ring(9,r,(x,y,a)=>`<g transform="rotate(${a+90} ${x} ${y})"><circle cx="${x}" cy="${y}" r="3.6" fill="#e2e8f0"/><circle cx="${x}" cy="${y-3.8}" r="2.7" fill="#cbd5e1"/></g>`)
    +`<circle cx="${C-3.6}" cy="${C}" r="2.3" fill="#e2e8f0"/><circle cx="${C+3.6}" cy="${C}" r="2.3" fill="#e2e8f0"/><circle cx="${C}" cy="${C}" r="${r-1.5}" fill="none" stroke="#e2e8f0" stroke-opacity=".25" stroke-dasharray="1 3"/>`;
  if(kind==='head'){
    // protamine-DNA toroid close-up
    o+=`<ellipse cx="100" cy="100" rx="78" ry="58" fill="#0e3a52" stroke="#67e8f9" stroke-width="3"/>`;
    for(let i=0;i<9;i++) o+=`<ellipse cx="100" cy="100" rx="${70-i*6.2}" ry="${50-i*4.4}" fill="none" stroke="#67e8f9" stroke-opacity="${.9-i*.07}" stroke-width="2"/>`;
    o+=`<ellipse cx="100" cy="100" rx="18" ry="8" fill="#08203a"/>`;
    return o+`<text x="100" y="192" text-anchor="middle" style="fill:#67e8f9;font-size:12px">protamine–DNA toroid (~50 kb)</text>`;
  }
  if(kind==='mid'){
    o+=`<circle cx="100" cy="100" r="86" fill="#16243a" stroke="#cbd5e1" stroke-width="3"/>`;
    o+=ring(12,64,(x,y,a)=>`<g transform="rotate(${a+90} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="16" ry="10" fill="#fb923c" stroke="#7c2d12"/><path d="M${x-8} ${y} h16 M${x-6} ${y-4} h12 M${x-6} ${y+4} h12" stroke="#7c2d12" stroke-width=".8" opacity=".7"/></g>`,-90+15);
    o+=ring(9,36,(x,y)=>`<circle cx="${x}" cy="${y}" r="7.5" fill="#64748b" stroke="#94a3b8"/>`);
    return o+axoneme(21);
  }
  if(kind==='principal'){
    o+=`<circle cx="100" cy="100" r="76" fill="#16243a" stroke="#cbd5e1" stroke-width="3"/>`;
    o+=`<circle cx="100" cy="100" r="64" fill="none" stroke="#a78bfa" stroke-width="5"/>`;
    for(const a of[-10,170]){const r=a*Math.PI/180;o+=`<ellipse cx="${100+64*Math.cos(r)}" cy="${100+64*Math.sin(r)}" rx="11" ry="9" fill="#a78bfa" stroke="#4c1d95"/>`;}
    o+=ring(9,36,(x,y,a,i)=>(i===2||i===7)?'':`<circle cx="${x}" cy="${y}" r="7.5" fill="#64748b" stroke="#94a3b8"/>`);
    return o+axoneme(21);
  }
  o+=`<circle cx="100" cy="100" r="46" fill="#16243a" stroke="#cbd5e1" stroke-width="3"/>`;
  return o+axoneme(21);
}
const XS_LABEL={head:'DNA packing: protamine toroid',mid:'Midpiece cross-section',principal:'Principal piece cross-section',end:'End piece cross-section'};

/* ---------- viewBox zoom ---------- */
const svg=$('#spermSvg');
const VB={whole:[0,30,1300,500],head:[-5,100,400,154],neck:[250,168,170,65],mid:[315,144,290,111],principal:[550,108,480,185],end:[1040,150,260,100]};
let cur=VB.whole.slice(), anim=null, region='whole', focus=null;
function setVB(v){svg.setAttribute('viewBox',v.map(n=>n.toFixed(1)).join(' '));}
function zoomTo(name){
  const from=cur.slice(), to=VB[name], t0=performance.now();
  cancelAnimationFrame(anim);
  const step=now=>{
    const k=ease(Math.min(1,(now-t0)/750));
    cur=from.map((f,i)=>lerp(f,to[i],k)); setVB(cur);
    if(k<1) anim=requestAnimationFrame(step);
  };
  anim=requestAnimationFrame(step);
}

/* ---------- panel ---------- */
function select(name){
  region=name; focus=null;
  const R=REGIONS[name]; zoomTo(name);
  document.querySelectorAll('.rbar button').forEach(b=>b.classList.toggle('on',b.dataset.r===name));
  $('#rTitle').textContent=R.name; $('#rSize').textContent=R.size; $('#rText').textContent=R.text;
  $('#plist').innerHTML=R.parts.map(id=>`<li data-p="${id}"><i style="background:${PARTS[id].col}"></i><b>${PARTS[id].name}</b></li>`).join('');
  const hasXs=XS_LABEL[name];
  $('#xs').style.display=hasXs?'block':'none';
  if(hasXs){$('#xsSvg').innerHTML=xsec(name);$('#xsLabel').textContent=XS_LABEL[name];}
  applyFocus();
  $('#hover').textContent='Hover a structure on the sperm, or click it in the list.';
}
function applyFocus(){
  svg.querySelectorAll('.part').forEach(p=>p.classList.toggle('dim',!!focus&&p.dataset.part!==focus));
  document.querySelectorAll('#plist li').forEach(l=>l.classList.toggle('on',l.dataset.p===focus));
}
function showPart(id){
  const P=PARTS[id]; if(!P) return;
  $('#hover').innerHTML=`<b style="color:${P.col}">${P.name}</b>: ${P.text}`+(window.geneHTML?geneHTML(id,false):'');
}
function regionAtX(x){return x<X.head1?'head':x<X.neck1?'neck':x<X.ann1?'mid':x<X.prin1?'principal':'end';}

/* ---------- wire up ---------- */
svg.innerHTML=build();
svg.addEventListener('pointerover',e=>{const p=e.target.closest('.part');if(p)showPart(p.dataset.part);});
svg.addEventListener('click',e=>{
  const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
  const q=pt.matrixTransform(svg.getScreenCTM().inverse());
  const r=regionAtX(q.x);
  if(r!==region||region==='whole') select(r);
  const p=e.target.closest('.part'); if(p){focus=p.dataset.part;applyFocus();showPart(focus);}
});
$('#plist').addEventListener('click',e=>{
  const li=e.target.closest('li'); if(!li) return;
  focus=focus===li.dataset.p?null:li.dataset.p; applyFocus(); if(focus) showPart(focus);
});
document.querySelectorAll('.rbar button').forEach(b=>b.onclick=()=>select(b.dataset.r));
document.querySelectorAll('#layers input').forEach(cb=>cb.onchange=()=>
  svg.querySelectorAll(`.layer[data-layer="${cb.dataset.l}"]`).forEach(g=>g.classList.toggle('off',!cb.checked)));
setVB(cur);
select('whole');
window.spermSelect=select;   // so other scripts can jump here
})();
