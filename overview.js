/* Zoom-out overview: testis -> tubule cross-section -> wall slice (like a textbook figure). Hover for definitions. Needs data.js */
(function(){
const svg=document.getElementById('ovSvg');
let seed=5; const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const f=n=>n.toFixed(1), rad=d=>d*Math.PI/180;
const col=id=>STAGES.find(s=>s.id===id).col;

/* ---------- panel 1: testis, side view cut open (original drawing, textbook style) ---------- */
const T0={x:380,y:50,k:1.1};                       // where the drawing sits in the svg
const G=(x,y)=>[T0.x+T0.k*x, T0.y+T0.k*y];         // local -> svg coordinates
const RED='#e0615f', REDD='#b94444', RETE=[262,330];
function lobule(theta,len,W){
  const dx=Math.cos(rad(theta)), dy=Math.sin(rad(theta)), nx=-dy, ny=dx;
  const sx=RETE[0]+dx*26, sy=RETE[1]+dy*26, N=26, wv=s=>{const base=W*(.2+.8*Math.min(1,s/.55)); const e=s>.9?Math.sqrt(Math.max(0,1-((s-.9)/.1)**2)):1; return base*e;};
  const L=[],R=[]; let coil='';
  for(let i=0;i<=N;i++){const sN=i/N, w=wv(sN)+(i>0&&i<N?(rnd()-.5)*3:0), cx=sx+dx*len*sN, cy=sy+dy*len*sN;
    L.push([cx+nx*w,cy+ny*w]); R.push([cx-nx*w,cy-ny*w]);}
  for(let j=-2;j<=2;j++){let d=''; for(let i=1;i<N-1;i++){const sN=i/N, w=wv(sN), off=j*.36*w+2.2*Math.sin(sN*46+j*1.7);
    d+=(d?' L':'M')+f(sx+dx*len*sN+nx*off)+' '+f(sy+dy*len*sN+ny*off);} coil+=`<path d="${d}" fill="none" stroke="${REDD}" stroke-width="1.3" opacity=".75"/>`;}
  const path='M'+L.concat(R.reverse()).map(p=>f(p[0])+' '+f(p[1])).join(' L')+' Z';
  return {body:`<path d="${path}" fill="${RED}" stroke="${REDD}" stroke-width="1.4" stroke-linejoin="round"/>${coil}`,
          straight:`<line x1="${f(RETE[0]+dx*9)}" y1="${f(RETE[1]+dy*9)}" x2="${f(sx+dx*4)}" y2="${f(sy+dy*4)}" stroke="${RED}" stroke-width="5.5" stroke-linecap="round"/>`,
          mid:[sx+dx*len*.55, sy+dy*len*.55], near:[RETE[0]+dx*17, RETE[1]+dy*17]};
}
function testis(){
  const SAC='M118 12 C100 12 98 55 110 95 C118 120 100 145 72 180 C28 240 12 350 36 435 C58 505 125 545 205 540 C280 536 345 520 368 470 C384 420 380 330 366 250 C355 195 330 160 290 146 C250 132 200 140 170 128 C142 118 150 90 142 60 C136 30 138 12 118 12 Z';
  const BODY='M165 160 C255 160 305 255 298 360 C291 462 222 510 150 500 C80 490 48 405 50 320 C53 228 100 160 165 160 Z';
  let o='';
  o+=`<path data-gloss="vaginalis" d="${SAC}" fill="#b3b3ea" stroke="#9c9ce0" stroke-width="2"/>`;
  o+=`<path data-gloss="vaginalis" d="${BODY}" fill="none" stroke="#a3a2de" stroke-width="30" stroke-linejoin="round"/>`;
  o+=`<path data-gloss="testis" d="${BODY}" fill="#cbdbe5"/>`;
  // vas deferens runs behind the epididymis head
  o+=`<path data-gloss="vas" d="M148 -12 C150 50 175 100 270 165" fill="none" stroke="${REDD}" stroke-width="16" stroke-linecap="round"/>
      <path data-gloss="vas" d="M148 -12 C150 50 175 100 270 165" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>
      <ellipse data-gloss="vas" cx="148" cy="-12" rx="6.5" ry="3.2" fill="#a83a3a"/>`;
  // lobules fanning out from the rete testis
  const LB=[[236,120,17],[209,152,19],[183,162,20],[157,152,19],[131,140,18],[105,118,16]];
  const lobs=LB.map(a=>lobule(...a));
  o+=`<g data-gloss="straight">${lobs.map(l=>l.straight).join('')}</g>`;
  o+=`<g data-gloss="seminiferous">${lobs.map(l=>l.body).join('')}</g>`;
  // rete testis: red strip with small holes
  let holes=''; [[258,272,3,6],[266,292,4,7],[256,314,3,8],[268,336,4,7],[257,356,3,8],[266,378,4,7],[258,398,3,6]].forEach(([x,y,rx,ry])=>holes+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#cbdbe5"/>`);
  o+=`<g data-gloss="rete"><path d="M254 246 C268 244 272 270 270 300 C274 340 272 380 266 414 C256 420 250 400 252 360 C250 320 250 280 254 246 Z" fill="${RED}" stroke="${REDD}" stroke-width="1.4"/>${holes}</g>`;
  // capsule rim
  o+=`<path data-gloss="tunica" d="${BODY}" fill="none" stroke="#b2c6ce" stroke-width="7" stroke-linejoin="round"/>`;
  // efferent ductules to the epididymis head
  let eff=''; for(let k=0;k<5;k++) eff+=`<path d="M${255+k*3} 250 C${262+k*4} 215 ${284+k*9} 205 ${276+k*13} 172" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`;
  o+=`<g data-gloss="efferent">${eff}</g>`;
  // epididymis: head, body, tail (thick strokes with a dotted "coils" overlay)
  const epi=(g,d,w)=>`<g data-gloss="${g}"><path d="${d}" fill="none" stroke="${REDD}" stroke-width="${w+3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${REDD}" stroke-width="${w-7}" stroke-linecap="butt" stroke-dasharray="1.5 4.5" opacity=".8"/></g>`;
  o+=epi('epi_head','M268 165 C282 122 330 116 350 165',44);
  o+=epi('epi_body','M350 170 C358 230 362 330 352 420',26);
  o+=epi('epi_tail','M352 418 C354 470 335 498 296 500',34);
  // labels with leader lines, drawn in svg coordinates
  const lab=(txt,tx,ty,anchor,tgt,gl)=>{const [gx,gy]=G(...tgt), ex=anchor==='end'?tx+6:tx-6;
    return `<line x1="${f(ex)}" y1="${f(ty-4)}" x2="${f(gx)}" y2="${f(gy)}" stroke="#7b8ea6" stroke-width="1"/><text data-gloss="${gl}" x="${tx}" y="${ty}" text-anchor="${anchor}" style="font-size:13px;fill:#cbd5e1">${txt}</text>`;};
  const m=lobs[2].mid, n1=lobs[1].near;
  let L='';
  L+=lab('Tunica vaginalis',372,330,'end',[30,300],'vaginalis');
  L+=lab('Straight tubule',372,215,'end',n1,'straight');
  L+=lab('Seminiferous tubule',372,440,'end',m,'seminiferous');
  L+=lab('Capsule (tunica albuginea)',372,610,'end',[92,458],'tunica');
  const X=838;
  L+=lab('Vas deferens',X,105,'start',[150,48],'vas');
  L+=lab('Head of epididymis',X,190,'start',[307,131],'epi_head');
  L+=lab('Efferent ductules',X,262,'start',[282,205],'efferent');
  L+=lab('Rete testis',X,335,'start',[266,298],'rete');
  L+=lab('Body of epididymis',X,420,'start',[357,300],'epi_body');
  L+=lab('Tail of epididymis',X,585,'start',[339,478],'epi_tail');
  return {svg:`<g transform="translate(${T0.x} ${T0.y}) scale(${T0.k})">${o}</g>${L}`, hi:G(...m), hiLocal:m};
}

/* ---------- panel 2: cross-section of one tubule ---------- */
const C2={x:660,y:310,R:165};
function ring(n,r,off,fn){let s='';for(let i=0;i<n;i++){const a=rad(i*360/n+off+(rnd()-.5)*5), rr=r+(rnd()-.5)*5;s+=fn(C2.x+rr*Math.cos(a),C2.y+rr*Math.sin(a),a*180/Math.PI,i);}return s;}
function section(){
  const {x:cx,y:cy,R}=C2; let o='';
  o+=`<circle data-gloss="adluminal" cx="${cx}" cy="${cy}" r="${R}" fill="#0e1824"/>`;
  o+=`<circle data-gloss="basal" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#0e1824" stroke-width="1"/>`;
  // Sertoli cells: 8 radial pillars with nuclei
  let se='';
  for(let k=0;k<8;k++){
    const a=rad(k*45), b=rad(3.8), p=(r,d)=>`${f(cx+r*Math.cos(a+d))} ${f(cy+r*Math.sin(a+d))}`;
    se+=`<path d="M${p(R-2,-b)} L${p(80,-rad(1.5))} L${p(80,rad(1.5))} L${p(R-2,b)} Z" fill="#7c8aa0" fill-opacity=".22" stroke="#94a3b8" stroke-opacity=".4"/>
         <ellipse cx="${f(cx+(R-16)*Math.cos(a))}" cy="${f(cy+(R-16)*Math.sin(a))}" rx="12" ry="6.5" transform="rotate(${k*45+90} ${f(cx+(R-16)*Math.cos(a))} ${f(cy+(R-16)*Math.sin(a))})" fill="#7c8aa0" fill-opacity=".45" stroke="#94a3b8"/>`;
  }
  o+=`<g data-gloss="sertoli">${se}</g>`;
  // BTB + lumen
  o+=`<circle data-gloss="btb" cx="${cx}" cy="${cy}" r="136" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
      <circle data-gloss="btb" cx="${cx}" cy="${cy}" r="136" fill="none" stroke="#000" stroke-opacity="0" stroke-width="14"/>
      <circle data-gloss="lumen" cx="${cx}" cy="${cy}" r="58" fill="#070c13"/>`;
  // germ cells by layer
  o+=ring(16,151,11,(x,y)=>`<circle data-gloss="spermatogonium" cx="${f(x)}" cy="${f(y)}" r="7" fill="${col('sg')}" fill-opacity=".35" stroke="${col('sg')}" stroke-width="1.6"/>`);
  o+=ring(16,122,0,(x,y)=>`<g data-gloss="primary_spermatocyte"><circle cx="${f(x)}" cy="${f(y)}" r="11" fill="${col('psc')}" fill-opacity=".3" stroke="${col('psc')}" stroke-width="1.8"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#0b1220" fill-opacity=".7"/></g>`);
  o+=ring(34,94,0,(x,y)=>`<circle data-gloss="spermatid" cx="${f(x)}" cy="${f(y)}" r="5.5" fill="${col('rst')}" fill-opacity=".35" stroke="${col('rst')}" stroke-width="1.4"/>`);
  o+=ring(44,74,0,(x,y,deg)=>{
    const a=rad(deg), x2=cx+22*Math.cos(a)+(rnd()-.5)*10, y2=cy+22*Math.sin(a)+(rnd()-.5)*10;
    return `<g data-gloss="spermatozoon"><path d="M${f(x)} ${f(y)} Q${f((x+x2)/2+(rnd()-.5)*12)} ${f((y+y2)/2+(rnd()-.5)*12)} ${f(x2)} ${f(y2)}" fill="none" stroke="${col('spz')}" stroke-width="1.1" opacity=".8"/>
      <ellipse cx="${f(x)}" cy="${f(y)}" rx="4.6" ry="3" transform="rotate(${f(deg)} ${f(x)} ${f(y)})" fill="${col('spz')}" stroke="#ddd6fe" stroke-width=".6"/></g>`;});
  // basal lamina and peritubular myoid cells
  o+=`<circle data-gloss="lamina" cx="${cx}" cy="${cy}" r="${R+1}" fill="none" stroke="#cbd5e1" stroke-width="3.5"/>
      <circle data-gloss="myoid" cx="${cx}" cy="${cy}" r="${R+8}" fill="none" stroke="#7c8aa0" stroke-width="7" stroke-dasharray="26 3" stroke-linecap="round"/>`;
  // interstitium: Leydig clusters + a capillary
  [25,115,205,300].forEach(d=>{const a=rad(d); for(let i=0;i<3;i++) o+=`<circle data-gloss="leydig" cx="${f(cx+(R+42)*Math.cos(a)+(i-1)*13)}" cy="${f(cy+(R+42)*Math.sin(a)+(i%2)*11)}" r="9" fill="#a78bb8" fill-opacity=".5" stroke="#c4b5d4"/>`;});
  const ca=rad(65); o+=`<circle data-gloss="interstitium" cx="${f(cx+(R+50)*Math.cos(ca))}" cy="${f(cy+(R+50)*Math.sin(ca))}" r="14" fill="#3b0d14" stroke="#ef4444" stroke-width="3"/>`;
  o+=`<text x="${cx-R-6}" y="${cy-R-18}" data-gloss="leydig" style="font-size:11px;fill:#c4b5d4">Leydig cells in the interstitium</text>`;
  // highlighted wedge (zoom target) on the right
  const w=(r,d)=>`${f(cx+r*Math.cos(rad(d)))} ${f(cy+r*Math.sin(rad(d)))}`;
  o+=`<path d="M${w(58,-6)} L${w(R+10,-9)} L${w(R+10,9)} L${w(58,6)} Z" fill="#5eead4" fill-opacity=".08" stroke="#5eead4" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  return {svg:o,a:[cx+R+10*Math.cos(0)+0,cy-R*Math.sin(rad(9))-2],b:[cx+R+10,cy+R*Math.sin(rad(9))+2]};
}

/* ---------- panel 3: wall slice ---------- */
function wall(){
  const x0=905,w=270; let o='';
  o+=`<rect data-gloss="lumen" x="${x0}" y="80" width="${w}" height="80" fill="#070c13"/>
      <rect data-gloss="adluminal" x="${x0}" y="160" width="${w}" height="262" fill="#0e1824"/>
      <rect data-gloss="basal" x="${x0}" y="422" width="${w}" height="50" fill="#0e1824"/>
      <rect data-gloss="interstitium" x="${x0}" y="478" width="${w}" height="26" fill="#1b1326"/>
      <line data-gloss="lamina" x1="${x0}" y1="475" x2="${x0+w}" y2="475" stroke="#cbd5e1" stroke-width="4"/>
      <line data-gloss="btb" x1="${x0}" y1="422" x2="${x0+w}" y2="422" stroke="#f59e0b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  for(const [sx,dir] of [[x0,1],[x0+w,-1]]) o+=`<path data-gloss="sertoli" d="M${sx} 475 C${sx+dir*10} 380 ${sx+dir*34} 300 ${sx+dir*26} 200 C${sx+dir*22} 170 ${sx+dir*8} 162 ${sx} 166 Z" fill="#7c8aa0" fill-opacity=".2" stroke="#94a3b8" stroke-opacity=".5"/>`;
  const cell=(x,y,r,id,g)=>`<circle data-gloss="${g}" cx="${x}" cy="${y}" r="${r}" fill="${col(id)}" fill-opacity=".3" stroke="${col(id)}" stroke-width="1.8"/>`;
  [950,1020,1090].forEach(x=>o+=cell(x,452,8,'sg','spermatogonium'));
  [985,1055].forEach(x=>o+=cell(x,380,13,'psc','primary_spermatocyte'));
  [965,1020,1075,1130].forEach(x=>o+=cell(x,310,10,'ssc','secondary_spermatocyte'));
  [950,995,1040,1085,1130].forEach(x=>o+=cell(x,250,7,'rst','spermatid'));
  [955,1005,1055,1105].forEach((x,i)=>{
    let d=`M${x} 198`; for(let t=1;t<=10;t++) d+=` L${f(x+Math.sin(t*1.3+i)*3)} ${198-t*7.5}`;
    o+=`<g data-gloss="spermatozoon"><path d="${d}" fill="none" stroke="${col('spz')}" stroke-width="1.5"/><ellipse cx="${x}" cy="204" rx="4" ry="6" fill="${col('spz')}"/></g>`;});
  const L=(y,t,g)=>`<text data-gloss="${g}" x="${x0+w-6}" y="${y}" text-anchor="end" style="font-size:10px;opacity:.85">${t}</text>`;
  o+=L(444,'↑ mitosis','mitosis')+L(402,'meiosis I','meiosis1')+L(336,'meiosis II','meiosis2')+L(268,'spermiogenesis','spermiogenesis')+L(122,'lumen','lumen')+L(499,'basal lamina','lamina');
  // jump button
  o+=`<g data-jump="1" style="cursor:pointer"><rect x="${x0}" y="520" width="${w}" height="36" rx="18" fill="#5eead4" fill-opacity=".1" stroke="#5eead4"/><text x="${x0+w/2}" y="543" text-anchor="middle" style="font-size:14px;fill:#5eead4;font-weight:600">Watch it happen ↓</text></g>`;
  return {svg:o,x0,w};
}

/* ---------- assemble (row 1: testis; row 2: tubule cross-section + wall slice) ---------- */
const OY=700, S2=-170, S3=-100;
const P1=testis(), P2=section(), P3=wall();
let o=`<g class="pn" data-p="1">${P1.svg}</g><g class="pn" data-p="2" transform="translate(${S2} ${OY})">${P2.svg}</g><g class="pn" data-p="3" transform="translate(${S3} ${OY})">${P3.svg}</g>`;
const Z='stroke="#5eead4" stroke-opacity=".5" stroke-dasharray="3 4" fill="none"';
o+=`<circle cx="${f(P1.hi[0])}" cy="${f(P1.hi[1])}" r="11" fill="none" stroke="#5eead4" stroke-width="2.2"/>
    <text x="600" y="${OY-14}" text-anchor="middle" style="font-size:13px;fill:#5eead4">↓ cut across one coiled tubule (the ringed one)</text>
    <path d="M${f(P2.a[0]+S2)} ${f(P2.a[1]+OY)} L${P3.x0+S3} ${OY+80} M${f(P2.b[0]+S2)} ${f(P2.b[1]+OY)} L${P3.x0+S3} ${OY+504}" ${Z}/>`;
[['1 · Testis, cut open (side view)',600,30],['2 · One tubule, cut across',C2.x+S2,OY+30],['3 · A slice of its wall',P3.x0+P3.w/2+S3,OY+30]].forEach(([t,x,y],i)=>
  o+=`<text data-p="${i+1}" x="${x}" y="${y}" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#e6edf5;cursor:pointer">${t}</text>`);
svg.innerHTML=o;

/* ---------- focus buttons + captions ---------- */
const CAP={
  0:'Click a panel (or a button) to focus on it. Hover any structure for its definition.',
  1:'A testis cut open from the side. Septa from the capsule divide it into lobules (red), each packed with coiled seminiferous tubules, where sperm are made. Short straight tubules lead to the rete testis, efferent ductules carry sperm into the head of the epididymis, and they mature along the body, are stored in the tail, and leave through the vas deferens.',
  2:'Cut one tubule across and the wall is a ring. Germ cells are layered by age: the youngest (spermatogonia) sit against the basal lamina at the outer edge and the oldest cells, the finished sperm, are next to the lumen. Sertoli cells (pale) reach from edge to centre. Leydig cells and capillaries lie outside, in the interstitium.',
  3:'Straighten a slice of that wall and you get the schematic used in the animation below. As cells differentiate they move from the basal lamina up toward the lumen, passing through the blood–testis barrier on the way.'
};
let cur=0;
function focus(n){
  cur=(n===cur)?0:n;
  svg.querySelectorAll('.pn').forEach(g=>g.classList.toggle('dim',cur&&g.dataset.p!=cur));
  document.querySelectorAll('#ovBtns button').forEach(b=>b.classList.toggle('on',+b.dataset.p===cur));
  document.getElementById('ovCap').textContent=CAP[cur];
}
svg.addEventListener('click',e=>{
  if(e.target.closest('[data-jump]')){document.getElementById('tubule').scrollIntoView({behavior:'smooth'});return;}
  const t=e.target.closest('[data-p]'); if(t) focus(+t.dataset.p);
});
document.querySelectorAll('#ovBtns button').forEach(b=>b.onclick=()=>focus(+b.dataset.p));
document.getElementById('ovCap').textContent=CAP[0];
})();
