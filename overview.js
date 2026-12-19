/* Zoom-out overview: testis -> tubule cross-section -> wall slice (like a textbook figure). Hover for definitions. Needs data.js */
(function(){
const svg=document.getElementById('ovSvg');
let seed=5; const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const f=n=>n.toFixed(1), rad=d=>d*Math.PI/180;
const col=id=>STAGES.find(s=>s.id===id).col;

/* ---------- panel 1: testis ---------- */
function testis(){
  const cx=240, cy=310, rx=112, ry=168; let o='';
  o+=`<ellipse data-gloss="testis" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#8a4b57" fill-opacity=".3"/>`;
  // septa (extensions of the tunica) and coiled tubules, one per lobule
  let septa='', tub='', hi=null;
  for(let i=0;i<14;i++){
    const a=rad(i*360/14+90), a2=rad((i+.5)*360/14+90);
    septa+=`<line x1="${f(cx+rx*.18*Math.cos(a2))}" y1="${f(cy+ry*.18*Math.sin(a2))}" x2="${f(cx+rx*Math.cos(a2))}" y2="${f(cy+ry*Math.sin(a2))}" stroke="#d99a9a" stroke-opacity=".5" stroke-width="2"/>`;
    for(let j=0;j<2;j++){
      const aa=a+rad((j-.5)*9), ph=rnd()*6; let d='';
      for(let t=0;t<=1.001;t+=.04){
        const r=.2+.72*t, off=.055*Math.sin(t*20+ph), px=Math.cos(aa), py=Math.sin(aa);
        const x=cx+rx*(r*px-off*py), y=cy+ry*(r*py+off*px);
        d+=(d?' L':'M')+f(x)+' '+f(y);
        if(i===10&&j===0&&Math.abs(t-.72)<.021) hi=[x,y];
      }
      const hl=(i===10&&j===0);
      tub+=`<path data-gloss="seminiferous" d="${d}" fill="none" stroke="${hl?'#fcd34d':'#f2c9a0'}" stroke-width="${hl?5:3.2}" stroke-linecap="round" opacity="${hl?1:.85}"/>`;
    }
  }
  o+=`<g data-gloss="tunica">${septa}</g>`+tub;
  // rete testis
  let rete=''; for(let i=0;i<7;i++){const a=rad(i*51); rete+=`<line x1="${cx}" y1="${cy}" x2="${f(cx+rx*.2*Math.cos(a))}" y2="${f(cy+ry*.2*Math.sin(a))}"/>`;}
  o+=`<g data-gloss="rete" stroke="#fde7c7" stroke-width="3.5" stroke-linecap="round">${rete}<circle cx="${cx}" cy="${cy}" r="7" fill="#fde7c7"/></g>`;
  o+=`<ellipse data-gloss="tunica" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#e8b4b4" stroke-width="6"/>`;
  // epididymis (head, body, tail) and vas deferens
  o+=`<path data-gloss="epididymis" d="M185 150 C60 150 40 300 70 410 C85 470 120 490 140 500" fill="none" stroke="#b9786a" stroke-width="26" stroke-linecap="round"/>
      <path data-gloss="epididymis" d="M185 150 C60 150 40 300 70 410 C85 470 120 490 140 500" fill="none" stroke="#e9b19f" stroke-width="26" stroke-dasharray="2 5" stroke-linecap="round" opacity=".6"/>
      <circle data-gloss="epididymis" cx="190" cy="152" r="24" fill="#b9786a"/>
      <path data-gloss="vas" d="M140 500 C150 530 130 560 110 590 M190 152 C200 90 230 60 250 30" fill="none" stroke="#e0b0a0" stroke-width="9" stroke-linecap="round"/>`;
  o+=`<text x="40" y="560" data-gloss="vas" style="font-size:11px">vas deferens</text>
      <text x="14" y="300" data-gloss="epididymis" style="font-size:11px" transform="rotate(-90 14 300)" text-anchor="middle">epididymis</text>
      <text x="${cx+rx+6}" y="${cy-ry+40}" data-gloss="testis" style="font-size:11px">testis</text>
      <text x="${cx+rx-20}" y="${cy+ry+14}" data-gloss="seminiferous" style="font-size:11px;fill:#fcd34d">coiled tubules</text>`;
  return {svg:o,hi};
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

/* ---------- assemble ---------- */
const P1=testis(), P2=section(), P3=wall();
let o=`<g class="pn" data-p="1">${P1.svg}</g><g class="pn" data-p="2">${P2.svg}</g><g class="pn" data-p="3">${P3.svg}</g>`;
const Z='stroke="#5eead4" stroke-opacity=".45" stroke-dasharray="3 4" fill="none"';
if(P1.hi){o+=`<circle cx="${f(P1.hi[0])}" cy="${f(P1.hi[1])}" r="9" fill="none" stroke="#5eead4" stroke-width="2"/>
  <path d="M${f(P1.hi[0]+8)} ${f(P1.hi[1]-4)} L${C2.x-C2.R-16} ${C2.y-120} M${f(P1.hi[0]+8)} ${f(P1.hi[1]+4)} L${C2.x-C2.R-16} ${C2.y+120}" ${Z}/>`;}
o+=`<path d="M${f(P2.a[0])} ${f(P2.a[1])} L${P3.x0} 80 M${f(P2.b[0])} ${f(P2.b[1])} L${P3.x0} 504" ${Z}/>`;
[['1 · Testis',240],['2 · One tubule, cut across',C2.x],['3 · A slice of its wall',P3.x0+P3.w/2]].forEach(([t,x],i)=>
  o+=`<text data-p="${i+1}" x="${x}" y="30" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#e6edf5;cursor:pointer">${t}</text>`);
svg.innerHTML=o;

/* ---------- focus buttons + captions ---------- */
const CAP={
  0:'Click a panel (or a button) to focus on it. Hover any structure for its definition.',
  1:'Each testis is divided by septa into a few hundred lobules, each holding 1–4 tightly coiled seminiferous tubules (the yellow one is highlighted). Sperm drain through the rete testis into the epididymis, then the vas deferens.',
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
