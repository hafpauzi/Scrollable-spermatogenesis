/* Scroll-driven seminiferous tubule animation. Needs data.js */
(function(){
const $=s=>document.querySelector(s);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>x*x*(3-2*x);
const lerp=(a,b,x)=>a+(b-a)*x;
const stageById=id=>STAGES.find(s=>s.id===id);
const stageAt=t=>STAGES.find(s=>t>=s.a&&t<s.b)||STAGES[STAGES.length-1];
const ln=(x1,y1,x2,y2,c,w)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const S={t:0,pin:null,auto:false,show:{sertoli:true,btb:true,chrom:true,labels:true}};

/* ---- chromosomes ---- */
const P2=[{dx:-9,dy:-4,L:15,c:MAT},{dx:-3,dy:-4,L:15,c:PAT},{dx:4,dy:4,L:9,c:MAT},{dx:10,dy:4,L:9,c:PAT}];
const H =[{dx:-5,dy:-3,L:15,c:MAT,tip:PAT},{dx:6,dy:4,L:9,c:PAT,tip:MAT}];
function chromSVG(kind,cx,cy,k){
  const X=kind.endsWith('X'), set=kind.startsWith('haploid')?H:P2;
  let o='';
  for(const c of set){
    const h=c.L/2, chs=X?[[-2.5,2.5],[2.5,-2.5]]:[[0,0]];
    chs.forEach(([a,b],i)=>{
      o+=ln(c.dx+a,c.dy-h,c.dx+b,c.dy+h,c.c,X?2.2:3.4);
      if(c.tip&&i===0) o+=ln(c.dx+a+(b-a)*.6,c.dy-h+2*h*.6,c.dx+b,c.dy+h,c.tip,X?2.2:3.4);
    });
  }
  return `<g transform="translate(${cx} ${cy}) scale(${k})">${o}</g>`;
}

/* ---- cells ---- */
function cell(st,cx,cy,r,kind,lab,gl){
  const col=stageById(st).col, nr=r*.62;
  let o=`<g class="cell" data-stage="${st}"${gl?` data-gloss="${gl}"`:''}>`;
  o+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="2"/>`;
  o+=`<circle cx="${cx}" cy="${cy}" r="${nr}" fill="#0b1220" fill-opacity=".6" stroke="${col}" stroke-opacity=".6"/>`;
  if(S.show.chrom&&kind) o+=chromSVG(kind,cx,cy,nr/17);
  if(S.show.labels&&lab) o+=`<text class="tag" data-gloss="ploidy" x="${cx}" y="${cy-r-6}" text-anchor="middle" style="fill:${col}">${lab}</text>`;
  return o+'</g>';
}
function spermatid(x,y,s,rot,clk,idx,st){
  const col=stageById(st).col, e=ease(s);
  const cr=lerp(24,8,seg(s,.35,1)), cyY=y-e*16;
  const nrx=lerp(13,4.5,e), nry=lerp(13,8,e), nY=y+e*10;
  const L=90*seg(s,.2,.95);
  let o=`<g class="cell" data-stage="${st}" transform="rotate(${rot.toFixed(2)} ${x} ${y})">`;
  if(L>1){
    let d=`M${x} ${nY-nry}`;
    for(let i=1;i<=18;i++){const f=i/18; d+=` L${(x+Math.sin(f*7-clk*6+idx)*5*f).toFixed(1)} ${(nY-nry-L*f).toFixed(1)}`;}
    o+=`<path data-gloss="flagellum" d="${d}" fill="none" stroke="#a78bfa" stroke-width="6" stroke-opacity="0" stroke-linecap="round"/><path data-gloss="flagellum" d="${d}" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  o+=`<circle cx="${x}" cy="${cyY}" r="${cr}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.6"/>`;
  o+=`<ellipse cx="${x}" cy="${nY}" rx="${nrx}" ry="${nry}" fill="#0b1220" fill-opacity="${lerp(.6,1,e)}" stroke="${col}" stroke-opacity=".8"/>`;
  if(S.show.chrom&&s<.4) o+=`<g opacity="${1-s/.4}">${chromSVG('haploid',x,nY,nrx/17)}</g>`;
  if(s>.12){
    const ary=lerp(1.5,5,seg(s,.12,.7));
    o+=`<ellipse data-gloss="acrosome_cap" cx="${x}" cy="${nY+nry-ary*.3}" rx="${nrx*lerp(.5,1.02,seg(s,.12,.6))}" ry="${ary}" fill="#e0f2fe"/>`;
  }
  return o+'</g>';
}

/* ---- background (every region carries data-gloss for hover definitions) ---- */
function background(){
  const T=(x,y,txt,key,extra='')=>`<text data-gloss="${key}" x="${x}" y="${y}" ${extra}>${txt}</text>`;
  let o=`<rect data-gloss="lumen" x="0" y="0" width="900" height="140" fill="#070c13"/>`;
  o+=`<rect data-gloss="adluminal" x="0" y="140" width="900" height="315" fill="#0e1824"/>`;
  o+=`<rect data-gloss="basal" x="0" y="455" width="900" height="117" fill="#0e1824"/>`;
  o+=`<rect data-gloss="interstitium" x="0" y="578" width="900" height="42" fill="#1b1326"/>`;
  o+=`<path d="M0 574 Q75 566 150 574 T300 574 T450 574 T600 574 T750 574 T900 574" fill="none" stroke="#cbd5e1" stroke-width="4"/>`;
  o+=`<path data-gloss="lamina" d="M0 574 Q75 566 150 574 T300 574 T450 574 T600 574 T750 574 T900 574" fill="none" stroke="#000" stroke-opacity="0" stroke-width="20"/>`;
  if(S.show.sertoli){
    const pillar=`<path d="M55 574 C45 450 85 320 75 215 C72 160 110 140 132 158 C150 210 172 360 168 574 Z" fill="#7c8aa0" fill-opacity=".16" stroke="#94a3b8" stroke-opacity=".45"/>
      <ellipse cx="112" cy="530" rx="28" ry="20" fill="#7c8aa0" fill-opacity=".3" stroke="#94a3b8" stroke-opacity=".5"/>
      <path d="M168 500 C230 490 280 500 320 485 M160 400 C220 385 270 400 310 380 M150 300 C200 290 250 300 290 280 M140 215 C190 205 230 210 270 195" fill="none" stroke="#94a3b8" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>`;
    o+=`<g data-gloss="sertoli">${pillar}</g><g data-gloss="sertoli" transform="translate(900 0) scale(-1 1)">${pillar}</g>`;
  }
  if(S.show.btb){
    o+=`<line x1="168" y1="455" x2="732" y2="455" stroke="#f59e0b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".85"/>`;
    o+=`<line data-gloss="btb" x1="168" y1="455" x2="732" y2="455" stroke="#000" stroke-opacity="0" stroke-width="18"/>`;
  }
  if(S.show.labels){
    o+=T(16,22,'LUMEN','lumen');
    o+=T(16,598,'Interstitium: capillaries, Leydig cells (testosterone)','leydig','style="fill:#a78bb8"');
    o+=T(884,566,'Basal lamina','lamina','text-anchor="end"');
    if(S.show.sertoli) o+=T(112,568,'Sertoli','sertoli','text-anchor="middle"')+T(788,568,'Sertoli','sertoli','text-anchor="middle"');
    if(S.show.btb) o+=T(184,449,'Blood–testis barrier (tight junctions)','btb','style="fill:#f59e0b"');
    o+=T(184,425,'Adluminal compartment','adluminal')+T(184,480,'Basal compartment','basal');
  }
  return o;
}

/* ---- frame ---- */
function mainY(t){
  if(t<.14) return 535;
  if(t<.30) return lerp(535,420,ease(seg(t,.14,.30)));
  if(t<.50) return lerp(420,330,ease(seg(t,.30,.50)));
  if(t<.58) return 330;
  return lerp(330,200,ease(seg(t,.58,.90)));
}
function frame(t,clk){
  let o=background();
  const y=mainY(t), p=ease(seg(t,.05,.14));
  o+=cell('sg',450-95*p,535,32-4*p,'diploid',p>.5?'2n':null,'stem');
  if(S.show.labels&&t>.16) o+=`<text class="tag" data-gloss="stem" x="355" y="494" text-anchor="middle" style="fill:#fcd34d">stem cell (renews)</text>`;
  if(t<.14){
    o+=cell('sg',450,y,32-4*p,'diploid',p>.5?null:'2n');
  } else if(t<.30){
    o+=cell('psc',450,y,lerp(28,40,seg(t,.14,.28)),t<.17?'diploid':'diploidX','2n · 4C');
  } else if(t<.42){
    const q=ease(seg(t,.30,.42)), q2=seg(q,.25,1);
    if(q<.25) o+=cell('mei1',450,y,lerp(40,38,q/.25),'diploidX','2n · 4C');
    else for(const sgn of[-1,1]) o+=cell('mei1',450+sgn*65*q2,y,lerp(38,30,q2),'haploidX',sgn<0?'n · 2C':null);
  } else if(t<.48){
    for(const sgn of[-1,1]) o+=cell('ssc',450+sgn*65,y,30,'haploidX',sgn<0?'n · 2C':null);
  } else if(t<.58){
    const u=ease(seg(t,.48,.58)), u2=seg(u,.2,1);
    for(const base of[-65,65]) for(const sgn of[-1,1])
      o+=cell('mei2',450+base+sgn*32*u2,y,lerp(30,24,u2),u2<.01?'haploidX':'haploid',(base<0&&sgn<0)?(u2>.5?'n · 1C':'n · 2C'):null);
  } else {
    const s=seg(t,.64,.92), lift=ease(seg(t,.93,1))*60;
    const st=t<.64?'rst':(t<.92?'spg':'spz');
    const X4=[353,417,483,547], rots=[-25,12,-14,22];
    X4.forEach((x,i)=>{
      if(s>.75&&t<.97){
        const f=seg(s,.75,1), fade=1-seg(s,.9,1);
        o+=`<circle data-gloss="residual" cx="${x}" cy="${y+16+80*f}" r="8" fill="#2dd4bf" fill-opacity="${.5*fade}" stroke="#2dd4bf" stroke-opacity="${.6*fade}"/>`;
      }
      o+=spermatid(x,y-lift,s,(lift/60)*rots[i],clk,i,st);
    });
    if(S.show.labels&&t<.92) o+=`<text class="tag" x="450" y="${y+46}" text-anchor="middle" style="fill:${stageById(st).col}">${t<.64?'4 × n · 1C':'4 haploid spermatids'}</text>`;
    if(S.show.labels&&s>.8&&t<.97) o+=`<text data-gloss="residual" x="450" y="${y+110}" text-anchor="middle">residual bodies → phagocytosed by Sertoli cell</text>`;
  }
  return o;
}

/* ---- UI + scroll binding ---- */
const sec=$('#tubule'), svg=$('#stage');
/* ---- lineage tree (like the textbook diagram): highlights the current stage, click = jump ---- */
(function buildTree(){
  const N=[ // stage, x, y, text in node, gloss key
    ['sg',210,26,'2n','spermatogonium'],['sg',312,26,'2n','stem'],
    ['psc',210,84,'2n','primary_spermatocyte'],
    ['ssc',170,140,'n','secondary_spermatocyte'],['ssc',250,140,'n','secondary_spermatocyte'],
    ...[150,190,230,270].map(x=>['rst',x,196,'n','spermatid']),
    ...[150,190,230,270].map(x=>['spz',x,252,'n','spermatozoon'])];
  const E=[[210,26,210,84],[222,26,298,26],[210,84,170,140],[210,84,250,140],[170,140,150,196],[170,140,190,196],[250,140,230,196],[250,140,270,196],
    ...[150,190,230,270].map(x=>[x,196,x,252])];
  const EL=[['Mitosis',58,'sg'],['Meiosis I',112,'mei1'],['Meiosis II',168,'mei2'],['Spermiogenesis',224,'spg']];
  const RL=[['Spermatogonium',30],['Primary spermatocyte',88],['Secondary spermatocytes',144],['Spermatids',200],['Spermatozoa',256]];
  let o=`<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#64748b"/></marker></defs>`;
  E.forEach(([a,b,c,d])=>{const dx=c-a,dy=d-b,L=Math.hypot(dx,dy);o+=`<line x1="${a+dx/L*13}" y1="${b+dy/L*13}" x2="${c-dx/L*14}" y2="${d-dy/L*14}" stroke="#64748b" stroke-width="1.4" marker-end="url(#ar)"/>`;});
  RL.forEach(([t,y])=>o+=`<text x="4" y="${y}" style="font-size:10px;fill:#8da2b8">${t}</text>`);
  EL.forEach(([t,y,st])=>o+=`<text class="tl" data-st="${st}" data-jump="${st}" data-gloss="${STAGE_TERM[st]}" x="4" y="${y}" style="font-size:10.5px;font-style:italic;fill:${stageById(st).col}">${t}</text>`);
  N.forEach(([st,x,y,t,g])=>{const c=stageById(st).col;
    o+=`<g class="tn" data-st="${st}" data-jump="${st}" data-gloss="${g}"><circle cx="${x}" cy="${y}" r="${g==='stem'?10:12}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.6"/><text x="${x}" y="${y+3.5}" text-anchor="middle" style="font-size:9.5px;font-weight:600;fill:${c}">${t}</text></g>`;});
  o+=`<text x="312" y="48" text-anchor="middle" style="font-size:9.5px;fill:#fcd34d" data-gloss="stem">stem cell ↻</text>`;
  const t=$('#tree'); t.innerHTML=o;
  t.addEventListener('click',e=>{const j=e.target.closest('[data-jump]'); if(j){const st=stageById(j.dataset.jump); scrollToT(st.a+(Math.min(st.b,1)-st.a)*.5);}});
})();
function range(){return sec.offsetHeight-innerHeight;}
function scrollToT(t){window.scrollTo({top:sec.offsetTop+t*range(),behavior:'smooth'});}
function readScroll(){
  const t=clamp((scrollY-sec.offsetTop)/range());
  if(Math.abs(t-S.t)>.0015) S.pin=null;
  S.t=t;
}
addEventListener('scroll',readScroll,{passive:true});
addEventListener('resize',readScroll);

let shownId=null, shownDay=null;
function updateInfo(t){
  const st=S.pin?stageById(S.pin):stageAt(t);
  const day=Math.round(t*HUMAN_DAYS);
  if(st.id!==shownId){
    shownId=st.id;
    $('#hName').textContent=st.name; $('#hName').style.color=st.col;
    $('#hProc').textContent=st.proc; $('#hPloidy').textContent=st.ploidy;
    $('#info').innerHTML=`<h2 style="color:${st.col}">${st.name}</h2><div class="sub">${st.proc} · ${st.ploidy}</div><p>${st.text}</p>`;
    document.querySelectorAll('#tree [data-st]').forEach(c=>c.classList.toggle('on',c.dataset.st===st.id));
    $('#zoomlink').style.display=(st.id==='spg'||st.id==='spz'||st.id==='rst')?'block':'none';
  }
  if(day!==shownDay){shownDay=day;$('#hDay').innerHTML=`≈ day <b>${day}</b> of ~${HUMAN_DAYS} (human)`;}
  $('#bar i').style.width=(t*100).toFixed(1)+'%';
}

[['tSertoli','sertoli'],['tBtb','btb'],['tChrom','chrom'],['tLabels','labels']]
  .forEach(([id,k])=>$('#'+id).onchange=e=>S.show[k]=e.target.checked);
svg.addEventListener('pointerdown',e=>{
  const g=e.target.closest('[data-stage]');
  S.pin=g?g.dataset.stage:null;
});

/* autoplay = gently scroll the page through the section */
const autoBtn=$('#auto');
function setAuto(on){S.auto=on;autoBtn.textContent=on?'⏸ Stop autoplay':'▶ Autoplay';}
autoBtn.onclick=()=>{
  if(!S.auto){
    if(scrollY<sec.offsetTop-5||S.t>=.999) window.scrollTo({top:sec.offsetTop,behavior:'instant'});
    setAuto(true);
  } else setAuto(false);
};
['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{if(S.auto)setAuto(false);},{passive:true}));

let last=performance.now(), clk=0, visible=true;
new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(sec);
function loop(now){
  const dt=Math.min(.05,(now-last)/1000); last=now; clk+=dt;
  if(S.auto){
    if(S.t>=.999) setAuto(false);
    else window.scrollBy({top:range()/DURATION*dt,behavior:'instant'});
  }
  if(visible){
    svg.innerHTML=frame(S.t,clk);
    updateInfo(S.t);
  }
  requestAnimationFrame(loop);
}
readScroll();
requestAnimationFrame(loop);
})();
