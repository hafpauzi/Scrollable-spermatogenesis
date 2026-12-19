/* Genes per sperm part + smoking study data. Shared by the 3D page and the 2D explorer.
   STARTER LIST written from general knowledge: check each gene on UniProt / in papers before presenting. */
const GENE_NOTE = 'Starter list from general knowledge. Check each gene on UniProt or in the papers before you cite it.';
const up = g => `https://www.uniprot.org/uniprotkb?query=gene_exact:${g}+AND+organism_id:9606`;

const GENES = {
  acrosome: [
    {g:'ACR',    p:'Acrosin',                       d:'Protease stored in the acrosome; released at the egg coat.'},
    {g:'SPACA1', p:'Sperm acrosome-associated 1',   d:'Acrosome membrane protein; loss in mice gives round-headed sperm.'},
    {g:'ZPBP',   p:'Zona pellucida binding protein',d:'Acrosomal protein linked to binding the egg coat.'},
    {g:'DPY19L2',p:'Dpy-19-like 2',                 d:'Needed to attach the acrosome to the nucleus; mutations are a known cause of round-headed sperm (globozoospermia).'}
  ],
  dna: [
    {g:'PRM1', p:'Protamine 1',  d:'Main protamine; packs DNA into toroids.', on:'round/elongating spermatids'},
    {g:'PRM2', p:'Protamine 2',  d:'Second protamine; made as a precursor and trimmed. PRM1:PRM2 balance matters.', on:'round/elongating spermatids'},
    {g:'TNP1', p:'Transition protein 1', d:'Temporary packer that helps swap histones for protamines.', on:'elongating spermatids'},
    {g:'TNP2', p:'Transition protein 2', d:'Same job as TNP1; works alongside it.', on:'elongating spermatids'}
  ],
  pt: [
    {g:'PLCZ1',p:'Phospholipase C zeta 1', d:'Sperm factor that triggers calcium oscillations in the egg to activate it.'}
  ],
  centrioles: [
    {g:'SUN5',   p:'SUN domain 5',   d:'Anchors the head to the tail; mutations give headless (acephalic) sperm.'},
    {g:'PMFBP1', p:'Polyamine modulated factor 1 binding protein 1', d:'Also at the head-tail junction; mutations give headless sperm.'}
  ],
  mito: [
    {g:'SPATA19',p:'Spermatogenesis associated 19', d:'Mitochondrial-sheath protein; its loss disturbs sheath organisation in mice.'},
    {g:'MT-CO1', p:'Cytochrome c oxidase subunit I (mtDNA)', d:'One of the genes on the mitochondrial DNA that drive ATP production.'}
  ],
  annulus: [
    {g:'SEPTIN4', p:'Septin 4',  d:'Septin of the annulus; its loss gives a bent, stiff tail.'},
    {g:'SEPTIN12',p:'Septin 12', d:'Annulus septin; mutations linked to defective sperm and weak motility.'}
  ],
  odf: [
    {g:'ODF1', p:'Outer dense fibre protein 1', d:'Major outer dense fibre protein (also called HSPB10).', on:'spermatids'},
    {g:'ODF2', p:'Outer dense fibre protein 2 (cenexin)', d:'Also sits at centrioles; part of the fibres and the tail base.'}
  ],
  axo: [
    {g:'DNAH1', p:'Dynein axonemal heavy chain 1', d:'Part of the dynein arms that slide the doublets; mutations give short, coiled tails (MMAF).'},
    {g:'CFAP43',p:'Cilia and flagella associated protein 43', d:'Axoneme protein; mutations give multiple morphological abnormalities of the flagella.'},
    {g:'CFAP44',p:'Cilia and flagella associated protein 44', d:'Partner of CFAP43; same type of tail defect.'}
  ],
  fs: [
    {g:'AKAP4',  p:'A-kinase anchoring protein 4', d:'Main structural protein of the fibrous sheath; anchors signalling proteins.', on:'late spermatids'},
    {g:'AKAP3',  p:'A-kinase anchoring protein 3', d:'Fibrous sheath anchor protein, works with AKAP4.'},
    {g:'CABYR',  p:'Calcium binding tyrosine phosphorylation regulated', d:'Fibrous sheath protein linked to capacitation and calcium signalling.'},
    {g:'GAPDHS', p:'Sperm-specific GAPDH', d:'Glycolytic enzyme bound to the sheath; makes ATP locally along the tail.'}
  ],
  membrane: [
    {g:'IZUMO1', p:'Izumo 1', d:'Head membrane protein; binds JUNO on the egg for fusion.'},
    {g:'CATSPER1',p:'CatSper channel (CATSPER1-4)', d:'Calcium channel in the principal piece membrane; drives hyperactivated motility.'},
    {g:'SPAM1',  p:'Sperm adhesion molecule 1 (PH-20)', d:'Hyaluronidase on the sperm surface; helps get through the cumulus.'}
  ]
};

/* ---- smoking study: Metzler-Guillemain et al. 2015, Syst Biol Reprod Med 61(3):139-149 ----
   Pilot study: 8 smokers vs 8 non-smokers (mRNA array on 6 vs 5). p-values are uncorrected t-test values (Table 3).
   miRNA to mRNA links are TargetScan predictions, not proven. */
const SMOKE = {
  cite:'Metzler-Guillemain et al. 2015, Syst Biol Reprod Med 61(3):139–149',
  genes: {
    ODZ3:  {dir:'down', name:'Teneurin-3 (ODZ3)', p:'3.2e-3', mir:'miR-23b',
            fn:'Cell-adhesion membrane protein known from neurons; possible signal transducer.', part:null},
    B3GAT3:{dir:'down', name:'Glucuronyltransferase I (B3GAT3)', p:'9.6e-3', mir:'miR-23b',
            fn:'Enzyme that builds sugar chains on proteoglycans. Listed as "membrane" in Gene Ontology.', part:null},
    CNGB1: {dir:'down', name:'Cyclic-nucleotide-gated channel β1 (CNGB1)', p:'5.4e-4', mir:'miR-23b',
            fn:'Cation channel subunit switched by cyclic nucleotides. Best known from photoreceptors.', part:null},
    HNRNPL:{dir:'down', name:'hnRNP L (HNRNPL)', p:'3.2e-3', mir:null,
            fn:'mRNA-processing factor present in spermatids; linked to the control of apoptosis during spermatogenesis.', part:null},
    OASL:  {dir:'down', name:'2′-5′-oligoadenylate synthetase-like (OASL)', p:'1.0e-3', mir:null,
            fn:'Antiviral defence gene that binds double-stranded RNA.', part:null},
    PKD2:  {dir:'up',   name:'Polycystin-2 (PKD2)', p:'7.9e-3', mir:'miR-520d-3p',
            fn:'Calcium channel found in cilia and flagella. In fruit flies it is needed for sperm to swim in the right direction.',
            part:'membrane', region:'principal'}
  },
  mirs: {
    'miR-23b':     {dir:'up',   targets:['ODZ3','B3GAT3','CNGB1'],
                    note:'Higher in smokers on the array. The paper lists it as miR-23b in the text but miR-23b* in Table 5: check the original.'},
    'miR-520d-3p': {dir:'down', targets:['PKD2'],
                    note:'Lower in smokers on the array and confirmed by qPCR (about 2–4× lower).'}
  }
};

/* html for the "Key genes" block of a part; opts.smoke adds the smoking tag */
function geneHTML(part, smokeOn){
  const L = GENES[part] || [];
  let h = '';
  const sm = Object.entries(SMOKE.genes).filter(([k,v])=>v.part===part);
  if(smokeOn && sm.length){
    h += sm.map(([k,v])=>`<div class="smk"><b>${k}</b> mRNA was <b>${v.dir==='up'?'higher ▲':'lower ▼'}</b> in smokers (${SMOKE.cite}). ${v.fn}</div>`).join('');
  }
  if(!L.length) return h;
  h += '<div class="genes"><b>Key genes and proteins</b><ul>' +
    L.map(x=>`<li><a href="${up(x.g)}" target="_blank" rel="noopener">${x.g}</a> <span class="gp">${x.p}</span><br>${x.d}${x.on?` <i>Made in ${x.on}.</i>`:''}</li>`).join('') +
    `</ul><div class="sub">${GENE_NOTE}</div></div>`;
  return h;
}
