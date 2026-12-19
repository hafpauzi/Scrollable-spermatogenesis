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

/* ---------- glossary: used by hover tooltips AND the glossary section ----------
   t = term, d = definition, o = "where it comes from" (optional), g = show in glossary list */
const GLOSS = {
  /* --- tubule structure --- */
  sertoli:{t:'Sertoli cell', g:1,
    d:'The "nurse" cell of the testis. A tall somatic cell stretching from the basal lamina to the lumen that holds, feeds and protects developing germ cells. It builds the blood–testis barrier, eats the residual bodies, and finally releases mature sperm (spermiation). It also makes factors such as inhibin B (feedback to the pituitary) and androgen-binding protein.',
    o:'Not a germ cell. It develops in the fetal gonad from supporting-cell precursors of the genital ridge: the Y-chromosome gene SRY switches on SOX9, which turns these cells into Sertoli cells (in a female they become granulosa cells). They stop dividing around puberty.'},
  lamina:{t:'Basal lamina', g:1,
    d:'A thin sheet of extracellular matrix (collagen IV, laminin and other proteins) that forms the floor of the tubule wall. "Basal" means at the base; "lamina" means a thin layer. It separates the tubule from the tissue outside it, and spermatogonia and Sertoli cells sit directly on it.',
    o:'Made mainly by the Sertoli cells and the peritubular myoid cells (flat smooth-muscle-like cells that wrap the tubule).'},
  lumen:{t:'Lumen', g:1,
    d:'The hollow centre of the seminiferous tubule. Mature sperm are released here (in fluid made by Sertoli cells) and flow on to the rete testis and epididymis.'},
  btb:{t:'Blood–testis barrier (BTB)', g:1,
    d:'Tight junctions between neighbouring Sertoli cells, near the base of the wall. They split the wall into a basal and an adluminal compartment and seal off the cells undergoing meiosis. This keeps the immune system from attacking sperm cells, which carry new proteins that appear only after puberty, and controls which nutrients and hormones get in.',
    o:'Assembled by Sertoli cells at puberty. Germ cells cross it at the preleptotene/leptotene stage while the junctions above and below open and reseal in turn.'},
  basal:{t:'Basal compartment', g:1,
    d:'The part of the wall below the blood–testis barrier, next to the basal lamina. It holds spermatogonia and the youngest primary spermatocytes and is open to the blood and lymph supply.'},
  adluminal:{t:'Adluminal compartment', g:1,
    d:'The part of the wall above the blood–testis barrier, facing the lumen. Meiotic and post-meiotic cells live here, sealed off from blood and the immune system and fed through the Sertoli cells.'},
  interstitium:{t:'Interstitium', g:1,
    d:'The tissue between the tubules: capillaries, lymph spaces, connective tissue, immune cells, and the Leydig cells.'},
  leydig:{t:'Leydig cells', g:1,
    d:'Cells in the interstitium that make testosterone when stimulated by LH from the pituitary. Testosterone, together with FSH, drives spermatogenesis, and it is also the main male sex hormone.',
    o:'Somatic cells that develop from progenitor cells in the gonadal connective tissue (interstitium). A first wave works in the fetus and the adult population matures at puberty.'},
  /* --- cells and processes --- */
  stem:{t:'Spermatogonial stem cell', g:1,
    d:'A diploid cell on the basal lamina that divides by mitosis to renew itself and to supply new cells for differentiation. This is why a man can make sperm throughout his life.'},
  spermatogonium:{t:'Spermatogonium', g:1,
    d:'The earliest cell of the sperm lineage in the adult tubule: diploid (2n) and sitting on the basal lamina. It divides by mitosis.',
    o:'Descends from primordial germ cells, which form in the very early embryo, migrate to the developing gonad and become gonocytes, then spermatogonia.'},
  primary_spermatocyte:{t:'Primary spermatocyte', g:1,
    d:'A spermatogonium that has committed to meiosis. It replicates its DNA (2n, 4C) and spends about three weeks in prophase I, during which homologous chromosomes pair and cross over. It is the biggest cell in the sequence.'},
  meiosis1:{t:'Meiosis I', g:1,
    d:'The first meiotic division, called the reductional division. Homologous chromosomes are pulled apart, so the cells go from diploid to haploid. One primary spermatocyte gives two secondary spermatocytes.'},
  secondary_spermatocyte:{t:'Secondary spermatocyte', g:1,
    d:'Haploid (n) but still with doubled chromosomes (2C). It lives only hours and goes straight into meiosis II with no DNA replication.'},
  meiosis2:{t:'Meiosis II', g:1,
    d:'The second meiotic division, called the equational division. Sister chromatids separate, like a mitosis without a preceding S-phase. Each secondary spermatocyte gives two spermatids.'},
  spermatid:{t:'Spermatid', g:1,
    d:'A small haploid (n, 1C) cell produced by meiosis II. It does not divide any more. It is remodelled into a sperm by spermiogenesis.'},
  spermiogenesis:{t:'Spermiogenesis', g:1,
    d:'The transformation of a round spermatid into a sperm: acrosome formation, chromatin condensation (histones replaced by protamines), flagellum growth, mitochondria packed into the midpiece, and shedding of excess cytoplasm.'},
  spermatozoon:{t:'Spermatozoon (sperm)', g:1,
    d:'The mature sperm cell released into the lumen. It has a head with the genome and acrosome, a midpiece full of mitochondria, and a tail. It still has to mature in the epididymis before it can swim well.'},
  residual:{t:'Residual body', g:1,
    d:'The packet of excess cytoplasm and organelles a spermatid sheds as it condenses. Sertoli cells engulf and digest it (phagocytosis).'},
  acrosome_cap:{t:'Acrosome', g:0,
    d:'A cap over the front of the nucleus, built by the Golgi apparatus, holding enzymes used to get through the egg\'s coat at fertilisation.'},
  flagellum:{t:'Flagellum (tail)', g:0,
    d:'Grows from the centriole of the spermatid. Its core is the axoneme, nine pairs of microtubules around a central pair, which beats to propel the sperm.'},
  ploidy:{t:'n, 2n, 1C, 2C, 4C: what do they mean?', g:1,
    d:'n = number of chromosome sets (humans: n = 23 chromosomes, 2n = 46). C = amount of DNA compared with a haploid genome. So a spermatogonium is 2n, 2C; after DNA replication a primary spermatocyte is 2n, 4C; a secondary spermatocyte is n, 2C (each chromosome still has two chromatids); a spermatid is n, 1C.'},
  /* --- zoomed-out anatomy --- */
  testis:{t:'Testis', g:1,
    d:'The male gonad. It makes sperm (in the seminiferous tubules) and testosterone (in the Leydig cells), and hangs in the scrotum, where it stays a few degrees cooler than the body.'},
  tunica:{t:'Tunica albuginea', g:1,
    d:'The tough white fibrous capsule around the testis. It sends septa inward that divide the testis into lobules.'},
  seminiferous:{t:'Seminiferous tubules', g:1,
    d:'Tightly coiled tubes packed inside each testis lobule, 1–4 per lobule. Spermatogenesis happens in their walls. Laid end to end the tubules of one testis would stretch hundreds of metres.'},
  rete:{t:'Rete testis', g:1,
    d:'A network of small channels in the middle of the testis (mediastinum) that collects sperm from the seminiferous tubules and passes them toward the epididymis.'},
  epididymis:{t:'Epididymis', g:1,
    d:'A single, very long, tightly coiled tube lying on the back of the testis. Sperm spend about 2 weeks here, maturing and gaining motility, and are stored in its tail.'},
  vas:{t:'Vas deferens', g:1,
    d:'The muscular duct that carries sperm from the epididymis up and around to join the urethra at ejaculation. This is the tube cut in a vasectomy.'},
  myoid:{t:'Peritubular myoid cells', g:1,
    d:'Flat, smooth-muscle-like cells wrapped around each tubule. Their contractions help push the non-motile sperm along the tubule.'},
  /* --- extra terms (glossary list only) --- */
  mitosis:{t:'Mitosis', g:1, d:'Cell division that makes two genetically identical daughter cells with the same chromosome number as the parent.'},
  meiosis:{t:'Meiosis', g:1, d:'Two successive divisions after one round of DNA replication, producing four genetically different haploid cells. It halves the chromosome number so fertilisation restores it.'},
  crossing:{t:'Crossing over', g:1, d:'Exchange of segments between maternal and paternal homologous chromosomes in prophase I. It shuffles the genes so each sperm carries a different mix.'},
  protamine:{t:'Protamines', g:1, d:'Small, very positively charged proteins that replace most histones in the spermatid nucleus, letting the DNA pack into a tight, silent bundle.'},
  spermiation:{t:'Spermiation', g:1, d:'The final release of mature spermatids from their Sertoli cells into the lumen.'},
  capacitation:{t:'Capacitation', g:1, d:'Final maturation of sperm inside the female tract that lets them hyperactivate and undergo the acrosome reaction.'}
};

GLOSS.efferent={t:'Efferent ductules', g:1, d:'About a dozen small tubes that carry sperm from the rete testis out of the testis into the head of the epididymis. Their lining reabsorbs much of the testicular fluid, concentrating the sperm.'};
GLOSS.straight={t:'Straight tubules (tubuli recti)', g:1, d:'Short, straight connections between the end of each seminiferous tubule and the rete testis. Their lining has Sertoli-type cells but no germ cells.'};
GLOSS.vaginalis={t:'Tunica vaginalis', g:1, d:'A thin double-layered sac covering the front and sides of the testis, with a slippery film of fluid between its layers so the testis can move freely in the scrotum. A build-up of fluid here is called a hydrocele.'};
GLOSS.epi_head={t:'Head of the epididymis', g:1, d:'Receives sperm from the efferent ductules. Fluid is absorbed here and the sperm begin to mature.'};
GLOSS.epi_body={t:'Body of the epididymis', g:1, d:'Sperm keep maturing as they travel along the tightly coiled duct, gaining the ability to swim. The whole epididymis is one tube several metres long, folded up very compactly.'};
GLOSS.epi_tail={t:'Tail of the epididymis', g:1, d:'Stores mature sperm until ejaculation, then continues as the vas deferens.'};
const STAGE_TERM = {sg:'spermatogonium',psc:'primary_spermatocyte',mei1:'meiosis1',ssc:'secondary_spermatocyte',mei2:'meiosis2',rst:'spermatid',spg:'spermiogenesis',spz:'spermatozoon'};

/* ---------- 3D page: extra part info + how each part MOVES ---------- */
PARTS.membrane = {name:'Plasma membrane', layer:'membrane', col:'#cbd5e1',
  text:'The cell surface. Over the head it is specialised for fusing with the egg; along the tail it carries ion channels (e.g. CatSper calcium channels in the principal piece) that switch on hyperactivated swimming.'};
const MOTION = {
  membrane:'Flexes passively with the tail. It carries signals: calcium entering through CatSper channels is what switches the beat from the regular pattern to the hyperactivated one.',
  acrosome:'Does not move while swimming. Only at the egg coat does its membrane fuse with the cell membrane and release the enzymes (the acrosome reaction). Use the button to see it.',
  dna:'Rides along as cargo. The head is carried by the tail: it sways side to side and rolls slightly as each bend passes the neck.',
  centrioles:'Fixed anchor point. The distal centriole is the base the axoneme grows from, so all the bending starts here and travels toward the tip.',
  mito:'Stays still as a rigid sleeve and makes ATP by oxidative phosphorylation. The midpiece bends very little because the sheath and dense fibres make it stiff.',
  annulus:'Stays put as a ring marking the end of the midpiece. Past it, the tail becomes much more flexible and the beat grows in size.',
  odf:'Passive stiffening. The outer dense fibres give the tail springiness so it recoils after each bend, and they protect it from shear.',
  axo:'The motor. Dynein arms use ATP to push neighbouring doublets past each other. Because the doublets are anchored at the base, the sliding turns into bending. Doublets on opposite sides take turns, so a wave travels from neck to tip. Tick "Show dynein activity" to see which side is working.',
  fs:'Passive scaffold. The rib-and-column cage limits how the tail can bend and helps fix the plane of the beat. It also anchors enzymes that make ATP locally by glycolysis.'
};
const MODES = {
  active:{name:'Progressive (activated)', f:12, A:.55, wl:34, bias:0,
    text:'The regular, symmetric wave of a healthy swimmer: about 10–15 beats per second, one smooth wave along the tail, driving the sperm forward in a fairly straight line.'},
  hyper:{name:'Hyperactivated', f:6, A:1.05, wl:26, bias:.28,
    text:'After capacitation, calcium entry through CatSper makes the beat slower, much bigger and asymmetric (whip-like). The head swings widely, which helps the sperm push through mucus and the egg coat.'},
  dead:{name:'Immotile', f:0, A:0, wl:34, bias:0,
    text:'No beat at all. If a sample is mostly like this (and the cells are dead or the axoneme is faulty) the man is asthenozoospermic.'}
};
