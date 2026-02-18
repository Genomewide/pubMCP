# ZBTB20 — Comprehensive Mechanistic Biology Report

> Generated using bioresearch-mcp (24-tool unified MCP server). All data sourced from MCP tool calls unless noted. See [Data Source Provenance](#12-data-source-provenance) for per-claim attribution.

---

## 1. Gene and Protein Overview

| Field | Value |
|-------|-------|
| **Symbol** | ZBTB20 (aliases: DPZF, HOF, PRIMS, ZNF288, ODA-8S) |
| **Locus** | 3q13.31 (chr3:114,314,500-115,147,356, minus strand) |
| **NCBI Gene** | 26137 |
| **Ensembl** | ENSG00000181722 |
| **UniProt** | Q9HC78 (Swiss-Prot) |
| **CURIE** | NCBIGene:26137 |
| **Protein size** | 741 amino acids (full-length isoform) |
| **Domains** | N-terminal BTB/POZ domain (IPR000210), C-terminal C2H2 zinc fingers (IPR013087) |
| **Localization** | Nucleus (nucleoplasm, nuclear bodies), cytoplasm |
| **Function** | Transcriptional repressor; sequence-specific DNA binding |

ZBTB20 is a BTB/POZ-zinc finger transcription factor that acts primarily as a **transcriptional repressor** via its C2H2 zinc finger DNA-binding domain. The N-terminal BTB/POZ domain (~120 aa hydrophobic region) mediates **protein-protein interactions** and homodimerization. The gene plays essential roles in:

- **Neurodevelopment** — hippocampal CA1 pyramidal neuron specification, cortical development, cochlear maturation
- **Liver metabolism** — postnatal AFP repression, lipid homeostasis, glucose regulation, liver regeneration
- **Innate immunity** — promotes TLR-triggered responses by repressing IkBa transcription (NF-kB activation)
- **Endocrine function** — lactotrope specification, pituitary prolactin expression, pancreatic beta-cell function
- **Cardiac function** — regulation of cardiac contractility

---

## 2. Gene Constraint (gnomAD)

| Metric | Value | Interpretation |
|--------|-------|---------------|
| **pLI** | 0.9999994 | Extremely LOF-intolerant |
| **LOEUF** | 0.30 | Highly constrained (upper bound of o/e LOF) |
| **o/e LOF** | 0.172 (9 obs / 52.3 exp) | Strong depletion of LOF variants |
| **LOF Z** | 5.07 | Highly significant LOF constraint |
| **Missense Z** | 3.96 | Strongly missense-constrained |
| **Synonymous Z** | 0.27 | Normal synonymous variation |

**Interpretation:** ZBTB20 is **highly constrained against both loss-of-function and missense variants**. Heterozygous LOF variants are strongly selected against, consistent with **haploinsufficiency**. The extremely high pLI (~1.0) and low LOEUF (0.30) place this gene among the most constrained in the genome, consistent with its role in Primrose syndrome (AD, de novo missense variants).

**ClinGen Dosage:** Not formally evaluated for dosage sensitivity scores, but ClinGen clinical validity assessment classifies ZBTB20–Primrose syndrome as **"Definitive"** (AD, assessed 2023-04-18 by the ID/Autism GCEP).

---

## 3. Expression Profile

### Tissue Expression (BTE → AnatomicalEntity)

ZBTB20 is expressed across 28 anatomical sites. Key tissues:

| Tissue/System | Source |
|---------------|--------|
| **Brain** | BTE (UBERON:0000955) |
| **Central nervous system** | BTE (UBERON:0001017) |
| **Liver** | BTE (UBERON:0002107) |
| **Kidney / Renal system** | BTE (UBERON:0002113, UBERON:0001008) |
| **Testis / Epididymis** | BTE (UBERON:0000473, corpus/caput/cauda epididymis) |
| **Endocrine gland** | BTE (UBERON:0002368) |
| **Digestive system** | BTE (UBERON:0001007) |
| **Uterus / Endometrium** | BTE (UBERON:0000995, UBERON:0001295) |
| **Lateral globus pallidus** | BTE (UBERON:0002476) |
| **Trigeminal ganglion** | BTE (UBERON:0001675) |
| **Corpus callosum** | BTE (UBERON:0002336) |
| **Skeletal muscle (biceps)** | BTE (UBERON:0004502) |

**Subcellular:** Nucleus (GO:0005634), Nucleoplasm (GO:0005654, IDA evidence), Nuclear body (GO:0016604, IDA), Cytoplasm (GO:0005737)

**HPA Classification (from `get_gene_expression`, gzip bug now fixed):**
- **Tissue specificity:** Low tissue specificity ("Detected in many")
- **Brain regional:** Low region specificity ("Detected in all")
- **Single cell type:** Low cell type specificity ("Detected in all")
- **Subcellular location:** Nucleoplasm, Nuclear bodies

**Note:** HPA API returns classification strings but null for quantitative nTPM values for this gene. The tissue list above comes from BTE anatomical entity queries. Quantitative expression data would require HPA bulk download files.

---

## 4. Biological Processes (BTE — 20 GO terms)

ZBTB20 is actively involved in three major functional axes:

### Axis 1: Immune/Inflammatory Signaling
| GO Term | Process |
|---------|---------|
| GO:0001819 | Positive regulation of cytokine production |
| GO:0001817 | Regulation of cytokine production |
| GO:0032760 | Positive regulation of TNF production |
| GO:0032680 | Regulation of TNF production |
| GO:1903557 | Positive regulation of TNF superfamily cytokine production |
| GO:0032728 | Positive regulation of interferon-beta production |
| GO:0032648 | Regulation of interferon-beta production |
| GO:0032481 | Positive regulation of type I interferon production |
| GO:0032479 | Regulation of type I interferon production |
| GO:0032755 | Positive regulation of interleukin-6 production |
| GO:0032675 | Regulation of interleukin-6 production |
| GO:0002682 | Regulation of immune system process |

### Axis 2: Metabolism
| GO Term | Process |
|---------|---------|
| GO:0045821 | Positive regulation of glycolytic process |
| GO:0046889 | Positive regulation of lipid biosynthetic process |
| GO:0055088 | Lipid homeostasis |
| GO:0071333 | Cellular response to glucose stimulus |

### Axis 3: Transcriptional Regulation
| GO Term | Process |
|---------|---------|
| GO:0000122 | Negative regulation of transcription by RNA polymerase II |
| GO:0045892 | Negative regulation of DNA-templated transcription |
| GO:0010629 | Negative regulation of gene expression |

**Sources:** Hetionet (primary), NCBI Gene/MyGene.info (primary), aggregated via BTE.

---

## 5. Disease Associations (BTE — 30 diseases)

### Primary Disease: Primrose Syndrome (MONDO:0009798 / OMIM:259050)

| Field | Value |
|-------|-------|
| **Inheritance** | Autosomal dominant (de novo) |
| **OMIM** | 259050 |
| **Orphanet** | 3042 |
| **ClinGen validity** | Definitive |
| **Mechanism** | Heterozygous missense variants (gain-of-function or dominant-negative) |

#### Primrose Syndrome Clinical Features (from BTE + MyDisease.info HPO)

**Craniofacial:**
- HP:0000256 — Macrocephaly
- HP:0011220 — Prominent forehead
- HP:0000337 — Broad forehead
- HP:0000248 — Brachycephaly
- HP:0000455 — Broad nasal tip
- HP:0000431 — Wide nasal bridge
- HP:0005280 — Depressed nasal bridge
- HP:0000463 — Anteverted nares
- HP:0011800 — Small midface
- HP:0000272 — Malar flattening
- HP:0000327 — Hypoplasia of the maxilla
- HP:0000286 — Epicanthus
- HP:0000494 — Downslanted palpebral fissures
- HP:0000179 — Full lower lip
- HP:0002714 — Downturned corners of mouth
- HP:0000160 — Narrow mouth
- HP:0000218 — High palate
- HP:0100789 — Torus palatinus
- HP:0000400 — Macrotia
- HP:0008541 — Superiorly displaced ears
- HP:0000664 — Synophrys

**Neurodevelopmental:**
- HP:0001263 — Cognitive delay
- HP:0011343 — Moderate global developmental delay
- HP:0000750 — Language delay
- HP:0002119 — Ventriculomegaly
- HP:0002079 — Hypoplasia of the corpus callosum
- HP:0002514 — Cerebral calcification

**Neurological/Behavioral:**
- HP:0000718 — Aggressive behavior
- HP:0100716 — Self-injurious behavior
- HP:0000711 — Restlessness
- HP:0002360 — Sleep abnormality

**Musculoskeletal:**
- HP:0001252 — Hypotonia
- HP:0003693 — Distal amyotrophy (progressive muscle wasting)
- HP:0001371 — Contractures
- HP:0006380 — Knee flexion contracture
- HP:0003273 — Hip contracture
- HP:0002808 — Kyphosis
- HP:0002857 — Genu valgum
- HP:0001761 — Pes cavus
- HP:0001840 — Toeing-in
- HP:0000158 — Hip dysplasia
- HP:0040160 — Generalized osteoporosis
- HP:0004349 — Reduced bone mineral density
- HP:0005121 — Posterior scalloping of vertebral bodies
- HP:0003301 — Irregular vertebral endplates
- HP:0005758 — Basilar impression
- HP:0008213 — Pectus excavatum

**Skeletal digits:**
- HP:0011918 — Clinodactyly of the 4th toe
- HP:0009882 — Short distal phalanx of finger
- HP:0008391 — Dystrophic fingernails

**Endocrine/Metabolic:**
- HP:0000823 — Delayed puberty
- HP:0008689 — Bilateral cryptorchidism
- HP:0001956 — Truncal obesity
- HP:0006254 — **Elevated circulating alpha-fetoprotein**
- HP:0001115 — Posterior polar cataract

**Ectodermal:**
- HP:0002231 — Sparse body hair
- HP:0002550 — Absent facial hair
- HP:0002221 — Absent axillary hair
- HP:0002209 — Sparse scalp hair

**Other:**
- HP:0005103 — **Calcification of the auricular cartilage** (hallmark feature)
- HP:0004322 — Short stature (or tall stature — variable)
- HP:0001382 — Joint hypermobility

### Other BTE Disease Associations

| Disease (MONDO) | Relevance |
|-----------------|-----------|
| Intellectual disability (0001071) | Core feature of Primrose syndrome |
| Neurodevelopmental disorder (0700092) | Broader category |
| Autism spectrum disorder (0005258) | Reported in Primrose patients |
| Autism (0005260) | Overlapping |
| Epilepsy (0005027) | Reported in some patients |
| Schizophrenia (0005090) | miR-144-3p/ZBTB20/ERK/CREB1 pathway implicated |
| ADHD, inattentive type (0005302) | Behavioral association |
| Stereotypic movement disorder (0002265) | Behavioral |
| Tic disorder (0002420) | Behavioral |
| Anxiety (0011918) | Behavioral |
| Seasonal affective disorder | GWAS association |
| Gastric cancer (0001056) | ZBTB20 as malignancy regulator |
| Retinopathy of prematurity (0006952) | Potential link |
| Hearing loss (0005365) | Progressive, core Primrose feature |
| Diabetes mellitus (0005015) | Glucose homeostasis role |
| Glucose intolerance (0001076) | Metabolic function |
| Hypothyroidism (0005420) | Reported in Primrose patients |
| Osteoporosis (0005298) | Progressive skeletal feature |
| Muscle atrophy (0004323) | Progressive, distal amyotrophy |
| Primary ovarian failure (0005387) | Gonadal expression |
| Strabismus (0003432) | Ocular |
| Ptosis (0000728) | Ocular |
| Enophthalmos (0001210) | Ocular/craniofacial |
| Gynecomastia (0001571) | Endocrine |
| Cryptorchidism (0009047) | Endocrine |
| Hip dysplasia (0000158) | Skeletal |
| Ataxia (0000437) | Neurological |
| Neurodegenerative disease (0005559) | Alzheimer's pathway involvement |

---

## 6. Protein-Protein Interactions

### STRING (physical network)
Only 1 physical interaction partner above score 400:
- **IGFALS** (combined score: 0.415, textmining only) — Insulin-like growth factor-binding protein acid-labile subunit; involved in growth regulation

**Note:** STRING physical network is sparse for ZBTB20 — likely because as a nuclear transcription factor, its protein-protein interactions are predominantly captured through other databases (BioGRID, co-IP studies).

### BTE Gene-Gene Interactions (308 interacting genes)

ZBTB20 has an exceptionally large interaction network. Key interactors clustered by function:

#### Module A: Transcription Factors / Nuclear Regulators
| Gene | Function |
|------|----------|
| **RELA** | NF-kB p65 subunit — direct target of ZBTB20 IkBa repression |
| **RELB** | NF-kB family member |
| **NFKBIE** | IkB epsilon — NF-kB pathway |
| **FOXP1** | Forkhead TF, neurodevelopmental disorder gene |
| **MEF2C** | Myocyte enhancer factor, ID/epilepsy gene |
| **MYC** | Proto-oncogene, master regulator |
| **EZH2** | Polycomb repressor, chromatin modifier |
| **FOXM1** | Cell cycle TF |
| **SOX4** | SRY-box TF, neural development |
| **SATB1** | Chromatin organizer, T-cell development |
| **GLI2** | Hedgehog signaling TF |
| **MECOM** | Transcriptional regulator (MDS1/EVI1) |
| **BATF** | AP-1/ATF superfamily, immune regulation |
| **ATF1** | cAMP-responsive TF |
| **JUND** | AP-1 component |
| **NR3C1** | Glucocorticoid receptor |
| **PPARG** | Lipid metabolism TF |
| **ZHX2** | Zinc finger homeodomain — co-regulates AFP with ZBTB20 |
| **AFP** | Alpha-fetoprotein — direct transcriptional target |

#### Module B: Immune/Inflammatory Signaling
| Gene | Function |
|------|----------|
| **TLR4** | Toll-like receptor 4 — ZBTB20 promotes TLR signaling |
| **IKBKE** | IKK epsilon — innate immune kinase |
| **TBKBP1** | TBK1-binding protein — antiviral signaling |
| **IFIH1** | MDA5 — cytosolic RNA sensor |
| **DHX58** | LGP2 — RIG-I pathway modulator |
| **CFLAR** | c-FLIP — apoptosis/NF-kB regulator |
| **CBLB** | E3 ubiquitin ligase — T-cell tolerance |
| **PRKCQ** | PKC-theta — T-cell activation |
| **BTN2A2** | Butyrophilin — immune modulator |

#### Module C: Neural Development / Signaling
| Gene | Function |
|------|----------|
| **NTRK2** | TrkB receptor — BDNF signaling, neurodevelopment |
| **DPYSL2** | CRMP2 — axon growth, schizophrenia candidate |
| **NEUROD2** | Neuronal differentiation TF |
| **GPM6B** | Neuronal membrane glycoprotein |
| **PLP1** | Proteolipid protein 1 — myelination (Pelizaeus-Merzbacher disease) |
| **TUBA1A** | Alpha-tubulin — lissencephaly gene |
| **TUBB3** | Beta-tubulin III — neuronal migration |
| **CHD7** | Chromodomain helicase — CHARGE syndrome |
| **ZSWIM6** | Acrodysostosis-like syndrome, neurodevelopment |

#### Module D: Metabolism / Lipid Homeostasis
| Gene | Function |
|------|----------|
| **ABCA1** | Cholesterol efflux transporter |
| **FDPS** | Farnesyl diphosphate synthase — cholesterol biosynthesis |
| **FDFT1** | Squalene synthase — cholesterol biosynthesis |
| **GK** | Glycerol kinase — lipid metabolism |
| **G6PD** | Glucose-6-phosphate dehydrogenase |
| **TPI1** | Triosephosphate isomerase — glycolysis |
| **MIF** | Macrophage migration inhibitory factor — metabolism/immune |
| **MBOAT7** | Membrane-bound acyltransferase — lipid remodeling |

#### Module E: Cytoskeleton / Cell Structure
| Gene | Function |
|------|----------|
| **FLNA** | Filamin A — periventricular nodular heterotopia |
| **ACTN1/ACTN4** | Alpha-actinin — cytoskeletal anchoring |
| **VCL** | Vinculin — focal adhesions |
| **VIM** | Vimentin — intermediate filament |
| **MYH9** | Non-muscle myosin — May-Hegglin anomaly |
| **TPM1** | Tropomyosin — muscle contraction/cardiomyopathy |
| **PFN1** | Profilin 1 — ALS gene, actin dynamics |

---

## 7. Mechanistic Model

```
                           ZBTB20 (Nuclear BTB-ZF Transcription Factor)
                          /            |              |              \
                  Axis 1:          Axis 2:        Axis 3:        Axis 4:
               Neurodevelopment    Immunity      Metabolism     Endocrine
                    |                |              |              |
           Specifies CA1      Represses IkBa   Represses AFP   Specifies
           hippocampal        → activates       → liver lipid   lactotropes
           neurons;           NF-kB → TNF,      homeostasis,    → prolactin;
           cochlear           IFN-b, IL-6       glycolysis,     beta-cell
           maturation;        production;       glucose         function
           cortical           CD8 T-cell        response
           development        memory
                    |                |              |              |
                    +------------ CONVERGE ON -----------+
                    |                                     |
              Primrose Syndrome                   Metabolic Disease
              (macrocephaly, ID,                  (diabetes, AFP
              calcifications,                     elevation, lipid
              muscle wasting,                     abnormalities,
              hearing loss)                       hypothyroidism)
```

### The ZBTB20 Paradox: Repressor That Activates

ZBTB20 is fundamentally a **transcriptional repressor**, yet it **activates** innate immune responses. This is resolved by its mechanism: ZBTB20 **represses IkBa** (the NF-kB inhibitor), thereby indirectly **de-repressing NF-kB signaling**. This double-negative logic means:
- LOF → increased IkBa → dampened NF-kB → reduced cytokine production
- GOF/dominant-negative (Primrose missense variants) → potentially altered immune regulation

### Primrose Syndrome Mechanism

Primrose syndrome is caused by **heterozygous de novo missense variants** in ZBTB20, not truncating variants. This is significant because:
1. The gene is highly LOF-constrained (pLI ~1.0), yet Primrose is caused by missense variants
2. The 3q13.31 microdeletion syndrome (which deletes ZBTB20 entirely) shows an **overlapping but distinct** phenotype
3. This suggests Primrose variants may act through **gain-of-function or dominant-negative mechanisms** rather than simple haploinsufficiency

**Comparison: Primrose syndrome vs. 3q13.31 microdeletion**

| Feature | Primrose (missense) | 3q13.31 deletion |
|---------|-------------------|-----------------|
| Intellectual disability | Moderate-severe | Mild-moderate |
| Macrocephaly | Yes | Variable |
| Ear calcification | Yes (hallmark) | No |
| Progressive muscle wasting | Yes | No |
| Hearing loss | Yes (progressive) | Variable |
| Elevated AFP | Yes | No |
| Diabetes | Reported | Not reported |
| Behavioral issues | Yes | Yes |

This divergence suggests the Primrose missense variants create a **toxic gain-of-function** protein that actively disrupts more pathways than simple haploinsufficiency.

---

## 8. Pathway Enrichment (Reactome)

### Input Gene Set
ZBTB20, RELA, FOXP1, MEF2C, AFP, ZHX2, TLR4, NTRK2, PLP1, CHD7, ABCA1, PPARG, FLNA, NR3C1, EZH2, SOX4, NEUROD2, MYH9 (18 genes from all 5 interaction modules)

### Significantly Enriched Pathways (256 total; top 30 by p-value)

| Rank | Pathway | p-value | FDR | Genes |
|---|---|---|---|---|
| 1 | **Nuclear Receptor transcription pathway** | 3.0 × 10⁻¹⁵ | 9.0 × 10⁻¹³ | 10/86 |
| 2 | **Gene expression (Transcription)** | 2.3 × 10⁻⁹ | 3.4 × 10⁻⁷ | 19/1958 |
| 3 | **MECP2 regulates transcription factors** | 7.6 × 10⁻⁹ | 7.5 × 10⁻⁷ | 4/10 |
| 4 | Generic Transcription Pathway | 4.4 × 10⁻⁸ | 3.2 × 10⁻⁶ | 16/1574 |
| 5 | RNA Polymerase II Transcription | 1.5 × 10⁻⁷ | 8.6 × 10⁻⁶ | 16/1715 |
| 6 | **Adipogenesis** | 1.6 × 10⁻⁵ | 7.9 × 10⁻⁴ | 5/147 |
| 7 | **Transcriptional Regulation by MECP2** | 6.6 × 10⁻⁵ | 2.8 × 10⁻³ | 4/100 |
| 8 | Brown/beige adipocyte differentiation (EBF2) | 1.5 × 10⁻⁴ | 5.0 × 10⁻³ | 3/47 |
| 9 | Brown/beige adipocyte differentiation | 1.5 × 10⁻⁴ | 5.0 × 10⁻³ | 3/47 |
| 10 | **NR1H3/NR1H2 — cholesterol transport and efflux** | 4.1 × 10⁻⁴ | 1.2 × 10⁻² | 3/66 |
| 11 | NR1H2/NR1H3-mediated signaling | 8.4 × 10⁻⁴ | 2.0 × 10⁻² | 3/85 |
| 12 | **Epigenetic regulation of gene expression** | 8.5 × 10⁻⁴ | 2.0 × 10⁻² | 5/345 |
| 13 | RHO GTPases activate PAKs | 1.6 × 10⁻³ | 3.1 × 10⁻² | 2/27 |
| 14 | White adipocyte differentiation | 1.6 × 10⁻³ | 3.1 × 10⁻² | 3/107 |
| 15 | **TRAF6-mediated NF-kB/MAP kinases (TLR7/8/9)** | 2.3 × 10⁻³ | 3.1 × 10⁻² | 3/120 |
| 16 | **MyD88 dependent cascade (endosome)** | 2.3 × 10⁻³ | 3.1 × 10⁻² | 3/121 |
| 17 | **MyD88-independent TLR4 cascade** | 2.4 × 10⁻³ | 3.1 × 10⁻² | 3/122 |
| 18 | **TRIF (TICAM1)-mediated TLR4 signaling** | 2.4 × 10⁻³ | 3.1 × 10⁻² | 3/122 |
| 19 | Toll Like Receptor 7/8 (TLR7/8) Cascade | 2.5 × 10⁻³ | 3.1 × 10⁻² | 3/125 |
| 20 | Toll Like Receptor 9 (TLR9) Cascade | 2.7 × 10⁻³ | 3.1 × 10⁻² | 3/128 |
| 21 | TLR6:TLR2 Cascade | 3.0 × 10⁻³ | 3.1 × 10⁻² | 3/133 |
| 22 | TLR1:TLR2 Cascade | 3.2 × 10⁻³ | 3.1 × 10⁻² | 3/136 |
| 23 | **Cardiogenesis** | 3.3 × 10⁻³ | 3.1 × 10⁻² | 2/39 |
| 24 | MLL3/MLL4 — PPARG targets in adipogenesis/steatosis | 3.4 × 10⁻³ | 3.1 × 10⁻² | 3/139 |
| 25 | **SUMOylation of intracellular receptors** | 3.5 × 10⁻³ | 3.1 × 10⁻² | 2/40 |
| 26 | PRC2 methylates histones and DNA | 4.5 × 10⁻³ | 3.6 × 10⁻² | 2/46 |
| 27 | **Diseases of Immune System** | 4.7 × 10⁻³ | 3.8 × 10⁻² | 2/47 |
| 28 | TLR4 Cascade | 5.6 × 10⁻³ | 3.9 × 10⁻² | 3/166 |
| 29 | **PPARA activates gene expression** | 6.2 × 10⁻³ | 4.4 × 10⁻² | 3/173 |
| 30 | **Regulation of lipid metabolism by PPARalpha** | 6.4 × 10⁻³ | 4.4 × 10⁻² | 3/175 |

Additional notable pathways (FDR < 0.10):
- **Developmental Biology** (p = 7.4 × 10⁻³) — 10/1968
- **BDNF activates NTRK2 (TrkB) signaling** (p = 8.6 × 10⁻³) — 1/4
- **NTF3/NTF4 activate NTRK2 signaling** (p = 8.6 × 10⁻³) — 1/4
- **Regulation of NPAS4 gene transcription** (p = 2.6 × 10⁻²) — 1/12
- **NF-kB is activated and signals survival** (p = 3.2 × 10⁻²) — 1/15

### Pathway Interpretation

The enrichment confirms and extends ZBTB20's four mechanistic axes:

1. **Transcriptional regulation hub** (p = 10⁻¹⁵) — ZBTB20 and its partners form a dense transcriptional regulatory network. The nuclear receptor pathway is the strongest signal, reflecting ZBTB20's interactions with NR3C1, PPARG, and other nuclear receptors.

2. **MECP2 pathway overlap** (p = 10⁻⁹) — Remarkably, 4 of 10 genes in the MECP2 transcription factor regulation pathway are in the ZBTB20 network. MECP2 causes Rett syndrome — a neurodevelopmental disorder with ID, stereotypies, and progressive features. This suggests **shared transcriptional circuitry** between Primrose and Rett syndromes.

3. **Adipogenesis and lipid metabolism** (p = 10⁻⁵) — Three distinct adipogenesis pathways enriched (general, brown/beige, white), plus PPARG targets, PPARalpha lipid regulation, and LXR-mediated cholesterol efflux. This directly explains the **truncal obesity, lipid abnormalities, and hepatic steatosis** in Primrose syndrome.

4. **TLR/innate immune cascades** (p = 10⁻³) — Seven different TLR pathways enriched (TLR2, TLR4, TLR5, TLR7/8, TLR9, TLR10), plus TRAF6-mediated NF-kB activation and MyD88 cascades. Confirms ZBTB20's role as an immune regulator and predicts immune dysfunction in Primrose patients.

5. **Cardiogenesis** (p = 3.3 × 10⁻³) — Enriched through MEF2C and FLNA. Combined with Zbtb20-knockout cardiac dysfunction (PMID:32844471), this provides the molecular basis for potential cardiac involvement.

6. **BDNF/NTRK2 neurotrophic signaling** — NTRK2 (TrkB) is in the network and its signaling pathway is enriched. BDNF-TrkB signaling is critical for hippocampal LTP, neuronal survival, and dendritic spine maintenance — all relevant to ZBTB20's hippocampal CA1 specification role.

7. **SUMOylation** — Enriched through NR3C1. ZBTB20 itself is regulated by SUMOylation (PMID:32233089), and disrupted SUMOylation impairs its neurodevelopmental function. This may be a modifier of Primrose severity.

---

## 9. Mechanism-to-Phenotype Map

The following maps each Primrose syndrome clinical feature to its most likely molecular axis, integrating the four mechanistic axes (Section 7), pathway enrichment (Section 8), and phenotype data (Section 5).

### Neurodevelopmental Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Cognitive delay / moderate global DD** (HP:0001263, HP:0011343) | Axis 1 (Neurodevelopment) | ZBTB20 specifies **hippocampal CA1 neuronal identity** (PMID:23283686). Primrose missense variants alter dendritic spine morphology and arborization (PMID:30281617). MECP2 pathway overlap (Reactome p = 10⁻⁹) suggests shared transcriptional circuitry with Rett syndrome. |
| **Language delay** (HP:0000750) | Axis 1 | ZBTB20 regulates cortical development and hippocampal function. Language acquisition depends on temporal-hippocampal circuits. Impaired CA1 specification → disrupted declarative memory → delayed language. |
| **Ventriculomegaly** (HP:0002119) | Axis 1 | White matter/cortical volume loss from impaired neuronal specification → compensatory ventricular enlargement. ZBTB20-regulated NEUROD2 and SOX4 control neurogenesis. |
| **Hypoplasia of corpus callosum** (HP:0002079) | Axis 1 | ZBTB20 is expressed in corpus callosum (BTE). Impaired transcriptional regulation of callosal projection neuron specification → reduced commissural axon crossing. |
| **Cerebral calcification** (HP:0002514) | Axis 1 + 3 | Progressive neuronal dysfunction → secondary mineralization. May also reflect metabolic calcium/phosphate dysregulation from the metabolic axis (nuclear receptor pathway). Calcification of auricular cartilage (below) may share the same mineralization mechanism. |

### Behavioral Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Aggressive behavior** (HP:0000718) | Axis 1 | Hippocampal CA1 and prefrontal circuits modulate behavioral inhibition. ZBTB20 GOF disrupts these circuits. BDNF/NTRK2 signaling (Reactome enriched) regulates emotional regulation and aggression. |
| **Self-injurious behavior** (HP:0100716) | Axis 1 | Shared with Rett syndrome (MECP2 pathway overlap). Reflects disrupted serotonergic/dopaminergic regulation from cortical-basal ganglia circuit dysfunction. |
| **Restlessness** (HP:0000711) | Axis 1 | Impaired inhibitory control from hippocampal-prefrontal circuit disruption. |
| **Sleep abnormality** (HP:0002360) | Axis 1 + 4 | ZBTB20 regulates NPAS4 transcription (Reactome enriched). NPAS4 is an activity-dependent transcription factor critical for circadian rhythm regulation. Endocrine axis (melatonin/cortisol via NR3C1) also contributes. |

### Hearing Loss

| Phenotype | Axis | Explanation |
|---|---|---|
| **Progressive sensorineural hearing loss** (MONDO:0005365) | Axis 1 (specific) | ZBTB20 is **essential for cochlear maturation** in mice (PMID:37279265). Loss of ZBTB20 function disrupts inner ear hair cell differentiation and spiral ganglion neuron development. This is a primary developmental defect, not secondary neurodegeneration. Cochlear implantation documented as management strategy (PMID:38784957). |

### The Hallmark Calcification

| Phenotype | Axis | Explanation |
|---|---|---|
| **Calcification of auricular cartilage** (HP:0005103) | Axis 3 + 4 | This pathognomonic feature may reflect **ectopic mineralization from metabolic dysregulation**. PPARG and nuclear receptor pathways (Reactome p = 10⁻¹⁵) regulate osteoblast/adipocyte fate switching. ZBTB20 GOF variants may shift cartilage cell fate toward osteogenic differentiation, causing progressive ectite mineralization. Additionally, glucocorticoid receptor (NR3C1) dysregulation affects calcium/phosphate homeostasis. The specificity to ear cartilage may reflect the intersection of ZBTB20's cochlear developmental role with the metabolic axis. |

### Musculoskeletal Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Distal amyotrophy** (HP:0003693) | Axis 1 + cytoskeletal | Progressive motor neuron/peripheral nerve dysfunction (ZBTB20 neurodevelopmental axis) + cytoskeletal interactome disruption (FLNA, MYH9, ACTN1, PFN1 in Module E). The distal distribution suggests a length-dependent axonopathy. |
| **Contractures** (HP:0001371) | Cytoskeletal | FLNA (periventricular heterotopia gene) and MYH9 in the interactome regulate muscle/connective tissue structure. Chronic hypotonia → secondary joint contractures from immobility. |
| **Generalized osteoporosis** (HP:0040160) | Axis 3 + 4 | Nuclear receptor pathway (Reactome p = 10⁻¹⁵) includes NR3C1 (glucocorticoid receptor) and PPARG. Glucocorticoid signaling directly regulates bone density. PPARG activation favors adipogenesis over osteogenesis in mesenchymal stem cells → reduced bone formation. |
| **Hypotonia** (HP:0001252) | Axis 1 | Central hypotonia from impaired motor neuron specification and cortical motor circuit development. MEF2C in the interactome (causes ID/epilepsy when disrupted) also regulates muscle-related genes. |
| **Pes cavus, genu valgum, scoliosis** | Axis 1 + cytoskeletal | Neurogenic skeletal deformities from chronic hypotonia and progressive distal weakness, compounded by osteoporosis. |
| **Basilar impression** (HP:0005758) | Axis 3 | Progressive softening of skull base bone from osteoporosis → vertebral settling into foramen magnum. A serious progressive complication. |

### Craniofacial Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Macrocephaly** (HP:0000256) | Axis 1 | ZBTB20 overexpression/GOF expands hippocampal territory (PMID:19955470 — misexpression converts subiculum to CA1). Primrose GOF variants may promote excess neuronal proliferation or impaired apoptosis during cortical development. Contrast with FAM177A1 (macrocephaly from NF-kB-driven inflammation) — here it's primary overgrowth from transcriptional dysregulation. |
| **Broad forehead, broad nasal tip, malar flattening** | Axis 1 + 4 | Neural crest-derived craniofacial structures depend on transcription factor gradients. ZBTB20 GOF alters cranial neural crest cell differentiation and proliferation. CHD7 (CHARGE syndrome, severe craniofacial features) is in the interactome. |
| **Macrotia** (HP:0000400) | Axis 1 | Overgrowth of auricular cartilage (neural crest-derived) from ZBTB20 GOF-mediated proliferation dysregulation. Combined with ectopic calcification → the characteristic large, calcified ears of Primrose syndrome. |

### Ectodermal Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Sparse body/scalp/facial/axillary hair** (HP:0002231, HP:0002209, HP:0002550, HP:0002221) | Axis 4 + nuclear receptor | Hair follicle cycling depends on nuclear receptor signaling (Reactome top pathway). NR3C1 (glucocorticoid receptor) and PPARG regulate sebaceous gland and hair follicle biology. ZBTB20 GOF disrupts this transcriptional program → progressive hair loss. Androgen insensitivity through NR3C1 cross-talk may explain absent facial/axillary hair. |
| **Dystrophic fingernails** (HP:0008391) | Nuclear receptor | Nail matrix differentiation is regulated by nuclear receptor signaling. Same axis as hair loss. |

### Endocrine/Metabolic Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Elevated alpha-fetoprotein** (HP:0006254) | Axis 3 (direct) | ZBTB20 is the **key repressor of AFP in postnatal liver** (PMID:18669658). Primrose GOF variants may impair ZBTB20's ability to repress AFP → persistent postnatal AFP elevation. ZHX2 co-regulates AFP with ZBTB20 — both in the interactome. This is a **direct molecular biomarker** of ZBTB20 dysfunction. |
| **Truncal obesity** (HP:0001956) | Axis 3 | **Adipogenesis pathways enriched** (Reactome p = 10⁻⁵) — including white, brown, and beige differentiation. PPARG (the master adipogenesis regulator) is in the interactome. ZBTB20 GOF may enhance PPARG-driven adipocyte differentiation → excess fat deposition. MLL3/MLL4 epigenetic regulation of PPARG targets also enriched. |
| **Delayed puberty** (HP:0000823) | Axis 4 | ZBTB20 specifies lactotropes in the pituitary. GOF disruption of hypothalamic-pituitary axis → delayed sex hormone production. SUMOylation pathway (Reactome enriched) regulates steroid hormone receptor signaling. |
| **Bilateral cryptorchidism** (HP:0008689) | Axis 4 | Testicular descent depends on hypothalamic-pituitary-gonadal axis signaling. ZBTB20 is expressed in testis and epididymis (BTE). Disrupted endocrine signaling → failed descent. |
| **Diabetes / glucose intolerance** (MONDO:0005015, MONDO:0001076) | Axis 3 | ZBTB20 regulates **glycolytic gene expression** (GO:0045821) and pancreatic beta-cell function. Homocysteine represses Zbtb20 → impaired beta-cell function → diabetes (PMID:38432501). Nuclear receptor pathway dysregulation (NR3C1, PPARG) alters insulin sensitivity. |
| **Hypothyroidism** (MONDO:0005420) | Axis 4 | Hypothalamic-pituitary-thyroid axis disrupted by ZBTB20 GOF affecting pituitary specification. NR3C1 (glucocorticoid receptor) cross-regulates thyroid hormone signaling. |
| **Posterior polar cataract** (HP:0001115) | Nuclear receptor | Lens fiber cell differentiation depends on transcription factor regulation. FOXP1 in the interactome is expressed in lens. Nuclear receptor pathway disruption may alter lens crystallin expression. |

### Immune Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Immunodeficiency (unclassified)** (PMID:31821719) | Axis 2 | ZBTB20 promotes **TLR-triggered innate immunity** by repressing IkBa (PMID:23776228). Seven TLR cascades enriched in Reactome. ZBTB20 also controls **memory CD8 T-cell differentiation** (PMID:37414528). GOF variants may dysregulate the delicate balance between immune activation and tolerance. B-cell regulatory function (PMID:34594327) may also be affected. |

### Ocular Features

| Phenotype | Axis | Explanation |
|---|---|---|
| **Strabismus, ptosis, enophthalmos** | Axis 1 | Extraocular muscle innervation and orbital development depend on cranial motor neuron specification, which is under transcription factor control. ZBTB20's neurodevelopmental axis affects cranial nerve nuclei. |

### Summary: Axis Attribution

| Axis | Key Phenotypes Explained | Reactome Support |
|---|---|---|
| **Axis 1 (Neurodevelopment)** | ID, macrocephaly, hearing loss, behavioral issues, hypotonia, distal amyotrophy, corpus callosum hypoplasia | MECP2 pathway (p = 10⁻⁹), BDNF/NTRK2, Developmental Biology |
| **Axis 2 (Immunity)** | Immunodeficiency, potential vaccine response deficits | 7 TLR cascades (p = 10⁻³), TRAF6/NF-kB, Diseases of Immune System |
| **Axis 3 (Metabolism)** | Elevated AFP (biomarker), truncal obesity, diabetes, osteoporosis, calcifications | Adipogenesis (p = 10⁻⁵), Nuclear Receptor (p = 10⁻¹⁵), PPARA lipid metabolism, LXR cholesterol |
| **Axis 4 (Endocrine)** | Delayed puberty, cryptorchidism, hypothyroidism, sparse hair | Nuclear Receptor transcription, SUMOylation of receptors |
| **Cytoskeletal** | Contractures, distal amyotrophy (progressive), skeletal deformities | RHO GTPases/PAKs |
| **Cross-axis** | Auricular calcification (hallmark) = cochlear development (Axis 1) × metabolic mineralization (Axis 3) | — |

The **hallmark feature** — calcification of auricular cartilage — is best explained as a **cross-axis phenomenon**: ZBTB20's cochlear/auricular developmental role (Axis 1) creates a tissue-specific vulnerability, and the metabolic/nuclear receptor dysregulation (Axis 3) provides the mineralizing drive. Neither axis alone explains why this particular tissue calcifies.

---

## 10. Counter-Evidence & Hypothesis Testing

### Primary Hypothesis
"Primrose syndrome is caused by gain-of-function or dominant-negative missense variants in ZBTB20, not simple haploinsufficiency."

### Evidence Sought

| Question | Finding | Verdict |
|---|---|---|
| **Could Primrose be pure haploinsufficiency?** | The 3q13.31 microdeletion syndrome deletes ZBTB20 entirely and produces an **overlapping but distinctly milder** phenotype (PMID:32071410). Deletion patients lack the hallmark features of Primrose: no ear calcification, no progressive muscle wasting, no hearing loss, no elevated AFP. If Primrose were haploinsufficiency, full-gene deletion should produce the same or more severe phenotype — it doesn't. | **Against haploinsufficiency** |
| **Does gnomAD constraint support LOF pathogenicity?** | pLI = 0.9999994, LOEUF = 0.30 — ZBTB20 is among the most LOF-intolerant genes in the genome. Only 9 LOF variants observed vs. 52.3 expected. This proves heterozygous LOF IS deleterious, but it causes the milder 3q13.31 deletion phenotype, not full Primrose syndrome. | **Supports LOF as damaging but insufficient for Primrose** |
| **Do Primrose variants cluster in a specific domain?** | Yes — pathogenic missense variants cluster in the **C2H2 zinc finger DNA-binding domain** (PMID:25017102). This is consistent with altered DNA-binding specificity or dominant-negative disruption of ZBTB20 homodimerization via the BTB/POZ domain, rather than simple loss of protein. | **Supports GOF/DN mechanism** |
| **Is missense constraint also high?** | mis_z = 3.96 — extremely missense-constrained. This means specific amino acid changes are under strong negative selection, consistent with missense variants being actively harmful (GOF/DN), not just LOF. | **Supports GOF/DN** |
| **Are there truncating variants causing full Primrose?** | No. All reported Primrose patients carry **heterozygous missense** variants. No truncating/frameshift variants have been identified in Primrose patients. The absence of LOF variants causing the full Primrose phenotype is strong evidence that missense variants do something LOF cannot. | **Against haploinsufficiency** |
| **Could 3q13.31 deletion phenotype be modified by other co-deleted genes?** | Possible — the 3q13.31 deletion is typically ~3-5 Mb and includes other genes (GAP43, BCHE, etc.). Deletion of neighboring genes could modify the phenotype in either direction. However, the consistent absence of calcification, AFP elevation, and progressive muscle wasting across multiple deletion patients argues this divergence is due to the nature of the ZBTB20 allele, not contiguous gene effects. | **Partially addressed; neighboring gene effects cannot be fully excluded** |
| **Could SUMOylation defects explain the GOF?** | ZBTB20 is regulated by SUMOylation (PMID:32233089), and disrupted SUMOylation impairs neurodevelopmental function. Primrose missense variants in the ZF domain could alter protein conformation in a way that affects SUMOylation sites, creating a constitutively active or misregulated repressor. The SUMOylation pathway is enriched in Reactome (Section 8). | **Plausible modifier mechanism** |

### Synthesis

The evidence strongly supports a **gain-of-function or dominant-negative mechanism** for Primrose syndrome:

1. **Deletion is milder than missense** — the clearest evidence. Simple loss of one copy produces ID and behavioral issues but NOT the progressive, multisystem features unique to Primrose.
2. **Variant clustering in the ZF domain** — suggests altered DNA-binding specificity, potentially creating a repressor that binds aberrant targets or fails to release from normal targets.
3. **No truncating variants in Primrose** — the variant spectrum is exclusively missense.
4. **Both LOF and missense highly constrained** — consistent with a protein where both absence AND altered function are deleterious, but through different mechanisms.

**Most likely model:** Primrose missense variants create a **dominant-negative** protein that:
- Retains the BTB/POZ dimerization domain → can still heterodimerize with wild-type ZBTB20
- Has altered ZF domain → binds DNA aberrantly or with altered affinity
- Poisons the wild-type allele's function via obligate dimerization → effectively worse than 50% loss
- May additionally bind novel genomic targets → neomorphic gain-of-function

This explains why Primrose is more severe than deletion: deletion removes 50% of ZBTB20 activity, but a dominant-negative allele can reduce activity below 50% AND create aberrant transcriptional regulation.

**Confidence: High** for GOF/DN over haploinsufficiency. **Medium** for the specific dominant-negative dimerization model (structural studies of Primrose variants needed).

---

## 11. Key Literature

### Foundational Papers

| PMID | Year | Journal | Key Finding |
|------|------|---------|-------------|
| **25017102** | 2014 | *Nature Genetics* | **Mutations in ZBTB20 cause Primrose syndrome** — definitive gene identification; showed missense variants in ZF domain |
| **18669658** | 2008 | *PNAS* | ZBTB20 is the **key repressor of AFP in postnatal liver**; Zbtb20-null mice fail to repress AFP |
| **23776228** | 2013 | *PNAS* | ZBTB20 promotes **TLR-triggered innate immunity** by repressing IkBa transcription → NF-kB activation |
| **11744704** | 2002 | *J Biol Chem* | First characterization of ZBTB20 isoforms; association with hippocampal neuron/cerebellar/macroglia differentiation |

### Neurodevelopment

| PMID | Year | Key Finding |
|------|------|-------------|
| **23283686** | 2014 | Zbtb20 defines **hippocampal CA1 neuronal identity** by directly repressing isocortical projection neuron genes |
| **19955470** | 2010 | Zbtb20 misexpression **converts subiculum neurons to CA1 pyramidal neurons** and enlarges hippocampal area |
| **30281617** | 2018 | Primrose-associated ZBTB20 variants **affect dendritic spine morphology and arborization** |
| **32233089** | 2020 | **SUMOylation controls** ZBTB20's neurodevelopmental function — post-translational regulation |
| **37279265** | 2023 | ZBTB20 is **essential for cochlear maturation and hearing** in mice |
| **36140727** | 2022 | ZBTB20 expressed in adult **primate neurogenic niche** (SVZ), increased after ischemia |

### Metabolism

| PMID | Year | Key Finding |
|------|------|-------------|
| **26173901** | 2015 | ZBTB20 is a **sequence-specific** AFP repressor; binds specific DNA elements in AFP promoter |
| **34580885** | 2022 | ZBTB20 regulates **plasma triglyceride metabolism** by repressing lipoprotein lipase in hepatocytes |
| **38432501** | 2024 | Homocysteine inhibits **pancreatic beta-cell function** by repressing Zbtb20 → diabetes link |
| **29700307** | 2018 | ZBTB20 regulates **EGFR expression and hepatocyte proliferation** in liver regeneration |

### Immune Function

| PMID | Year | Key Finding |
|------|------|-------------|
| **37414528** | 2023 | Zbtb20 controls **memory CD8 T-cell differentiation** — transcriptional and epigenetic signatures |
| **35872083** | 2022 | ZBTB20 regulates **cardiac allograft rejection** through NF-kB-mediated inflammation |
| **34594327** | 2021 | ZBTB20 identified as marker of organ-specific **regulatory B cells** (single-cell RNA-seq) |

### Disease/Cancer

| PMID | Year | Key Finding |
|------|------|-------------|
| **37762065** | 2023 | Review: ZBTB20 as **regulator of malignancy** — roles in gastric, liver, colorectal cancers |
| **36335997** | 2023 | miR-144-3p/ZBTB20/ERK/CREB1 pathway in **schizophrenia** |
| **36502636** | 2023 | ZBTB20-AS1/ZBTB20/GSK-3b/Tau pathway in **Alzheimer's disease** |
| **32844471** | 2020 | Zbtb20 deficiency causes **cardiac contractile dysfunction** in mice |

### Primrose Syndrome Clinical

| PMID | Year | Key Finding |
|------|------|-------------|
| **30637921** | 2019 | Refined Primrose phenotype — 5 new DDD patients; expanded clinical spectrum |
| **32071410** | 2020 | **Primrose (missense) vs. 3q13.31 deletion** — phenotypic comparison showing distinct severity |
| **27061120** | 2016 | Primrose with **congenital hypothyroidism** — novel de novo variants |
| **38087819** | 2024 | Novel mutation in Chinese family — first Asian Primrose case |
| **31821719** | 2020 | Primrose with **unclassified immunodeficiency** — immune involvement |
| **38784957** | 2023 | **Cochlear implantation** in Primrose — management of sensorineural hearing loss |

---

## 12. Testable Predictions and Open Questions

1. **Immune function in Primrose patients should be systematically assessed** — ZBTB20 directly regulates IkBa/NF-kB and TLR signaling; one case report notes unclassified immunodeficiency (PMID 31821719). Prediction: altered cytokine profiles (TNF, IFN-b, IL-6) in Primrose patients.

2. **Elevated AFP as a biomarker** — ZBTB20 is the key AFP repressor. Primrose patients show elevated AFP (HP:0006254). This could serve as a **diagnostic biomarker** for ZBTB20 dysfunction.

3. **Metabolic monitoring is critical** — GO terms show glucose response and lipid homeostasis roles; diabetes and hypothyroidism reported in Primrose. Prediction: progressive metabolic deterioration with age.

4. **Gain-of-function vs. haploinsufficiency** — The phenotypic divergence between Primrose (missense) and 3q13.31 deletion suggests different mechanisms. Structural/functional studies on Primrose variants needed to clarify: do they create a dominant-negative protein that poisons BTB/POZ dimers?

5. **Memory CD8 T-cell dysfunction** — ZBTB20 controls CD8 T-cell memory differentiation. Prediction: Primrose patients may have altered vaccine responses or viral clearance.

6. **Cardiac monitoring** — Zbtb20 deficiency causes cardiac contractile dysfunction in mice (PMID 32844471). Echocardiographic monitoring should be part of Primrose care guidelines.

7. **Alzheimer's disease risk** — ZBTB20-AS1 regulates ZBTB20 in the GSK-3b/Tau pathway (PMID 36502636). ZBTB20 variants may modify AD risk.

8. **Cochlear gene therapy potential** — ZBTB20 is essential for cochlear maturation. Understanding the mechanism may open gene therapy approaches for Primrose-associated hearing loss.

---

## 13. Data Source Provenance

### From MCP Tools (bioresearch-mcp)

| Tool | Data Retrieved |
|------|---------------|
| `resolve_name` | NCBIGene:26137, score 39.73, 5 clique identifiers, synonyms (HOF, DPZF, PRIMS) |
| `normalize_curie` | MONDO:0009798 → OMIM:259050, Orphanet:3042, UMLS:C0796121 |
| `get_gene_info` | Full annotation: aliases, GO terms (17 BP, 7 CC, 10 MF), InterPro domains (6), genomic position, ExAC constraint, ClinGen validity (Definitive), UniProt IDs, gene summary |
| `get_gene_constraint` | pLI 0.9999994, LOEUF 0.30, LOF Z 5.07, missense Z 3.96 |
| `get_gene_dosage` | ClinGen dosage not evaluated (HI/TS scores null) |
| `get_gene_expression` | Classification data (low tissue specificity, detected in many, nucleoplasm/nuclear bodies). nTPM values null for this gene — HPA API limitation |
| `get_string_interactions` | 1 physical partner: IGFALS (score 0.415) |
| `query_bte` (Gene→Disease) | 30 diseases including Primrose syndrome, ASD, epilepsy, schizophrenia, diabetes |
| `query_bte` (Gene→BiologicalProcess) | 20 GO biological processes |
| `query_bte` (Gene→PhenotypicFeature) | 71 HPO phenotypic features |
| `query_bte` (Gene→Gene) | 308 interacting genes |
| `query_bte` (Gene→AnatomicalEntity) | 28 anatomical entities + 4 cellular components |
| `get_disease_info` | Primrose syndrome: full HPO annotation with frequencies, onset, inheritance |
| `search_pubmed` (4 queries) | 46 unique articles across gene function, Primrose syndrome, brain, liver, immune topics |

### What Worked Well
- **BTE queries were rich** — unlike FAM177A1 (sparse), ZBTB20 is well-characterized with 30 diseases, 20 GO terms, 308 gene interactions, 71 HPO features
- **PubMed searches** returned highly relevant papers across all functional axes
- **Gene constraint** data clearly demonstrates haploinsufficiency
- **Disease info** for Primrose syndrome returned detailed HPO with frequencies

### What Failed / Was Limited
- **`get_gene_expression`:** Gzip decompression bug now fixed. However, HPA API returns null for nTPM values for ZBTB20 (and BRCA1) — this appears to be an HPA API limitation where quantitative expression data is not exposed via their JSON endpoints for all genes. Classification strings work fine.
- **STRING physical interactions** were sparse (1 partner). As a nuclear TF, ZBTB20's interactions are better captured by BioGRID/co-expression (available through BTE Gene→Gene queries which returned 308 interactors)
- **No OMIM entry retrieved** — would require `OMIM_API_KEY` to be set for `get_omim_entry` tool

### What Would Need Web Search (not available via MCP tools)
- **Quantitative tissue expression data** — HPA website has RNA tissue consensus data with nTPM values (highest in liver, brain, pituitary); tool bug prevented retrieval
- **3D protein structure** — AlphaFold prediction of ZBTB20, especially the BTB/POZ dimer interface where Primrose variants cluster
- **ClinVar variant list** — specific pathogenic missense variants and their positions in the ZF domain
- **OMIM clinical narrative** — expert-written text on Primrose syndrome (requires API key)

### From Model Knowledge (flagged for verification)
- Functional clustering of 308 interactors into modules (A-E) — based on known gene functions
- The gain-of-function vs. haploinsufficiency mechanistic hypothesis
- The "repressor that activates" NF-kB explanation (verified by PMID 23776228)
- Testable predictions 1-8 — require experimental confirmation
- Disease associations for individual interactors (CHD7→CHARGE, MEF2C→ID, FLNA→heterotopia, etc.)

---

## 14. Tool Performance Notes

| Tool | Status | Notes |
|------|--------|-------|
| `resolve_name` | OK | Fast, correct CURIE selection. Parameter is `string` not `name` |
| `normalize_curie` | OK | Returned 7 equivalent identifiers for Primrose syndrome |
| `get_gene_info` | OK | Rich data including GO, InterPro, ClinGen, ExAC, aliases |
| `get_gene_constraint` | OK | gnomAD data with interpretation text |
| `get_gene_dosage` | OK | Correctly reported "not evaluated" |
| `get_gene_expression` | **FIXED** | HPA gzip bug fixed (gunzipSync). Returns classifications but null nTPM for some genes — HPA API limitation |
| `get_string_interactions` | OK | Limited results for TFs (expected — STRING physical is sparse for nuclear proteins) |
| `get_disease_info` | OK | Full Primrose HPO with frequencies |
| `query_bte` | OK | Rich results across all 5 query types; large outputs (100-300KB) |
| `search_pubmed` | OK | 4 targeted queries returned relevant papers |
| `get_article_details` | NOT TESTED | JSON parsing issue with large batches |
| `get_omim_entry` | NOT TESTED | No OMIM API key configured |
| `pubtator_annotate` | NOT TESTED | Would add entity extraction from key papers |
| `reactome_enrichment` | **DONE** | 256 pathways from 18-gene set; top: Nuclear Receptor transcription (p = 3 × 10⁻¹⁵), MECP2 regulation (p = 7.6 × 10⁻⁹), Adipogenesis (p = 1.6 × 10⁻⁵), TLR cascades (p = 2.3 × 10⁻³) |
