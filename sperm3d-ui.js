/* Controls for the 3D sperm page. Needs sperm3d.js (window.S3D) and data.js */
(function(){
const $=s=>document.querySelector(s), S=window.S3D, ST=S.ST;

/* ---- motility mode ---- */
function setMode(m){
  ST.mode=m;
  document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('#modeText').textContent=MODES[m].text;
  speedLabel();
}
function speedLabel(){
  const f=MODES[ST.mode].f;
  $('#speedLabel').textContent=f?`Real beat ≈ ${f}/s, shown at ${ST.speed.toFixed(2)}× → ${(f*ST.speed).toFixed(1)} beats per second on screen`:'No beat';
}
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#speed').oninput=e=>{ST.speed=+e.target.value;speedLabel();};
$('#helix').onchange=e=>ST.helix=e.target.checked;
$('#swim').onchange=e=>ST.swim=e.target.checked;
$('#act').onchange=e=>{ST.activity=e.target.checked;$('#actKey').style.display=e.target.checked?'block':'none';};
$('#atp').onchange=e=>ST.atp=e.target.checked;
$('#spin').onchange=e=>{S.controls.autoRotate=e.target.checked;S.controls.autoRotateSpeed=1.4;};

/* ---- camera regions ---- */
const RMAP={whole:'whole',head:'head',neck:'neck',mid:'mid',principal:'principal',end:'end'};
document.querySelectorAll('#regions button').forEach(b=>b.onclick=()=>{
  S.fly(RMAP[b.dataset.r]);
  document.querySelectorAll('#regions button').forEach(x=>x.classList.toggle('on',x===b));
  const R=REGIONS[b.dataset.r];$('#regTitle').textContent=R.name;$('#regSize').textContent=R.size;$('#regText').textContent=R.text;
});

/* ---- layers ---- */
document.querySelectorAll('#layers input').forEach(cb=>cb.onchange=()=>S.setLayer(cb.dataset.l,cb.checked));

/* ---- acrosome reaction ---- */
let arOn=false;
$('#ar').onclick=()=>{arOn=!arOn;arOn?S.startAR():S.resetAR();$('#ar').textContent=arOn?'↺ Reset acrosome':'▶ Trigger acrosome reaction';};

/* ---- hover / click on a part ---- */
const info=$('#partInfo'); let shown=null, smokeOn=false;
function show(part){
  if(part===shown)return;shown=part;S.setHighlight(part);
  if(!part){info.style.display='none';$('#tip3d').style.display='block';return;}
  info.style.display='block';$('#tip3d').style.display='none';
  const P=PARTS[part];
  info.innerHTML=`<h2 style="color:${P.col}">${P.name}</h2><p>${P.text}</p><p class="mv"><b>How it moves:</b> ${MOTION[part]||''}</p>`+geneHTML(part,smokeOn);
}
window.showPartInfo=(part,pin)=>{shown=null;if(pin)ST.pinned=part;show(part);};
let pend=null;
S.dom.addEventListener('pointermove',e=>{
  if(ST.pinned)return;pend=e;
  if(!pend._q){requestAnimationFrame(()=>{const h=S.pick(pend);show(h?h.part:null);pend=null;});pend._q=1;}
});
S.dom.addEventListener('click',e=>{
  const h=S.pick(e);
  if(h){ST.pinned=h.part;show(h.part);S.dom.style.cursor='default';}else{ST.pinned=null;show(null);}
});
S.dom.addEventListener('pointerleave',()=>{if(!ST.pinned)show(null);});

$('#smokeTog').onchange=e=>{smokeOn=e.target.checked;$('#smoke').style.display=smokeOn?'block':'none';
  if(smokeOn)$('#smoke').scrollIntoView({behavior:'smooth',block:'start'});const k=shown;shown=null;show(k);};
setMode('active');speedLabel();show(null);
})();
