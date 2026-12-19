/* Smoking section of the 3D page: miRNA -> mRNA diagram, gene detail, link to the model */
(function(){
const box=document.getElementById('smokeMap'); if(!box) return;
const NS='http://www.w3.org/2000/svg';
const UPC='#4ade80', DNC='#fb7185';   // up = green, down = red

/* schematic levels 0..1 (NOT data): [non-smoker, smoker] */
const LV={'miR-23b':[.3,.8],'miR-520d-3p':[.8,.35],'other':[.3,.7],
  ODZ3:[.8,.45],B3GAT3:[.8,.45],CNGB1:[.8,.45],PKD2:[.35,.8],HNRNPL:[.8,.5],OASL:[.8,.5]};

const nodes={
  'miR-23b':{x:20,y:95,w:170,kind:'mir',lab:'miR-23b ',ar:'▲',after:' in smokers'},
  'miR-520d-3p':{x:20,y:255,w:170,kind:'mir',lab:'miR-520d-3p ',ar:'▼',after:' in smokers'},
  'other':{x:20,y:340,w:170,kind:'mir',lab:'other miRNA(s) ',ar:'▲',after:'',dash:1},
  ODZ3:{x:470,y:40,w:200,kind:'gene'},B3GAT3:{x:470,y:95,w:200,kind:'gene'},CNGB1:{x:470,y:150,w:200,kind:'gene'},
  PKD2:{x:470,y:255,w:200,kind:'gene'},HNRNPL:{x:470,y:325,w:200,kind:'gene'},OASL:{x:470,y:375,w:200,kind:'gene'}
};
const links=[['miR-23b','ODZ3'],['miR-23b','B3GAT3'],['miR-23b','CNGB1'],['miR-520d-3p','PKD2'],['other','HNRNPL'],['other','OASL']];
const H=26;
let state=0, sel=null;

function el(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
const svg=el('svg',{viewBox:'0 0 700 420',role:'img','aria-label':'miRNA to mRNA map for smoking'},box);
svg.style.width='100%';
const gL=el('g',{},svg), gN=el('g',{},svg);
const bars={}, lines={};

/* arrows: repression (⊣) */
links.forEach(([a,b])=>{
  const A=nodes[a],B=nodes[b];
  const x1=A.x+A.w,y1=A.y+H/2,x2=B.x-8,y2=B.y+H/2;
  const l=el('line',{x1,y1,x2,y2,stroke:'#94a3b8','stroke-linecap':'round'},gL);
  l.style.transition='stroke-width .6s,opacity .6s';
  if(a==='other') l.setAttribute('stroke-dasharray','5 5');
  lines[a+'>'+b]=l;
  el('line',{x1:x2,y1:y2-8,x2:x2,y2:y2+8,stroke:'#94a3b8','stroke-width':3},gL); // blunt end
});
Object.keys(nodes).forEach(k=>{
  const n=nodes[k], g=el('g',{'data-k':k,style:n.kind==='gene'?'cursor:pointer':''},gN);
  el('rect',{x:n.x,y:n.y,width:n.w,height:H,rx:6,fill:'#0f1a2b',stroke:n.dash?'#64748b':'#334155','stroke-dasharray':n.dash?'4 3':''},g).setAttribute('class','nbox');
  const bar=el('rect',{x:n.x+2,y:n.y+H-8,width:0,height:6,rx:3,fill:'#94a3b8'},g);
  bar.style.transition='width .6s,fill .6s'; bars[k]=bar;
  const t=el('text',{x:n.x+8,y:n.y+16,fill:'#e2e8f0','font-size':12.5},g);
  if(n.kind==='gene'){t.textContent=k;}else{t.textContent=n.lab;const a=el('tspan',{fill:n.ar==='▲'?UPC:DNC,'font-weight':700},t);a.textContent=n.ar;const z=el('tspan',{},t);z.textContent=n.after;}
  n.t=t;
  if(n.kind==='gene'){const ar=el('text',{x:n.x+n.w-8,y:n.y+17,'text-anchor':'end','font-size':14,'font-weight':700},g);n.ar=ar;}
});
el('text',{x:20,y:20,fill:'#94a3b8','font-size':11.5},svg).textContent='miRNA (a small RNA that switches genes down)';
el('text',{x:470,y:20,fill:'#94a3b8','font-size':11.5},svg).textContent='mRNA found in sperm';
el('text',{x:230,y:215,fill:'#64748b','font-size':11},svg).textContent='⊣ = predicted to repress';

function draw(){
  Object.keys(nodes).forEach(k=>{
    const n=nodes[k], v=LV[k][state], w=Math.max(4,(n.w-4)*v);
    bars[k].style.width=w+'px';
    if(n.kind==='mir'){const up=(k==='miR-520d-3p')?state===0:state===1; bars[k].setAttribute('fill',(LV[k][1]>LV[k][0])?(state?UPC:'#94a3b8'):(state?DNC:'#94a3b8'));}
    else{
      const diff=LV[k][1]-LV[k][0], d=state?(diff>0?'up':'down'):null;
      bars[k].setAttribute('fill',d==='up'?UPC:d==='down'?DNC:'#94a3b8');
      n.ar.textContent=d==='up'?'▲':d==='down'?'▼':'';
      n.ar.style.fill=(d==='up'?UPC:DNC);
    }
  });
  links.forEach(([a,b])=>{
    const w=1+LV[a][state]*6;
    lines[a+'>'+b].style.strokeWidth=w; lines[a+'>'+b].style.opacity=a==='other'?.55:1;
  });
  document.querySelectorAll('#smokeSeg button').forEach((b,i)=>b.classList.toggle('on',i===state));
  document.getElementById('smokeCap').textContent=state
    ?'Smoker: miR-23b is higher, so its predicted targets ODZ3, B3GAT3 and CNGB1 are lower. miR-520d-3p is lower, so its predicted target PKD2 is higher.'
    :'Non-smoker: the baseline. The bars show relative levels in this drawing, not measured values.';
  gN.querySelectorAll('.nbox').forEach(r=>r.setAttribute('stroke',r.parentNode.dataset.k===sel?'#5eead4':(nodes[r.parentNode.dataset.k].dash?'#64748b':'#334155')));
}
document.querySelectorAll('#smokeSeg button').forEach((b,i)=>b.onclick=()=>{state=i;draw();});

/* gene list + detail */
const list=document.getElementById('smokeList'), det=document.getElementById('smokeDetail');
list.innerHTML=Object.keys(SMOKE.genes).map(k=>{const v=SMOKE.genes[k];
  return `<button data-g="${k}"><b>${k}</b> <span style="color:${v.dir==='up'?UPC:DNC}">${v.dir==='up'?'▲':'▼'}</span></button>`}).join('');
function showGene(k){
  sel=k; const v=SMOKE.genes[k];
  const mir=v.mir?`Predicted target of <b>${v.mir}</b>${SMOKE.mirs[v.mir].dir==='up'?' (higher in smokers)':' (lower in smokers)'}.`
    :'Its miRNA partner is shown in Figure 5 of the paper; I could not read it reliably from the figure, so check the original.';
  det.innerHTML=`<h3 style="margin:0 0 4px">${v.name}</h3>
    <p style="margin:0 0 6px"><span style="color:${v.dir==='up'?UPC:DNC}"><b>${v.dir==='up'?'▲ Higher':'▼ Lower'} in smokers</b></span> · uncorrected p = ${v.p}</p>
    <p style="margin:0 0 6px">${v.fn}</p><p style="margin:0 0 6px">${mir}</p>
    ${v.part?`<p class="sub" style="margin:0"><a href="#" id="smokeGo">Show on the 3D sperm ↑</a> (the paper does not show where in human sperm PKD2 sits; this marks the tail membrane as a guide).</p>`
      :`<p class="sub" style="margin:0">The paper does not place this gene on a specific sperm part, so it is not drawn on the model.</p>`}`;
  document.querySelectorAll('#smokeList button').forEach(b=>b.classList.toggle('on',b.dataset.g===k));
  const go=document.getElementById('smokeGo');
  if(go) go.onclick=e=>{e.preventDefault();window.scrollTo({top:document.getElementById('view3d').offsetTop-60,behavior:'smooth'});
    if(window.S3D){S3D.fly(v.region);S3D.setHighlight(v.part);S3D.ST.pinned=v.part;
      const btn=document.querySelector(`#regions button[data-r=${v.region}]`);if(btn)btn.click();
      if(window.showPartInfo)window.showPartInfo(v.part,true);}};
  draw();
}
list.onclick=e=>{const b=e.target.closest('button');if(b)showGene(b.dataset.g);};
gN.addEventListener('click',e=>{const g=e.target.closest('g[data-k]');if(g&&SMOKE.genes[g.dataset.k])showGene(g.dataset.k);});

draw(); showGene('PKD2');
})();
