/* How genes, mRNA and miRNA work: nine animated steps (plain SVG, redrawn each frame) */
(function(){
const $=s=>document.querySelector(s);
const C={dna:'#38bdf8',dna2:'#7dd3fc',rna:'#fb923c',rna2:'#fdba74',mir:'#c084fc',prot:'#5eead4',ribo:'#fcd34d',mut:'#94a3b8',bad:'#fb7185',good:'#4ade80',bg:'#0d1626'};
const BASE=['#f472b6','#facc15','#34d399','#60a5fa'];
const AA=['#f87171','#fb923c','#facc15','#4ade80','#2dd4bf','#60a5fa','#a78bfa','#f472b6'];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const f=n=>Math.round(n*10)/10;
const hash=i=>(Math.imul(Math.floor(i)+7,2654435761)>>>0)%4;
const tx=(x,y,t,o={})=>`<text x="${f(x)}" y="${f(y)}" fill="${o.c||'#cbd5e1'}" font-size="${o.s||14}" text-anchor="${o.a||'start'}"${o.b?' font-weight="700"':''}${o.o!=null?` opacity="${f(o.o)}"`:''}>${t}</text>`;
const circ=(x,y,r,fill,o={})=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${o.st?` stroke="${o.st}" stroke-width="${o.sw||1.5}"`:''}${o.o!=null?` opacity="${f(o.o)}"`:''}/>`;
const line=(x1,y1,x2,y2,c,w=2,o={})=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.o!=null?` opacity="${f(o.o)}"`:''}${o.d?` stroke-dasharray="${o.d}"`:''}/>`;
const rect=(x,y,w,h,fill,o={})=>`<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0,w))}" height="${f(h)}" rx="${o.r==null?6:o.r}" fill="${fill}"${o.st?` stroke="${o.st}" stroke-width="${o.sw||1.5}"`:''}${o.o!=null?` opacity="${f(o.o)}"`:''}/>`;
const ell=(x,y,rx,ry,fill,o={})=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${o.st?` stroke="${o.st}" stroke-width="${o.sw||2}"`:''}${o.o!=null?` opacity="${f(o.o)}"`:''}/>`;
const title=(t)=>tx(450,30,t,{a:'middle',c:'#94a3b8',s:15});

function helix(x0,x1,y,amp,wl,ph){
  let a='',b='',r='';
  for(let x=x0;x<=x1;x+=3){const s=Math.sin((x-x0)/wl*6.2832+ph);a+=(x===x0?'M':'L')+f(x)+' '+f(y+amp*s);b+=(x===x0?'M':'L')+f(x)+' '+f(y-amp*s);}
  for(let x=x0;x<=x1;x+=9){const s=Math.sin((x-x0)/wl*6.2832+ph);r+=line(x,y+amp*s,x,y-amp*s,BASE[hash(x/9)],2,{o:.35+.4*Math.abs(s)});}
  return `<path d="${b}" fill="none" stroke="${C.dna2}" stroke-width="4" opacity=".6"/>`+r+`<path d="${a}" fill="none" stroke="${C.dna}" stroke-width="4"/>`;
}
function bases(pts,r,palette){ // coloured dots along a list of [x,y]
  return pts.map((q,i)=>circ(q[0],q[1],r,palette?palette[hash(i)]:BASE[hash(i)])).join('');
}

/* ---------- 1. the gene ---------- */
function s1(T){
  let h=ell(450,185,425,140,C.bg,{st:'#334155',sw:3});
  h+=tx(450,78,"Nucleus: the cell's library",{a:'middle',c:'#94a3b8'});
  h+=helix(70,830,190,26,90,T*.8);
  const g0=340,g1=570,pulse=.16+.1*Math.sin(T*3);
  h+=rect(g0,140,g1-g0,100,C.prot,{o:pulse,st:C.prot,sw:2,r:10});
  h+=tx((g0+g1)/2,123,'ONE GENE = one recipe',{a:'middle',c:C.prot,b:1,s:16});
  h+=tx(g0,265,'▶ start',{c:C.prot})+tx(g1,265,'stop ■',{a:'end',c:C.prot});
  h+=tx(190,145,'other genes',{a:'middle',c:'#64748b'})+tx(710,145,'other genes',{a:'middle',c:'#64748b'});
  h+=tx(450,352,'DNA is the whole cookbook. Its four letters (the coloured rungs) spell out the recipes.',{a:'middle',c:'#94a3b8',s:13});
  h+=tx(450,378,'A gene is only a stretch of DNA: the instructions, not the finished product.',{a:'middle',c:'#64748b',s:12.5});
  return h;
}

/* ---------- 2. copying (transcription) ---------- */
function s2(T){
  const p=(T%10)/10, g=ease(seg(p,0,.85)), x0=140, x1=760, xc=x0+g*(x1-x0), y=310;
  let h=title('Copying one gene into RNA (transcription)');
  h+=line(60,y-16,840,y-16,C.dna,5)+line(60,y+16,840,y+16,C.dna2,5);
  for(let x=70;x<=830;x+=12){ if(g>0&&g<1&&Math.abs(x-xc)<32) continue; h+=line(x,y-14,x,y+14,BASE[hash(x/12)],2,{o:.7}); }
  h+=rect(x0-20,y+28,x1-x0+40,6,C.prot,{o:.6,r:3})+tx(450,y+56,'the gene',{a:'middle',c:C.prot});
  h+=tx(70,y+56,'DNA stays safe in the nucleus',{c:'#64748b',s:12});
  if(g>0){ // growing mRNA
    const pts=[]; for(let x=xc-24;x>=x0;x-=7) pts.push([x,172+6*Math.sin(x*.08+T*2)]);
    let d=`M${f(xc)} ${y-36} Q${f(xc)} 188 ${f(xc-24)} ${f(pts[0]?pts[0][1]:172)}`;
    pts.forEach(q=>d+=` L${f(q[0])} ${f(q[1])}`);
    h+=`<path d="${d}" fill="none" stroke="${C.rna}" stroke-width="4" stroke-linecap="round"/>`+bases(pts,3.3);
    h+=tx(x0+(xc-x0)/2,140,'mRNA: a working copy',{a:'middle',c:C.rna,b:1});
  }
  h+=ell(xc,y,40,34,C.ribo,{o:.92})+tx(xc,y+4,'RNA',{a:'middle',c:'#1f2937',s:12,b:1})+tx(xc,y-48,'RNA polymerase',{a:'middle',c:C.ribo,s:13});
  if(g>=1) h+=tx(x1,200,'copy finished ▶ it leaves the DNA',{a:'end',c:'#94a3b8',s:13});
  return h;
}

/* ---------- 3. editing and export ---------- */
function s3(T){
  const p=(T%13)/13, sp=ease(seg(p,.08,.36)), cap=seg(p,.4,.56), mv=ease(seg(p,.62,.98));
  let h=rect(20,45,414,335,C.bg,{r:40});
  h+=line(434,45,434,185,'#475569',9)+line(434,235,434,380,'#475569',9);
  h+=tx(225,72,'Nucleus',{a:'middle',c:'#94a3b8'})+tx(665,72,'Cytoplasm',{a:'middle',c:'#94a3b8'})+tx(434,402,'nuclear pore',{a:'middle',c:'#64748b',s:12});
  const xs=70+sp*60+mv*400; let x=xs;
  for(let i=0;i<3;i++){
    h+=rect(x,194,70,24,C.rna,{o:.95})+tx(x+35,211,'exon',{a:'middle',c:'#111827',s:13,b:1}); x+=70;
    if(i<2){const wi=60*(1-sp);
      if(wi>.5) h+=rect(x,194,wi,24,'#64748b',{o:.9});
      if(sp>0) h+=ell(x+wi/2,190-48*sp,30*(1-.3*sp),13,'#64748b',{o:1-sp*sp});
      x+=wi;}
  }
  if(cap>0){h+=circ(xs-9,206,9*cap,C.ribo)+tx(x+6,212,'AAAA',{c:C.rna,o:cap,b:1,s:15});}
  const st=p<.36?'Splicing: the introns are cut out':p<.6?'A cap and a tail protect the message':'The finished mRNA leaves the nucleus';
  h+=tx(450,402,'',{});
  h+=rect(30,300,14,14,C.rna,{r:3})+tx(50,312,'exon: keep',{c:'#cbd5e1',s:13})+rect(30,324,14,14,'#64748b',{r:3})+tx(50,336,'intron: cut out',{c:'#cbd5e1',s:13})+circ(37,355,7,C.ribo)+tx(50,359,'cap + AAAA tail',{c:'#cbd5e1',s:13});
  h+=tx(450,30,st,{a:'middle',c:'#94a3b8',s:15});
  return h;
}

/* ---------- 4. making protein (translation) ---------- */
function s4(T){
  const p=(T%15)/15, tr=seg(p,0,.8), fold=ease(seg(p,.84,.97)), x0=110, x1=790, y=330;
  const xr=x0+60+ease(tr)*(x1-x0-150);
  let h=title('Reading the mRNA: every 3 letters pick 1 amino acid (translation)');
  h+=line(x0,y,x1,y,C.rna,5);
  for(let i=0,x=x0;x<x1-10;i++,x+=36) h+=rect(x+3,y-9,30,18,BASE[hash(i)],{o:.75,r:4});
  h+=tx(x0,y+34,'start',{c:'#94a3b8',s:12})+tx(x1,y+34,'end',{a:'end',c:'#94a3b8',s:12});
  h+=ell(xr,y-8,46,15,C.ribo,{o:.92})+ell(xr,y-36,30,20,C.ribo,{o:.75})+tx(xr,y+58,'ribosome',{a:'middle',c:C.ribo,s:13});
  const N=16, nb=tr>0?Math.min(N,Math.floor(tr*N)+1):0;
  let chain='';
  for(let k=0;k<nb;k++){
    const cx=xr+15*Math.sin(k*.9+T*.5), cy=y-66-k*13;
    const fx=700+40*Math.cos(k*2.4), fy=150+34*Math.sin(k*2.4);
    chain+=circ(cx*(1-fold)+fx*fold,cy*(1-fold)+fy*fold,8,AA[k%8],{st:'#0b1220'});
  }
  h+=chain;
  if(fold>.3) h+=tx(700,96,'the chain folds into a protein',{a:'middle',c:C.prot,o:fold,b:1});
  else if(nb>3) h+=tx(xr+34,y-110,'a chain of amino acids grows',{c:'#cbd5e1',s:13});
  return h;
}

/* ---------- 5. what proteins do ---------- */
function s5(T){
  let h=title('Proteins do the work. Three typical jobs');
  const g=(x,inner)=>`<g transform="translate(${x},0)">${inner}</g>`;
  // panel 1: build
  const p1=(T%10)/10, n=Math.min(6,Math.floor(p1*6.8)), fr=(p1*6.8)%1;
  let a=tx(140,70,'1. Build structures',{a:'middle',c:'#e2e8f0',b:1,s:16})+tx(140,92,'structural protein',{a:'middle',c:'#94a3b8',s:12.5});
  a+=line(10,150,270,150,'#64748b',4)+line(10,250,270,250,'#64748b',4);
  for(let i=0;i<Math.min(n,6);i++) a+=rect(34+i*40-7,152,14,96,C.prot,{o:.9,r:5});
  if(n<6){const sx=24+fr*0,tx0=34+n*40; const q=ease(fr); a+=circ(30+(tx0-30)*q,110+(200-110)*q*q,12,C.prot,{st:'#0b1220'});}
  a+=tx(140,285,'e.g. AKAP4 builds the',{a:'middle',c:'#cbd5e1',s:13})+tx(140,303,"sperm tail's fibrous sheath",{a:'middle',c:'#cbd5e1',s:13});
  h+=g(0,a);
  // panel 2: enzyme
  const q=(T%6)/6; let b=tx(140,70,'2. Do chemistry',{a:'middle',c:'#e2e8f0',b:1,s:16})+tx(140,92,'enzyme',{a:'middle',c:'#94a3b8',s:12.5});
  b+=circ(140,190,52,C.prot,{o:.9})+circ(140,146,18,'#080e19');
  if(q<.55){const sx=q<.4?-10+ (140+10)*ease(q/.4):140; const sy=q<.4?100+ (146-100)*ease(q/.4):146; b+=rect(sx-12,sy-12,24,24,C.ribo,{r:4,o:.95});}
  else{const r=ease((q-.55)/.45); b+=circ(140+r*110,146-r*16,9,C.rna)+circ(140+r*100,146+r*22,9,C.ribo);}
  b+=tx(140,285,'e.g. GAPDHS: one step of',{a:'middle',c:'#cbd5e1',s:13})+tx(140,303,'making energy (ATP)',{a:'middle',c:'#cbd5e1',s:13});
  h+=g(300,b);
  // panel 3: channel
  const open=Math.sin(T*1.1)>-.25; let c=tx(140,70,'3. Open gates',{a:'middle',c:'#e2e8f0',b:1,s:16})+tx(140,92,'channel protein',{a:'middle',c:'#94a3b8',s:12.5});
  c+=rect(0,170,116,34,'#334155',{r:6})+rect(164,170,116,34,'#334155',{r:6})+rect(112,160,16,54,C.prot,{r:6})+rect(152,160,16,54,C.prot,{r:6});
  for(let i=0;i<7;i++){let yy=112+((T*42+i*47)%190), xx=140+(i%2?-6:6)*Math.sin(T+i);
    if(yy>165&&yy<215){ if(!open) yy=158-(i%3)*6; else xx=140; }
    if(!open&&yy>158) yy=158-(i%3)*6;
    c+=circ(xx+(yy<165?(i-3)*14:0),yy,5,C.ribo);}
  c+=tx(140,285,'e.g. CatSper, PKD2: let',{a:'middle',c:'#cbd5e1',s:13})+tx(140,303,'calcium ions in and out',{a:'middle',c:'#cbd5e1',s:13});
  h+=g(600,c);
  return h;
}

/* ---------- 6. making a miRNA ---------- */
function s6(T){
  const p=(T%13)/13, a=ease(seg(p,.22,.42)), b=ease(seg(p,.46,.7)), c=ease(seg(p,.7,.88)), ready=seg(p,.88,.96);
  const dx=b*330+c*170, dy=-50*b;
  let h=ell(640,245,62,128,C.mir,{o:.2+.15*ready,st:C.mir,sw:2.5});
  h+=tx(640,396,'Argonaute (the silencing machine)',{a:'middle',c:C.mir,s:13});
  const pa=1-c; // passenger strand fades
  let L='',R='',rungs='';
  for(let k=0;k<13;k++){
    const y=370-12*k+dy;
    L+=circ(140+dx,y,5,C.mir,{st:'#0b1220',sw:1});
    R+=circ(170+dx+c*60,y+c*80,5,'#a78bfa',{st:'#0b1220',sw:1,o:pa});
    if(c<.5) rungs+=line(140+dx,y,170+dx,y,BASE[hash(k)],2,{o:.45*(1-c*2)});
  }
  // loop beads
  let loop='';
  for(let k=0;k<5;k++){const ang=Math.PI*(1-k/4); loop+=circ(155+dx+15*Math.cos(ang),216+dy-15*Math.sin(ang)-a*80,5,C.mir,{st:'#0b1220',sw:1,o:1-a});}
  h+=rungs+L+R+loop;
  if(p>.18&&p<.5) h+=ell(155,205+dy,46,30,C.mir,{o:.18*(1-seg(p,.42,.5)),st:C.mir,sw:1.5})+tx(155,160,'Dicer (a scissors enzyme)',{a:'middle',c:C.mir,s:13,o:1-seg(p,.42,.5)});
  if(ready>0){ // seed bracket along the top 8 beads of the guide
    const gx=640, y0=370-12*12-50, y1=370-12*5-50;
    h+=`<path d="M${gx+16} ${y0-5} q10 0 10 10 v${y1-y0-10} q0 10 -10 10" fill="none" stroke="${C.ribo}" stroke-width="2" opacity="${ready}"/>`;
    h+=tx(gx+36,(y0+y1)/2+4,'seed (letters 2 to 8):',{c:C.ribo,s:13,o:ready,b:1})+tx(gx+36,(y0+y1)/2+22,'the part that matches',{c:C.ribo,s:13,o:ready});
    h+=tx(gx+36,370-12*2-50,'rest of the guide',{c:'#94a3b8',s:12.5,o:ready});
  }
  const st=p<.22?'Step 1: a hairpin-shaped RNA is made from a miRNA gene':p<.46?'Step 2: Dicer snips off the loop':p<.7?'Step 3: the short double strand is handed to Argonaute':p<.88?'Step 4: one strand stays as the guide, the other is thrown away':'Ready: guide + Argonaute = a RISC. About 22 letters long.';
  h+=title(st);
  return h;
}

/* ---------- 7. silencing ---------- */
function s7(T){
  const ct=T%15, p=ct/15;
  const alpha=p<.5?seg(p,0,.05):1-seg(p,.82,.96), ry=ease(seg(p,.08,.34)), bind=seg(p,.34,.46), stall=seg(p,.5,.6), kill=seg(p,.8,.96);
  const y=290, bx=690, rcy=80+130*ry;
  let h=title(['A ribosome is making protein from this mRNA','A RISC looks for its matching site','The guide pairs with the mRNA, like a zip','Block 1: ribosomes get stuck, so less protein','Block 2: the mRNA is broken down'][p<.08?0:p<.34?1:p<.5?2:p<.8?3:4]);
  // mRNA
  h+=circ(82,y,8,C.ribo,{o:alpha});
  let d1='',beads='';
  for(let x=90;x<=840;x+=8){const yy=y+3*Math.sin(x*.1+T*2)+(kill>0?kill*18*Math.sin(x*.07)*((x*7)%3-1):0); const col=x<600?C.rna:C.rna2; beads+=circ(x,yy+kill*((x*13)%40),3.2,x>790?'#e2e8f0':col,{o:alpha}); }
  h+=beads;
  h+=tx(340,y+40,'coding part: the recipe',{a:'middle',c:C.rna,s:13,o:alpha})+tx(695,y+40,"3′ UTR: untranslated tail",{a:'middle',c:C.rna2,s:13,o:alpha})+tx(815,y-14,'AAAA',{a:'middle',c:'#e2e8f0',s:11,o:alpha});
  h+=rect(bx-48,y-18,96,36,'none',{st:C.mir,sw:2,r:6,o:alpha*.9})+tx(bx,y+68,'matching site',{a:'middle',c:C.mir,s:12.5,o:alpha});
  // ribosomes
  for(let j=0;j<2;j++){
    const ts=j*3.2; let x=100+60*Math.max(0,ct-ts); if(ct>=7.5) x=Math.min(x,560-80*j); else x=Math.min(x,600);
    if(ct<ts) continue;
    h+=ell(x,y-8,34,12,C.ribo,{o:.9*alpha})+ell(x,y-28,22,15,C.ribo,{o:.75*alpha});
  }
  if(stall>0) h+=tx(590,y-62,'✕',{a:'middle',c:C.bad,s:48,b:1,o:stall*alpha});
  // RISC
  const ro=1-seg(p,.9,.98);
  h+=ell(bx,rcy,66,36,C.mir,{o:.3*ro,st:C.mir,sw:2})+tx(bx,rcy-4,'RISC',{a:'middle',c:C.mir,b:1,s:15,o:ro});
  let guide='';
  for(let i=0;i<8;i++){guide+=circ(bx-42+i*12,rcy+22,4.6,C.mir,{st:'#0b1220',sw:1,o:ro});}
  h+=guide;
  for(let i=0;i<8;i++) if(bind>0){h+=line(bx-42+i*12,rcy+27,bx-42+i*12,y-17,C.mir,2,{o:bind*alpha*ro});}
  // meter
  const prot=p<.5?1:1-.9*ease(seg(p,.5,.64));
  h+=rect(850,60,22,130,'#1e293b',{r:5})+rect(850,60+130*(1-prot),22,130*prot,C.prot,{r:5})+tx(861,50,'protein',{a:'middle',c:C.prot,s:12})+tx(861,206,'made',{a:'middle',c:C.prot,s:12});
  if(p>.62) h+=tx(450,395,'Less protein is made. The miRNA acted like a dimmer switch, not an off switch.',{a:'middle',c:'#cbd5e1',s:14,o:seg(p,.62,.7)*alpha});
  return h;
}

/* ---------- 8. playground ---------- */
const PL={gene:60,mir:30,sites:2};
const ORDER=[...Array(10).keys()].sort((a,b)=>hash(a*17+3)-hash(b*17+3)||((a*7)%10)-((b*7)%10));
function calc(){
  const n=Math.round(PL.gene/10), sil=1-Math.exp(-(PL.mir/100)*PL.sites*1.1);
  const silenced=Math.round(n*sil), active=n-silenced;
  return {n,sil,silenced,active};
}
function s8(T){
  const k=calc();
  let h=title('Your turn: change the sliders below');
  // gene box
  h+=rect(30,130,140,150,'#0f1a2b',{st:'#334155',r:12});
  h+=tx(100,155,'gene',{a:'middle',c:C.dna,b:1}); h+=helix(45,155,215,16,55,T*1.2);
  h+=tx(100,262,'activity '+PL.gene+'%',{a:'middle',c:'#94a3b8',s:12.5});
  h+=line(172,205,225,205,C.rna,3)+`<path d="M222 197 L234 205 L222 213 Z" fill="${C.rna}"/>`;
  // mRNA pool
  h+=rect(240,70,440,300,'#0a1424',{st:'#243449',r:14})+tx(460,92,'mRNA copies in the cell',{a:'middle',c:'#94a3b8',s:12.5});
  const rank={}; ORDER.forEach((id,i)=>rank[id]=i);
  let prot='';
  for(let i=0;i<k.n;i++){
    const col=i%5,row=Math.floor(i/5); const mx=270+col*82+8*Math.sin(T*.8+i), my=140+row*120+6*Math.cos(T*.7+i*1.3);
    const silenced=rank[i]<k.silenced;
    let wave=''; for(let u=0;u<=60;u+=5) wave+=(u?'L':'M')+f(mx+u)+' '+f(my+4*Math.sin(u*.25+T*2+i));
    h+=`<path d="${wave}" fill="none" stroke="${silenced?'#7c4a2b':C.rna}" stroke-width="4" stroke-linecap="round"/>`;
    for(let s=0;s<PL.sites;s++) h+=rect(mx+34+s*8,my-10,5,9,C.mir,{r:1,o:.9});
    if(silenced){h+=ell(mx+46,my-22,24,12,C.mir,{o:.35,st:C.mir,sw:1.5})+tx(mx+46,my-18,'RISC',{a:'middle',c:C.mir,s:9.5,b:1})+tx(mx+30,my+22,'✕',{a:'middle',c:C.bad,s:15,b:1});}
    else for(let d=0;d<3;d++){const ph=(T*.5+i*.37+d/3)%1; prot+=circ(mx+30+ph*(750-mx-30),my-10-ph*10+6*Math.sin(ph*9+i),4.5,C.prot,{o:1-ph*.4});}
  }
  h+=prot;
  h+=rect(700,130,170,150,'#0f1a2b',{st:'#334155',r:12})+tx(785,155,'protein made',{a:'middle',c:C.prot,b:1})+tx(785,252,k.active*10/10+' of '+k.n+' mRNAs working',{a:'middle',c:'#94a3b8',s:12.5});
  const lvl=k.active/10; h+=rect(730,170,110,60,'#1e293b',{r:6})+rect(730,170+60*(1-lvl),110,60*lvl,C.prot,{r:6});
  h+=tx(450,396,k.n===0?'No gene activity means nothing to silence.':'Purple = RISC attached. A silenced mRNA (✕) makes no protein.',{a:'middle',c:'#64748b',s:13});
  return h;
}

/* ---------- 9. in sperm ---------- */
const STG=[
 {n:'Spermatogonium',c:0,r:.7,rna:8,t:'An ordinary stem cell. Its DNA is wrapped around histone spools and many genes are being read.'},
 {n:'Spermatocyte',c:.1,r:1,rna:12,t:'Very busy reading genes while the cell also runs meiosis and swaps DNA between chromosomes.'},
 {n:'Round spermatid',c:.28,r:.6,rna:14,t:'Still reading genes, and building up mRNAs for later. For example, protamine mRNA is made early and only used later (as far as I know).'},
 {n:'Elongating spermatid',c:.75,r:.1,rna:8,t:'Histones are swapped for transition proteins, then for protamines. The DNA packs tight and gene reading shuts down. The cell leans on stored mRNAs.'},
 {n:'Mature sperm',c:1,r:0,rna:2,t:'DNA is packed in the head and almost nothing is being read. Only small amounts and fragments of RNA are left, including some miRNAs. These leftovers are what studies measure, and they may be delivered to the egg (still debated).'}
];
let STAGE=2;
function s9(T){
  const S=STG[STAGE]; let h=title('How a sperm cell treats its genes as it matures: '+S.n);
  // column 1: DNA
  h+=rect(30,60,270,310,'#0b1424',{st:'#243449',r:12})+tx(165,86,'DNA packaging',{a:'middle',c:'#e2e8f0',b:1});
  const c=S.c, L=210*(1-c)+50*c, R=14*(1-c)+36*c, K=34-14*c; let d='';
  for(let u=0;u<=1;u+=.004){const x=165+(u-.5)*L+R*.5*Math.cos(u*K*Math.PI*2/2*2), y=225+R*Math.sin(u*K*Math.PI*2/2*2)*1.0; d+=(u?'L':'M')+f(x)+' '+f(y);}
  h+=`<path d="${d}" fill="none" stroke="${C.dna}" stroke-width="${3-c}" opacity=".95"/>`;
  const nb=Math.round((1-c)*12), npr=Math.round(c*40);
  for(let i=0;i<nb;i++) h+=circ(165+(i/(Math.max(nb-1,1))-.5)*L*.9,225+ (i%2?20:-20),6,'#f472b6',{o:.85});
  for(let i=0;i<npr;i++) h+=circ(165+34*Math.cos(i*2.4)*Math.sqrt(i/40),225+34*Math.sin(i*2.4)*Math.sqrt(i/40),3.2,C.prot,{o:.8});
  h+=tx(165,330,c<.5?'wrapped round histones (pink)':'packed with protamines (teal)',{a:'middle',c:'#94a3b8',s:12.5});
  // column 2: reading
  h+=rect(320,60,260,310,'#0b1424',{st:'#243449',r:12})+tx(450,86,'Genes being read',{a:'middle',c:'#e2e8f0',b:1})+tx(450,104,'(schematic)',{a:'middle',c:'#64748b',s:12});
  h+=rect(420,130,60,190,'#1e293b',{r:8})+rect(420,130+190*(1-S.r),60,190*S.r,C.dna,{r:8});
  h+=tx(450,345,S.r>.5?'busy':S.r>.05?'winding down':'off',{a:'middle',c:'#94a3b8',s:13});
  // column 3: RNA stock
  h+=rect(600,60,270,310,'#0b1424',{st:'#243449',r:12})+tx(735,86,'RNA in the cell',{a:'middle',c:'#e2e8f0',b:1})+tx(735,104,'(schematic)',{a:'middle',c:'#64748b',s:12});
  for(let i=0;i<S.rna;i++){const x=635+(i%4)*55+6*Math.sin(T+i), y=140+Math.floor(i/4)*52+5*Math.cos(T*.8+i);
    let w=''; for(let u=0;u<=36;u+=4) w+=(u?'L':'M')+f(x+u)+' '+f(y+4*Math.sin(u*.3+T*2+i));
    h+=`<path d="${w}" fill="none" stroke="${C.rna}" stroke-width="3.5" stroke-linecap="round" opacity="${STAGE===4?.55:1}"/>`;}
  h+=tx(735,345,STAGE===4?'only a little, mostly fragments':'plenty of mRNA',{a:'middle',c:'#94a3b8',s:12.5});
  return h;
}

/* ---------- step table ---------- */
const STEPS=[
 {n:'1 Gene',t:'1. The gene',f:s1,cap:'Your DNA is a huge cookbook kept in the nucleus. A <b>gene</b> is one recipe in it: a stretch of DNA that says how to make one thing, such as a protein. The letters on the rungs (A, T, G, C) spell the recipe.',sp:'Every sperm carries the same set of genes in its head. But a cell only reads the genes it needs, and a mature sperm reads almost none.'},
 {n:'2 Copy',t:'2. Copying the gene',f:s2,cap:'The cookbook never leaves the library. So the cell makes a <b>photocopy</b> of one recipe: an enzyme called RNA polymerase slides along the gene and builds a matching strand of <b>mRNA</b> (messenger RNA). This copying step is called <b>transcription</b>.',sp:'Early germ cells and round spermatids read many genes, including sperm-specific ones such as PRM1, before the DNA is packed away.'},
 {n:'3 Edit',t:'3. Editing and leaving the nucleus',f:s3,cap:'The first copy has stretches that are not needed (<b>introns</b>). They are cut out and the useful pieces (<b>exons</b>) are joined: this is <b>splicing</b>. A cap at the front and a tail of A letters at the back protect the finished mRNA as it goes out through a nuclear pore.'},
 {n:'4 Make protein',t:'4. Reading the mRNA to make a protein',f:s4,cap:'In the cytoplasm a <b>ribosome</b> slides along the mRNA. Every 3 letters call for one <b>amino acid</b>, and the ribosome links them into a chain. The chain folds into a <b>protein</b>. This step is called <b>translation</b>.',sp:'Some sperm mRNAs are stored and read later. Protamine mRNA is a known example (as far as I know).'},
 {n:'5 Protein job',t:'5. What the protein does',f:s5,cap:'Proteins are the cell\'s workers. Some <b>build</b> structures, some are <b>enzymes</b> that speed up a chemical step, and some are <b>channels</b> that let ions through a membrane. The mRNA is only the message: the protein does the job.',sp:'On the 3D sperm page, click the fibrous sheath, the mitochondria or the membrane to see real examples of each kind.'},
 {n:'6 miRNA',t:'6. A different kind of RNA: the miRNA',f:s6,cap:'A <b>miRNA</b> (microRNA) is a very short RNA, about 22 letters long. It is made from its own gene and it does <b>not</b> make a protein. Instead, an enzyme called Dicer trims it, and one strand is loaded into a machine called <b>Argonaute</b>. The pair (a guide strand inside Argonaute) is called a <b>RISC</b>.'},
 {n:'7 Silencing',t:'7. How a miRNA turns a gene down',f:s7,cap:'The guide wanders until it finds an mRNA with a <b>matching site</b>, usually in the 3′ untranslated tail. Pairing works through the <b>seed</b> (letters 2 to 8). Then the RISC either <b>blocks the ribosomes</b> or helps <b>break the mRNA down</b>. Either way, less protein is made: a dimmer switch, not an off switch.',sp:'The smoking paper on the 3D page asks whether changes in sperm miRNAs line up with changes in sperm mRNAs. A match in the computer is only a prediction of this binding.'},
 {n:'8 Try it',t:'8. Playground: gene activity versus miRNA',f:s8,cap:'Turn the gene up and more mRNA copies appear. Add more miRNA, or more matching sites on the mRNA, and more copies get silenced. Notice that <b>more miRNA means less protein</b>, and <b>less miRNA means more protein</b>. This is a toy model with made-up numbers.',ctl:'play'},
 {n:'9 In sperm',t:'9. Why this is unusual in sperm',f:s9,cap:'Sperm are a special case. They read genes early and then <b>stop</b> as the DNA is packed tight. So the RNA you can measure in mature sperm is mostly <b>leftover</b> from earlier stages. That is why a result like "this mRNA is lower in smokers" does not by itself say what the sperm is doing now. Pick a stage:',ctl:'stage'}
];

/* ---------- controls and loop ---------- */
let step=0, T=0, playing=true, last=performance.now();
const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduce){playing=false;T=4;}
const svg=$('#scene');
$('#steps').innerHTML=STEPS.map((s,i)=>`<button data-i="${i}">${s.n}</button>`).join('');
$('#steps').onclick=e=>{const b=e.target.closest('button');if(b)setStep(+b.dataset.i);};
$('#prev').onclick=()=>setStep(step-1);
$('#next').onclick=()=>setStep(step+1);
$('#pp').onclick=()=>{playing=!playing;$('#pp').textContent=playing?'⏸ Pause':'▶ Play';};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')setStep(step+1);if(e.key==='ArrowLeft')setStep(step-1);});

function buildPlay(){
  const el=$('#ctlPlay');
  el.innerHTML=`<label>Gene activity <input type="range" id="slG" min="0" max="100" value="${PL.gene}"></label>
   <label>miRNA amount <input type="range" id="slM" min="0" max="100" value="${PL.mir}"></label>
   <label>Matching sites on the mRNA <input type="range" id="slS" min="1" max="4" step="1" value="${PL.sites}"></label>
   <div><button data-pre="up">miRNA goes up</button> <button data-pre="down">miRNA goes down</button> <button data-pre="gene">Gene turned up</button> <button data-pre="reset">Reset</button></div>
   <div class="read" id="plRead"></div>`;
  const upd=()=>{const k=calc();PL.gene=+$('#slG').value;PL.mir=+$('#slM').value;PL.sites=+$('#slS').value;const q=calc();
    $('#plRead').innerHTML=`mRNA copies: <b>${q.n}</b> · silenced by miRNA: <b>${Math.round(q.sil*100)}%</b> (${q.silenced} of ${q.n}) · still making protein: <b>${q.active}</b>`;};
  el.oninput=upd; upd();
  el.onclick=e=>{const b=e.target.closest('button[data-pre]');if(!b)return;const m=b.dataset.pre;
    if(m==='up')PL.mir=Math.min(100,PL.mir+35);if(m==='down')PL.mir=Math.max(0,PL.mir-30);if(m==='gene')PL.gene=Math.min(100,PL.gene+30);if(m==='reset'){PL.gene=60;PL.mir=30;PL.sites=2;}
    $('#slG').value=PL.gene;$('#slM').value=PL.mir;$('#slS').value=PL.sites;upd();};
}
function buildStage(){
  const el=$('#ctlStage');
  el.innerHTML=STG.map((s,i)=>`<button data-s="${i}">${s.n}</button>`).join('')+`<div class="read" id="stRead"></div>`;
  const upd=()=>{el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.s===STAGE));$('#stRead').textContent=STG[STAGE].t;};
  el.onclick=e=>{const b=e.target.closest('button');if(b){STAGE=+b.dataset.s;upd();}};upd();
}
function setStep(i){
  step=(i+STEPS.length)%STEPS.length; const S=STEPS[step];
  document.querySelectorAll('#steps button').forEach((b,j)=>b.classList.toggle('on',j===step));
  $('#stTitle').textContent=S.t; $('#stCap').innerHTML=S.cap;
  const sp=$('#stSperm'); if(S.sp){sp.style.display='block';sp.innerHTML='<b>In sperm:</b> '+S.sp;}else sp.style.display='none';
  $('#ctlPlay').style.display=S.ctl==='play'?'flex':'none'; $('#ctlStage').style.display=S.ctl==='stage'?'flex':'none';
  if(S.ctl==='play')buildPlay(); if(S.ctl==='stage')buildStage();
  T=0; last=performance.now(); draw();
}
function draw(){svg.innerHTML=STEPS[step].f(T);}
function loop(now){
  const dt=Math.min(.1,(now-last)/1000); last=now; if(playing) T+=dt;
  draw();
  requestAnimationFrame(loop);
}
window.RNA={setStep,setT:v=>{T=v;draw();},pause:()=>{playing=false;},setStage:i=>{STAGE=i;}};
setStep(0); requestAnimationFrame(loop);
})();
