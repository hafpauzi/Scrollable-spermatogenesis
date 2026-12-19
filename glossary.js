/* Glossary section: built from GLOSS, searchable. Needs data.js */
(function(){
const list=document.getElementById('glossList'), box=document.getElementById('glossFilter');
const items=Object.values(GLOSS).filter(g=>g.g).sort((a,b)=>a.t.localeCompare(b.t));
list.innerHTML=items.map(g=>`<div class="gi" data-s="${(g.t+' '+g.d).toLowerCase().replace(/"/g,'')}"><b>${g.t}</b><p>${g.d}</p>${g.o?`<p class="o"><i>Where it comes from:</i> ${g.o}</p>`:''}</div>`).join('');
box.addEventListener('input',()=>{const q=box.value.trim().toLowerCase();
  list.querySelectorAll('.gi').forEach(d=>d.style.display=(!q||d.dataset.s.includes(q))?'':'none');});
})();
