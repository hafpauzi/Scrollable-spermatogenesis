/* All content lives here so it is easy to edit / extend. */
const DURATION = 45;      // seconds for autoplay of the whole process
const HUMAN_DAYS = 74;    // approximate duration in humans
const MAT = '#ff5d8f', PAT = '#38bdf8';

const STAGES = [
  {id:'sg',  name:'Spermatogonia',          a:0,   b:.14, col:'#fcd34d', proc:'Mitosis',                      ploidy:'2n · 2C',
   text:'Diploid stem cells sit on the basal lamina in the basal compartment. Each mitotic division gives one daughter that stays as a stem cell (self-renewal) and one that commits to differentiate. This is what keeps sperm production going for life.'},
  {id:'psc', name:'Primary spermatocyte',   a:.14, b:.30, col:'#fb923c', proc:'DNA replication → prophase I', ploidy:'2n · 4C',
   text:'After S-phase the DNA is doubled but the cell is still diploid. Homologous chromosomes pair (synapsis) and swap segments by crossing over, the source of genetic recombination. Early in this stage the cell crosses the blood–testis barrier, which Sertoli-cell tight junctions open and reseal around it. Prophase I is very long (roughly three weeks).'},
  {id:'mei1',name:'Meiosis I',              a:.30, b:.42, col:'#fb923c', proc:'Reductional division',         ploidy:'2n·4C → n·2C',
   text:'Homologous chromosomes separate (sister chromatids stay together). Each daughter gets one chromosome from each pair, so ploidy is halved. Errors here (nondisjunction) produce aneuploid sperm.'},
  {id:'ssc', name:'Secondary spermatocytes',a:.42, b:.48, col:'#a3e635', proc:'Interphase (no S-phase)',      ploidy:'n · 2C',
   text:'Very short-lived, so rarely seen in tissue sections. There is no DNA replication before the second division. Each chromosome still has two sister chromatids, now carrying recombined segments.'},
  {id:'mei2',name:'Meiosis II',             a:.48, b:.58, col:'#a3e635', proc:'Equational division',          ploidy:'n·2C → n·1C',
   text:'Like a mitosis without S-phase: sister chromatids separate. Each primary spermatocyte ends up as four haploid round spermatids. The daughters stay linked by cytoplasmic bridges, so they develop in synchrony.'},
  {id:'rst', name:'Round spermatids',       a:.58, b:.64, col:'#34d399', proc:'Haploid, no more division',    ploidy:'n · 1C',
   text:'Small haploid cells. The programme now switches from cell division to remodelling the cell into a sperm.'},
  {id:'spg', name:'Spermiogenesis',         a:.64, b:.92, col:'#2dd4bf', proc:'Differentiation',              ploidy:'n · 1C',
   text:'The Golgi builds the acrosome cap over the nucleus. Chromatin condenses as histones are swapped for protamines, shrinking the head. A flagellum grows from the centriole, mitochondria gather in the midpiece, and most cytoplasm is shed as a residual body that Sertoli cells phagocytose. Heads point toward the base, tails toward the lumen.'},
  {id:'spz', name:'Spermiation',            a:.92, b:1.01,col:'#a78bfa', proc:'Release into lumen',           ploidy:'n · 1C',
   text:'Sertoli cells release the mature spermatids into the lumen as spermatozoa. They are not yet fully functional: motility is acquired in the epididymis and capacitation happens in the female tract.'}
];

/* ---------- sperm anatomy ---------- */
// layer = which toggle controls it; col = colour dot in the list
const PARTS = {
  acrosome: {name:'Acrosome', layer:'acrosome', col:'#fde68a',
    text:'Golgi-derived, membrane-bound cap holding hydrolytic enzymes (e.g. acrosin, hyaluronidase). At the egg coat the acrosome reaction releases them so the sperm can get through and fuse with the egg. No acrosome = round-headed sperm (globozoospermia).'},
  dna: {name:'Nuclear DNA (protamine-packed)', layer:'dna', col:'#67e8f9',
    text:'The haploid genome (n = 23 in humans) in a very compact, transcriptionally silent nucleus. Most histones are replaced by protamines (PRM1/PRM2), coiling DNA into toroids of roughly 50 kb. Poor protamination or DNA fragmentation is linked to male infertility.'},
  histones: {name:'Retained histones', layer:'dna', col:'#fbbf24',
    text:'A minority of the genome (roughly 5–15% in humans, approximate) keeps its histones, enriched at regions such as developmental gene promoters. Their epigenetic marks may help guide early embryo gene regulation.'},
  rna: {name:'Sperm RNAs', layer:'rna', col:'#4ade80',
    text:'Transcription is silent, yet sperm carry a small RNA cargo: miRNAs, piRNAs, tRNA-derived fragments and some mRNA fragments, loaded during spermatogenesis and epididymal transit. They are delivered to the egg at fertilisation and are implicated in early development. Altered sperm miRNA profiles are being studied as markers of sperm quality.'},
  pt: {name:'Perinuclear theca', layer:'membrane', col:'#94a3b8',
    text:'A protein shell between nucleus and plasma membrane. It carries oocyte-activating factors such as PLCζ, which triggers calcium oscillations in the egg.'},
  centrioles: {name:'Centrioles & connecting piece', layer:'centriole', col:'#f0abfc',
    text:'The proximal centriole sits in the connecting piece next to the basal plate; the distal centriole forms the base of the axoneme. In humans the sperm centrosome contributes to the zygote\'s first spindle. Segmented columns anchor head to tail (failure = acephalic, "pinhead" sperm).'},
  mito: {name:'Mitochondrial sheath', layer:'mito', col:'#fb923c',
    text:'Mitochondria wound helically around the axoneme (roughly 50–75 per sperm in humans, approximate) make ATP by oxidative phosphorylation. Their mtDNA is normally eliminated after fertilisation, so mitochondrial DNA is maternally inherited. Midpiece defects reduce motility (asthenozoospermia).'},
  annulus: {name:'Annulus', layer:'fs', col:'#fda4af',
    text:'A septin-based ring that marks the end of the midpiece. It acts as a diffusion barrier and mechanical support; defects give bent, poorly motile tails.'},
  odf: {name:'Outer dense fibres', layer:'axo', col:'#94a3b8',
    text:'Nine stiff fibres around the axoneme (seven in the principal piece, where fibres 3 and 8 are replaced by the fibrous-sheath columns). They add elasticity and protect the tail from shear.'},
  axo: {name:'Axoneme (9+2)', layer:'axo', col:'#e2e8f0',
    text:'Core of the flagellum: nine microtubule doublets around a central pair. Dynein arms use ATP to slide the doublets, producing the whip-like beat.'},
  fs: {name:'Fibrous sheath', layer:'fs', col:'#a78bfa',
    text:'The rib-and-column cage of the principal piece. It scaffolds glycolytic enzymes and signalling proteins (local ATP supply) and shapes the beat. Fibrous-sheath dysplasia gives short, stumpy tails. The membrane here also carries the CatSper calcium channel needed for hyperactivated motility.'}
};

const REGIONS = {
  whole:     {name:'Whole sperm',   size:'~55–60 µm total, schematic and not to scale', parts:['acrosome','dna','rna','centrioles','mito','fs','axo'],
              text:'Click a region on the sperm, use the buttons, or hover any structure. Toggle layers to peel the cell apart.'},
  head:      {name:'Head',          size:'~5 µm long', parts:['acrosome','dna','histones','rna','pt'],
              text:'Almost entirely nucleus. Delivers the paternal genome, plus the RNA and epigenetic cargo, to the egg.'},
  neck:      {name:'Neck',          size:'~1 µm', parts:['centrioles'],
              text:'The hinge that attaches the tail to the head and houses the centrioles.'},
  mid:       {name:'Midpiece',      size:'~5–7 µm', parts:['mito','odf','axo','annulus'],
              text:'The power station: a mitochondrial helix around the 9+2 axoneme.'},
  principal: {name:'Principal piece',size:'~45 µm', parts:['fs','odf','axo'],
              text:'The longest part of the tail, braced by the fibrous sheath. Most of the swimming force is generated here.'},
  end:       {name:'End piece',    size:'~5 µm', parts:['axo'],
              text:'Just axoneme and membrane, tapering to the tip.'}
};
