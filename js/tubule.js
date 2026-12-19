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
function cell(st,cx,cy,r,kind,lab){
  const col=stageById(st).col, nr=r*.62;
  let o=`<g class="cell" data-stage="${st}">`;
  o+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="2"/>`;
  o+=`<circle cx="${cx}" cy="${cy}" r="${nr}" fill="#0b1220" fill-opacity=".6" stroke="${col}" stroke-opacity=".6"/>`;
  if(S.show.chrom&&kind) o+=chromSVG(kind,cx,cy,nr/17);
  if(S.show.labels&&lab) o+=`<text class="tag" x="${cx}" y="${cy-r-6}" text-anchor="middle" style="fill:${col}">${lab}</text>`;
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
    o+=`<path d="${d}" fill="none" stroke="#a78bfa" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  o+=`<circle cx="${x}" cy="${cyY}" r="${cr}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.6"/>`;
  o+=`<ellipse cx="${x}" cy="${nY}" rx="${nrx}" ry="${nry}" fill="#0b1220" fill-opacity="${lerp(.6,1,e)}" stroke="${col}" stroke-opacity=".8"/>`;
  if(S.show.chrom&&s<.4) o+=`<g opacity="${1-s/.4}">${chromSVG('haploid',x,nY,nrx/17)}</g>`;
  if(s>.12){
    const ary=lerp(1.5,5,seg(s,.12,.7));
    o+=`<ellipse cx="${x}" cy="${nY+nry-ary*.3}" rx="${nrx*lerp(.5,1.02,seg(s,.12,.6))}" ry="${ary}" fill="#e0f2fe"/>`;
  }
  return o+'</g>';
}

/* ---- background ---- */
function background(){
  let o=`<rect x="0" y="0" width="900" height="140" fill="#070c13"/>`;
  o+=`<rect x="0" y="140" width="900" height="432" fill="#0e1824"/>`;
  o+=`<rect x="0" y="578" width="900" height="42" fill="#1b1326"/>`;
  o+=`<path d="M0 574 Q75 566 150 574 T300 574 T450 574 T600 574 T750 574 T900 574" fill="none" stroke="#cbd5e1" stroke-width="4"/>`;
  if(S.show.sertoli){
    const pillar=`<path d="M55 574 C45 450 85 320 75 215 C72 160 110 140 132 158 C150 210 172 360 168 574 Z" fill="#7c8aa0" fill-opacity=".16" stroke="#94a3b8" stroke-opacity=".45"/>
      <ellipse cx="112" cy="530" rx="28" ry="20" fill="#7c8aa0" fill-opacity=".3" stroke="#94a3b8" stroke-opacity=".5"/>
      <path d="M168 500 C230 490 280 500 320 485 M160 400 C220 385 270 400 310 380 M150 300 C200 290 250 300 290 280 M140 215 C190 205 230 210 270 195" fill="none" stroke="#94a3b8" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>`;
    o+=pillar+`<g transform="translate(900 0) scale(-1 1)">${pillar}</g>`;
    o+=`<rect x="170" y="145" width="560" height="427" fill="#7c8aa0" fill-opacity=".05"/>`;
  }
  if(S.show.btb) o+=`<line x1="168" y1="455" x2="732" y2="455" stroke="#f59e0b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".85"/>`;
  if(S.show.labels){
    o+=`<text x="16" y="22">LUMEN</text>`;
    o+=`<text x="16" y="598" style="fill:#a78bb8">Interstitium: capillaries, Leydig cells (testosterone)</text>`;
    o+=`<text x="884" y="566" text-anchor="end">Basal lamina</text>`;
    if(S.show.sertoli) o+=`<text x="112" y="568" text-anchor="middle">Sertoli</text><text x="788" y="568" text-anchor="middle">Sertoli</text>`;
    if(S.show.btb) o+=`<text x="184" y="449" style="fill:#f59e0b">Blood–testis barrier (tight junctions)</text>`;
    o+=`<text x="184" y="425">Adluminal compartment</text><text x="184" y="480">Basal compartment</text>`;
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
  o+=cell('sg',450-95*p,535,32-4*p,'diploid',p>.5?'2n':null);
  if(S.show.labels&&t>.16) o+=`<text class="tag" x="355" y="494" text-anchor="middle" style="fill:#fcd34d">stem cell (renews)</text>`;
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
        o+=`<circle cx="${x}" cy="${y+16+80*f}" r="8" fill="#2dd4bf" fill-opacity="${.5*fade}" stroke="#2dd4bf" stroke-opacity="${.6*fade}"/>`;
      }
      o+=spermatid(x,y-lift,s,(lift/60)*rots[i],clk,i,st);
    });
    if(S.show.labels&&t<.92) o+=`<text class="tag" x="450" y="${y+46}" text-anchor="middle" style="fill:${stageById(st).col}">${t<.64?'4 × n · 1C':'4 haploid spermatids'}</text>`;
    if(S.show.labels&&s>.8&&t<.97) o+=`<text x="450" y="${y+110}" text-anchor="middle">residual bodies → phagocytosed by Sertoli cell</text>`;
  }
  return o;
}

/* ---- UI + scroll binding ---- */
const sec=$('#tubule'), svg=$('#stage');
STAGES.forEach(s=>{
  const b=document.createElement('button');
  b.className='chip'; b.dataset.id=s.id; b.textContent=s.name; b.style.borderColor=s.col+'88';
  b.onclick=()=>scrollToT(s.a+(Math.min(s.b,1)-s.a)*.5);
  $('#chips').appendChild(b);
});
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
    document.querySelectorAll('#chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.id===st.id));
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
