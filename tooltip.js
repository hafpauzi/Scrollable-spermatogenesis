/* Hover (or tap) any element with data-gloss="key" (or a tubule cell with data-stage) to see its definition. Needs data.js */
(function(){
const tip=document.createElement('div'); tip.id='tip'; document.body.appendChild(tip);
let cur=null;
const html=k=>{const g=GLOSS[k]; if(!g) return '';
  return `<b>${g.t}</b><p>${g.d}</p>${g.o?`<p class="o"><i>Where it comes from:</i> ${g.o}</p>`:''}`;};
const keyOf=el=>{const e=el&&el.closest&&el.closest('[data-gloss],[data-stage]'); return e?(e.dataset.gloss||STAGE_TERM[e.dataset.stage]||null):null;};
const hide=()=>{cur=null;tip.style.display='none';};
function show(e){
  const k=keyOf(e.target);
  if(!k||!GLOSS[k]){hide();return;}
  if(k!==cur){cur=k;tip.innerHTML=html(k);}
  tip.style.display='block';
  const w=tip.offsetWidth,h=tip.offsetHeight;
  let x=e.clientX+16, y=e.clientY+18;
  if(x+w>innerWidth-8) x=e.clientX-w-16;
  if(y+h>innerHeight-8) y=e.clientY-h-14;
  tip.style.left=Math.max(8,x)+'px'; tip.style.top=Math.max(8,y)+'px';
}
document.addEventListener('pointermove',show);
document.addEventListener('pointerdown',show);
document.addEventListener('pointerleave',hide);
addEventListener('scroll',hide,{passive:true});
})();
