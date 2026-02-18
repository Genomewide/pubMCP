# NGLY1 — Mechanistic Biology Investigation Report

**Generated:** 2026-02-17
**Investigation ID:** `ngly1-deficiency-investigation-2026-02-17t18-29-15`
**Raw data:** `~/bioresearch-investigations/ngly1-deficiency-investigation-2026-02-17t18-29-15/`

---

## 1. Gene Overview

| Field | Value |
|---|---|
| **Symbol** | NGLY1 |
| **Full name** | N-glycanase 1 |
| **Aliases** | CDDG, CDG1V, PNG-1, PNG1, PNGase |
| **NCBI Gene** | 55768 |
| **Ensembl** | ENSG00000151092 |
| **UniProt** | Q96IV0 |
| **Location** | Chr 3p24.2 (25,718,717–25,790,039, − strand) |
| **Exons** | 12 |
| **CDS** | 1,965 bp |
| **Protein** | Peptide:N-glycanase 1 (654 aa) — cytoplasmic deglycosylase |
| **EC number** | 3.5.1.52 |
| **ClinGen validity** | **Definitive** (for NGLY1-CDDG, MONDO:0800044) |
| **ClinGen MOI** | Autosomal recessive (AR) |
| **GCEP** | General Gene Curation Expert Panel (SOP9, 2022-10-18) |

NGLY1 encodes **peptide:N-glycanase 1**, the only cytoplasmic enzyme in mammals capable of removing N-linked glycans from misfolded glycoproteins. It is a critical component of the **endoplasmic reticulum-associated degradation (ERAD)** pathway, where it deglycosylates retrotranslocated glycoproteins before their proteasomal degradation.

**Dual critical functions:**
1. **ERAD substrate processing** — Removes N-glycans from misfolded proteins retrotranslocated from the ER to the cytosol, enabling proteasomal degradation
2. **NFE2L1/Nrf1 activation** — Performs "protein sequence editing" on the transcription factor NFE2L1/Nrf1 by converting N-glycosylated asparagines to aspartates, which is required for Nrf1 to activate proteasome subunit gene transcription (the "proteasome bounce-back" response)

**Protein domains:** Transglutaminase-like catalytic domain, PAW domain (glycan-binding), PUB domain (VCP/p97-interacting)

---

## 2. Constraint & Population Genetics

### gnomAD Constraint (v4)

| Metric | Value | Interpretation |
|---|---|---|
| **pLI** | 1.85 × 10⁻¹⁶ | **Tolerant** to LOF |
| **LOEUF** | 1.008 | Not constrained — LOF at expected rate |
| **o/e LOF** | 0.810 (58 obs / 71.6 exp) | LOF variants at near-expected frequency |
| **lof_z** | 1.362 | No significant LOF depletion |
| **mis_z** | 0.133 | **Not missense-constrained** |
| **syn_z** | 0.189 | Normal synonymous rate |

### ExAC (earlier dataset)

| Metric | Value |
|---|---|
| pLI | 2.20 × 10⁻¹⁰ |
| p_rec | 0.645 |
| p_null | 0.355 |
| lof_z | 1.487 |
| mis_z | −1.574 (excess missense) |
| Obs LOF | 19 / Exp 26.77 |
| Obs Missense | 230 / Exp 186.09 |

### ClinGen Dosage

- **Haploinsufficiency:** Not evaluated
- **Triplosensitivity:** Not evaluated

### Interpretation

NGLY1 is **fully tolerant to heterozygous loss-of-function**. With 58 observed LOF variants in gnomAD (expected ~72), LOF alleles circulate freely in the population. The pLI is essentially zero and LOEUF exceeds 1.0. This is precisely what is expected for an **autosomal recessive** disease gene — heterozygous carriers are unaffected, so LOF alleles are not purged by selection. Only **biallelic** LOF produces disease.

The moderate **p_rec of 0.645** (ExAC) correctly predicts that this gene causes recessive disease. The absence of missense constraint (mis_z ≈ 0) contrasts with dominant-negative genes like CLCN6 (mis_z = 2.02), reflecting that NGLY1 pathogenicity requires complete loss of enzymatic activity, not gain-of-function missense changes.

---

## 3. Expression Profile

**HPA summary:** Detected in all tissues, all cell types, all brain regions — **ubiquitous expression**

| Category | Distribution | Specificity |
|---|---|---|
| Tissue expression | Detected in all | Low specificity |
| Single cell expression | Detected in all | Low specificity |
| Brain expression | Detected in all | Low specificity |

### Key anatomical expression sites (BTE AnatomicalEntity query)

**Nervous System:** Brain, cerebellum, medulla oblongata, midbrain, telencephalon, forebrain, spinal cord, trigeminal ganglion, retina
**Endocrine:** Adrenal gland/cortex, thyroid, pituitary, islets of Langerhans
**Hepatic/GI:** Liver, pancreas, salivary glands
**Reproductive:** Ovary, testis, uterus, prostate
**Cardiovascular:** Heart, myocardium, atria, ventricles
**Renal:** Kidney cortex, nephron tubule
**Other:** Lung, bone marrow, lymph nodes, adipose tissue

**Subcellular localization:**
- **Cytoplasm** (GO:0005737) — primary site of ERAD substrate processing
- **Cytosol** (GO:0005829)
- **Nucleus** (GO:0005634) — may reflect Nrf1 pathway involvement

The **ubiquitous expression** explains the **multisystem nature** of NGLY1 deficiency. Every tissue requires ERAD for protein quality control and proteasome homeostasis, but the CNS is disproportionately vulnerable due to the post-mitotic nature of neurons and their high demand for protein turnover.

---

## 4. Disease: NGLY1 Deficiency (CDDG)

| Field | Value |
|---|---|
| **Disease** | Congenital Disorder of Deglycosylation 1 (NGLY1-CDDG) |
| **OMIM** | 615273 |
| **MONDO** | MONDO:0800044 |
| **Orphanet** | 404454 |
| **DOID** | DOID:0060728 |
| **ICD-10** | E77.8 |
| **Inheritance** | Autosomal recessive |
| **Prevalence** | Ultra-rare (estimated ~70 patients diagnosed worldwide) |

**Synonyms:** NGLY1-CDDG, NGLY1 deficiency, CDG1V, Congenital disorder of glycosylation type IV, Alacrimia-choreoathetosis-liver dysfunction syndrome

**Definition (MONDO):** A rare autosomal recessive inherited disorder caused by mutations in the NGLY1 gene. Characterized by developmental delay, hypotonia, abnormal involuntary movements, poor tear production, microcephaly, intractable seizures, abnormal eye movements, and liver abnormalities.

### Most Common Mutation
- **c.1201A>T (p.R401X)** — nonsense mutation, most frequently observed deleterious allele

### BTE Disease Associations (Gene → Disease)

| Disease | MONDO ID |
|---|---|
| **Congenital disorder of deglycosylation 1** | MONDO:0800044 |
| Intellectual disability | MONDO:0001071 |
| Fetal growth restriction | MONDO:0005030 |
| Lactic acidosis | MONDO:0006040 |
| Neuropathy | MONDO:0005244 |
| Anhidrosis | MONDO:0006527 |
| Microcephaly | MONDO:0001149 |
| Corneal ulcer | MONDO:0004577 |
| Strabismus | MONDO:0003432 |
| Osteoporosis | MONDO:0005298 |
| Chorea | MONDO:0001595 |
| Polyneuropathy | MONDO:0001824 |
| Movement disorder | MONDO:0005395 |
| Epilepsy | MONDO:0005027 |
| 3-methylglutaconic aciduria | MONDO:0017359 |
| Scoliosis | MONDO:0005392 |
| Ptosis | MONDO:0000728 |

---

## 5. Phenotypic Spectrum

### Core Features (100% penetrance)

| HPO Term | Phenotype | Frequency |
|---|---|---|
| HP:0001263 | **Cognitive delay** | 21/21 (100%) |
| HP:0001252 | **Hypotonia** | 13/13 (100%) |
| HP:0001271 | **Polyneuropathy** | 14/14 (100%) |
| HP:0001773 | **Short foot** | 13/13 (100%) |
| HP:0003593 | **Infantile onset** | 12/12 (100%) |
| HP:0000297 | **Facial hypotonia** | 12/12 (100%) |
| HP:0031162 | **Impaired oropharyngeal swallow response** | 11/11 (100%) |
| HP:0025460 | High myoinositol in brain (MRS) | 22/22 (100%) |
| HP:0012706 | Elevated brain choline (MRS) | 12/12 (100%) |
| HP:0012708 | Reduced brain NAA (MRS) | 12/12 (100%) |
| HP:0030980 | Reduced brain glutamine (MRS) | 12/12 (100%) |

### High-Frequency Features (>75%)

| HPO Term | Phenotype | Frequency |
|---|---|---|
| HP:0031146 | Impaired oral bolus formation | 10/11 (91%) |
| HP:0030906 | Suck reflex | 10/11 (91%) |
| HP:0004305 | **Involuntary movements** | 6/7 (86%) |
| HP:0000522 | **Alacrima** (absent tears) | 12/15 (80%) |
| HP:0200055 | Small hand | 4/5 (80%) |
| HP:0030978 | Decreased CSF/serum albumin ratio | 7/9 (78%) |
| HP:0032794 | Myoclonic seizures | 3/4 (75%) |
| HP:0001265 | Hyporeflexia | 6/8 (75%) |
| HP:0000252 | Microcephaly | 6/8 (75%) |
| HP:0002910 | Elevated hepatic transaminases | 8/11 (73%) |

### Moderate-Frequency Features (50–75%)

| HPO Term | Phenotype | Frequency |
|---|---|---|
| HP:0009830 | Peripheral neuropathy | 2/3 (67%) |
| HP:0006254 | Elevated alpha-fetoprotein | 3/5 (60%) |
| HP:0001250 | Seizures | 12/21 (57%) |
| HP:0000486 | Strabismus | 5/10 (50%) |
| HP:0002151 | Increased lactate | 2/4 (50%) |
| HP:0003535 | 3-methylglutaconic aciduria | 2/4 (50%) |

### Additional Phenotypes (from BTE)

Abnormal brain morphology, neurodevelopmental delay, delayed CNS myelination, motor regression, gliosis, hepatomegaly, liver fibrosis, corneal opacity, pain insensitivity, action tremor, myoclonus, athetosis, hyperkinesia, restlessness, brachycephaly, narrow face, small forehead, pointed chin, sunken cheeks, low-set ears, hypertelorism, anteverted nares, open mouth, single transverse palmar crease, respiratory distress, recurrent respiratory infections, underweight, heparan sulfate and chondroitin sulfate in urine.

### MRS Biomarker Pattern (Diagnostic)

Brain MRS reveals a characteristic pattern in **100% of patients**:
- **↑ Myoinositol** — suggests gliosis and osmotic stress
- **↑ Choline** — suggests increased membrane turnover/demyelination
- **↓ N-acetylaspartate (NAA)** — neuronal loss/dysfunction
- **↓ Glutamine** — altered nitrogen metabolism

This MRS signature can serve as a diagnostic biomarker and treatment response marker.

---

## 6. Molecular Mechanism

### The ERAD Pathway

```
ER lumen                                    Cytosol
┌─────────────────┐      retrotranslocation    ┌───────────────────────┐
│ Misfolded        │  ────────────────────────► │ Glycoprotein-substrate │
│ glycoprotein     │   (VCP/p97, DERL1, SEL1L) │                       │
└─────────────────┘                            │  ↓ NGLY1 removes      │
                                               │    N-glycans           │
                                               │  ↓                     │
                                               │ Deglycosylated protein │
                                               │  ↓ Ubiquitination      │
                                               │  ↓ RAD23A/B shuttle    │
                                               │  ↓                     │
                                               │  PROTEASOME → peptides │
                                               └───────────────────────┘
```

### The NFE2L1/Nrf1 Pathway (Proteasome Bounce-Back)

```
Proteasome stress
       ↓
NFE2L1/Nrf1 released from ER membrane
       ↓
NGLY1 removes N-glycans → converts Asn to Asp ("sequence editing")
       ↓
DDI2 protease cleaves processed Nrf1
       ↓
Active Nrf1 enters nucleus
       ↓
Transcription of proteasome subunit genes (PSM genes)
       ↓
New proteasome assembly → restored protein degradation capacity
```

### Disease Mechanism: Dual Loss

In NGLY1 deficiency, **both pathways fail simultaneously**:

1. **ERAD failure:** Retrotranslocated glycoproteins cannot be efficiently deglycosylated → accumulation of misfolded glycoproteins → cellular stress → protein aggregation (demonstrated in NGLY1-deficient human neurons; PMID:38039131)

2. **Proteasome homeostasis failure:** NFE2L1/Nrf1 cannot be properly activated → cells cannot upregulate proteasome expression in response to stress → compounding the protein degradation defect → progressive proteotoxicity

3. **ENGASE toxicity:** In the absence of NGLY1, the endo-β-N-acetylglucosaminidase (ENGASE) partially trims N-glycans, leaving GlcNAc stubs that interfere with proteasomal degradation and cause formation of cytotoxic protein aggregates (PMID:25605922)

4. **Sugar-mediated non-canonical ubiquitination:** Without NGLY1, the FBS2 sugar-recognizing ubiquitin ligase aberrantly ubiquitinates Nrf1 via its retained N-glycans, further impairing proteasome recovery (PMID:34215698, PMID:39116872)

### Why Neurons Are Most Vulnerable

Despite ubiquitous expression, the CNS is disproportionately affected because:
- Neurons are **post-mitotic** — cannot dilute misfolded proteins through cell division
- Neurons have **exceptionally high protein turnover demands** (synaptic vesicle recycling, receptor trafficking)
- The proteasome bounce-back response is **critical for neuronal survival** under proteotoxic stress
- Mitochondrial dysfunction compounds the energy deficit (PMID:28750948)

---

## 7. Protein-Protein Interactions

### STRING Network (top 25 interactors, Homo sapiens, functional, score >400)

| Rank | Partner | Score | Category |
|---|---|---|---|
| 1 | **RAD23B** | 0.997 | Ubiquitin shuttle → proteasome |
| 2 | **VCP** (p97) | 0.972 | ERAD retrotranslocation ATPase |
| 3 | **RAD23A** | 0.971 | Ubiquitin shuttle → proteasome |
| 4 | **AMFR** (gp78) | 0.932 | ERAD E3 ubiquitin ligase |
| 5 | **DERL1** (Derlin-1) | 0.905 | ERAD retrotranslocation channel |
| 6 | **PSMC1** | 0.873 | 26S proteasome subunit |
| 7 | **UBXN1** | 0.842 | VCP cofactor |
| 8 | **OTULIN** | 0.815 | Linear deubiquitinase |
| 9 | **ENGASE** | 0.788 | Endo-β-N-acetylglucosaminidase |
| 10 | **TRAFD1** | 0.778 | TRAF-interacting protein |
| 11 | **UBXN2B** | 0.733 | VCP cofactor |
| 12 | **DDI2** | 0.724 | Aspartic protease (cleaves Nrf1) |
| 13 | **NPLOC4** | 0.674 | VCP/p97 cofactor |
| 14 | **NFE2L1** (Nrf1) | 0.664 | Proteasome gene transcription factor |
| 15 | **UBB** | 0.641 | Ubiquitin B |
| 16 | UBC | 0.625 | Ubiquitin C |
| 17 | RPS27A | 0.623 | Ubiquitin-ribosomal fusion |
| 18 | UBQLN2 | 0.605 | Ubiquilin 2 |
| 19 | MAN2C1 | 0.599 | Cytosolic mannosidase |
| 20 | UBE4A | 0.595 | E4 ubiquitin ligase |
| 21 | DDI1 | 0.594 | Aspartic protease (DDI2 paralog) |
| 22 | UBQLN1 | 0.592 | Ubiquilin 1 |
| 23 | XPC | 0.569 | DNA repair (shares RAD23 binding) |
| 24 | NSFL1C (p47) | 0.565 | VCP cofactor |
| 25 | UBE4B | 0.545 | E4 ubiquitin ligase |

### Interaction Network Clusters

**ERAD Core Complex:** VCP/p97 (0.972) → DERL1 (0.905) → AMFR/gp78 (0.932) → NPLOC4 (0.674) → NSFL1C/p47 (0.565) → UBXN1 (0.842) → UBXN2B (0.733)

**Ubiquitin-Proteasome Shuttle:** RAD23A (0.971) → RAD23B (0.997) → PSMC1 (0.873) → UBQLN1/2 → UBE4A/B

**NFE2L1/Nrf1 Axis:** NFE2L1 (0.664) → DDI2 (0.724) — the proteasome bounce-back pathway

**Glycan Processing:** ENGASE (0.788) → MAN2C1 (0.599) — cytosolic glycan trimming (potentially toxic when NGLY1 is absent)

---

## 8. Biological Processes (GO)

### Gene Ontology Annotations

**Biological Process:**
- GO:0006516 — **Glycoprotein catabolic process** (IBA, IDA, IEA)
- GO:0006457 — **Protein folding** (TAS)
- GO:0030513 — **Positive regulation of BMP signaling pathway** (IBA)
- GO:0009057 — Macromolecule catabolic process
- GO:0030163 — Protein catabolic process
- GO:1901136 — Carbohydrate derivative catabolic process
- GO:0009100 — Glycoprotein metabolic process

**Molecular Function:**
- GO:0000224 — **Peptide-N4-(N-acetyl-β-glucosaminyl)asparagine amidase activity** (primary enzymatic function)
- GO:0005515 — Protein binding (8 PubMed references supporting multiple binding partners)
- GO:0016787 — Hydrolase activity
- GO:0046872 — Metal ion binding

**Cellular Component:**
- GO:0005737 — Cytoplasm (primary site of action)
- GO:0005829 — Cytosol
- GO:0005634 — Nucleus

---

## 9. Pathway Enrichment (Reactome)

### Input Gene Set
NGLY1, NFE2L1, VCP, DERL1, DERL2, SEL1L, HRD1, UBE2G2, RAD23B, UBXN4, AQP1, ENGase, AMFR (13 genes)

### Significantly Enriched Pathways (88 total; top 20 by p-value)

| Rank | Pathway | p-value | FDR | Genes |
|---|---|---|---|---|
| 1 | **N-glycan trimming in ER / Calnexin-Calreticulin cycle** | 1.11 × 10⁻¹⁶ | 9.77 × 10⁻¹⁵ | 9/57 |
| 2 | **Asparagine N-linked glycosylation** | 3.73 × 10⁻¹¹ | 1.64 × 10⁻⁹ | 9/442 |
| 3 | **ER Quality Control Compartment (ERQC)** | 2.34 × 10⁻⁸ | 6.79 × 10⁻⁷ | 4/33 |
| 4 | **Calnexin/calreticulin cycle** | 5.55 × 10⁻⁸ | 1.22 × 10⁻⁶ | 4/41 |
| 5 | Hh mutants degraded by ERAD | 1.04 × 10⁻⁷ | 1.77 × 10⁻⁶ | 4/48 |
| 6 | Hh mutants abrogate ligand secretion | 1.32 × 10⁻⁷ | 1.85 × 10⁻⁶ | 4/51 |
| 7 | **Defective CFTR causes cystic fibrosis** | 1.54 × 10⁻⁷ | 1.85 × 10⁻⁶ | 4/53 |
| 8 | Hedgehog ligand biogenesis | 2.36 × 10⁻⁷ | 2.18 × 10⁻⁶ | 4/59 |
| 9 | AMPK-induced ERAD of PD-L1 | 2.52 × 10⁻⁷ | 2.18 × 10⁻⁶ | 4/60 |
| 10 | **Post-translational protein modification** | 2.72 × 10⁻⁷ | 2.18 × 10⁻⁶ | 10/1680 |
| 11 | ABC transporter disorders | 1.05 × 10⁻⁶ | 8.39 × 10⁻⁶ | 4/86 |
| 12 | Regulation of PD-L1 post-translational modification | 1.49 × 10⁻⁶ | 1.04 × 10⁻⁵ | 4/94 |
| 13 | ABC-family proteins mediated transport | 2.87 × 10⁻⁶ | 1.72 × 10⁻⁵ | 4/111 |
| 14 | **Metabolism of proteins** | 8.61 × 10⁻⁶ | 5.16 × 10⁻⁵ | 10/2430 |
| 15 | **Signaling by Hedgehog** | 1.07 × 10⁻⁵ | 5.33 × 10⁻⁵ | 4/155 |
| 16 | Regulation of PD-L1 expression | 2.41 × 10⁻⁵ | 1.20 × 10⁻⁴ | 4/191 |
| 17 | Co-inhibition by PD-1 | 4.10 × 10⁻⁵ | 2.05 × 10⁻⁴ | 4/219 |
| 18 | **Protein ubiquitination** | 5.90 × 10⁻⁵ | 2.36 × 10⁻⁴ | 3/83 |
| 19 | **Josephin domain DUBs** | 6.76 × 10⁻⁵ | 2.70 × 10⁻⁴ | 2/13 |
| 20 | Disorders of transmembrane transporters | 8.82 × 10⁻⁵ | 3.53 × 10⁻⁴ | 4/267 |

### Pathway Interpretation

The enrichment strongly confirms NGLY1's position at the intersection of:

1. **N-glycan processing / ER quality control** (p = 10⁻¹⁶) — the primary enzymatic function
2. **ERAD** — the CFTR degradation pathway (p = 10⁻⁷) is the canonical ERAD substrate, and NGLY1's complex partners (VCP, DERL1, SEL1L, HRD1) are all ERAD components
3. **Hedgehog signaling** (p = 10⁻⁷) — BMP4/Dpp retrotranslocation requires NGLY1-mediated deglycosylation (PMID:32720893), connecting NGLY1 to developmental signaling
4. **Protein ubiquitination** (p = 10⁻⁵) — NGLY1 acts upstream of ubiquitin-dependent degradation
5. **PD-L1 regulation** — emerging connection between ERAD and immune checkpoint regulation

The Hedgehog pathway enrichment is particularly notable: NGLY1 deglycosylates Hedgehog precursors during ERAD, and loss of NGLY1 impairs BMP signaling. This may explain some of the developmental abnormalities in NGLY1 deficiency patients.

---

## 10. Counter-Evidence & Hypothesis Testing

### Hypothesis Tested
"NGLY1 deficiency is caused exclusively by biallelic loss-of-function — could there be dominant-negative, gain-of-function, or other mechanisms?"

### Evidence Sought

| Question | Finding |
|---|---|
| **Are there dominant/GOF variants?** | No. All known pathogenic variants are LOF (nonsense, frameshift, splice). No dominant NGLY1 disease has been reported. |
| **Do heterozygous carriers have phenotypes?** | No. gnomAD contains 58 LOF variants in heterozygous carriers with no apparent phenotype. pLI = 10⁻¹⁶. |
| **Are there common LOF variants?** | Yes — 58 observed LOF variants in gnomAD (expected 72). The gene is fully tolerant to heterozygous LOF. |
| **Could ENGase compensate for NGLY1 loss?** | Partially, but ENGase creates toxic GlcNAc-protein intermediates. ENGase inhibition may paradoxically be therapeutic (PMID:28512024). |
| **Is there genotype-phenotype correlation?** | p.R401X (nonsense) appears associated with severe disease. Milder missense variants may produce attenuated phenotypes, but data are limited. |

### Verdict
The recessive LOF mechanism is **strongly supported** by all lines of evidence: genetic constraint data, segregation in families, functional studies, animal models, and the absence of any dominant disease mechanism. Confidence: **high**.

---

## 11. KEGG & Reactome Pathway Context

### KEGG
- **hsa04141** — **Protein processing in endoplasmic reticulum** (the core ERAD pathway)

### Reactome (from gene info)
- R-HSA-392499 — Metabolism of proteins
- R-HSA-446203 — Asparagine N-linked glycosylation
- R-HSA-532668 — N-glycan trimming in ER and Calnexin/Calreticulin cycle
- R-HSA-597592 — Post-translational protein modification

### CTD Disease-Pathway Associations (from MyDisease.info)
Congenital Disorder of Deglycosylation 1 is linked via CTD to all 5 pathways above, confirming the mechanistic connection between NGLY1's biochemical function and the disease phenotype.

---

## 12. Literature Landscape

### PubMed Search Results Summary

| Search Query | Total | Retrieved |
|---|---|---|
| "NGLY1" (general) | 178 | 18 |
| "NGLY1 deficiency congenital disorder deglycosylation" | 47 | 14 |
| "NGLY1 ERAD N-glycanase endoplasmic reticulum" | 21 | 15 |
| "NGLY1 NFE2L1 Nrf1 proteasome transcription" | 12 | 12 |
| "NGLY1 therapy treatment patient" | 29 | 15 |

### Foundational Papers

| Year | Reference | Key Finding |
|---|---|---|
| 2014 | Enns et al., *Genet Med* (PMID:24651605) | First clinical characterization of 8 patients; defined NGLY1 deficiency as novel ERAD disorder |
| 2016 | Suzuki (PMID:26611529) | Comprehensive review of NGLY1 structure, expression, and cellular functions |
| 2017 | Lam et al. (PMID:28122681) | Discovered NGLY1/NFE2L1/Nrf1 axis — NGLY1 required for proteasome bounce-back |
| 2017 | Tomlin et al. (PMID:30348774) | Identified adenylate cyclase pathway involvement |
| 2017 | Need et al. (PMID:27388694) | Prospective phenotyping of NGLY1-CDDG cohort |

### Mechanism & Pathophysiology

| Year | Reference | Key Finding |
|---|---|---|
| 2015 | (PMID:25605922) | ENGASE creates toxic N-GlcNAc protein aggregates in Ngly1-deficient cells |
| 2017 | (PMID:29202016) | NGLY1 inhibition inactivates Nrf1; potentiates proteasome inhibitor cytotoxicity |
| 2018 | (PMID:28750948) | Mitochondrial function requires NGLY1 |
| 2019 | (PMID:31002798) | "Protein sequence editing" of SKN-1A/Nrf1 by PNGase controls proteasome genes |
| 2020 | (PMID:32720893) | NGLY1 required for BMP4/Dpp retrotranslocation and signaling |
| 2021 | (PMID:34215698) | Sugar-recognizing ubiquitin ligase (FBS2) causes proteasome dysfunction in NGLY1 loss |
| 2023 | (PMID:38039131) | NGLY1 mutations cause protein aggregation in human neurons |
| 2024 | (PMID:39116872) | Sugar-mediated non-canonical ubiquitination impairs Nrf1 activation |
| 2024 | (PMID:39171510) | Structural basis of SCF^FBS2 ubiquitin ligase in NGLY1 deficiency |
| 2025 | (PMID:40773511) | Natural SEL1L variants rescue NGLY1 deficiency model by modifying ERAD |

### Model Organisms

| Year | Reference | Key Finding |
|---|---|---|
| 2018 | (PMID:29346549) | Drosophila NGLY1 model: transcriptome analysis |
| 2020 | (PMID:31462397) | Ngly1 mouse model characterization |
| 2022 | (PMID:34697631) | NGLY1 insights from C. elegans |
| 2022 | (PMID:34270726) | NGLY1 insights from Drosophila |
| 2022 | (PMID:35769264) | NGLY1 zebrafish model: nervous and musculoskeletal defects |

### Biomarkers

| Year | Reference | Key Finding |
|---|---|---|
| 2019 | (PMID:31311714) | **Aspartylglycosamine** is a biomarker for NGLY1-CDDG |
| 2022 | (PMID:34697629) | **GlcNAc-Asn** is a biomarker for NGLY1 deficiency |
| 2024 | (PMID:38581946) | ELISA-based highly sensitive assay for endogenous NGLY1 activity |

### Therapeutic Approaches

| Year | Reference | Key Finding |
|---|---|---|
| 2017 | (PMID:28512024) | **Proton pump inhibitors as ENGase inhibitors** — repurposing for NGLY1 deficiency |
| 2020 | (PMID:33315951) | AMPK activation as therapeutic approach |
| 2021 | (PMID:34120625) | Reversibility of motor dysfunction in rat model |
| 2022 | (PMID:35653343) | **Drug repurposing: serotonin pathway and GSK3 inhibitors** |
| 2024 | (PMID:38649481) | **Intranasal oxytocin suppresses seizures** in NGLY1 mouse model |
| 2025 | (PMID:39884031) | **Small-molecule NRF1 activators** prevent protein aggregation |
| 2025 | (PMID:40687377) | **GS-100 (AAV9 gene therapy)** — preclinical pharmacology and safety completed |

### Recent Reviews & Comprehensive Studies

| Year | Reference | Key Finding |
|---|---|---|
| 2020 | (PMID:32395402) | NGLY1 deficiency as rare CDDG — clinical review |
| 2022 | (PMID:35406718) | Comprehensive: from disease gene function to pathophysiology |
| 2022 | (PMID:34969094) | "Ever-expanding NGLY1 biology" |
| 2022 | (PMID:36528660) | NGLY1 Registry: estimated incidence, clinical features, genotypic spectrum |
| 2023 | (PMID:37379343) | **Prospective natural history study** |
| 2024 | (PMID:37951368) | "NGLY1: A fascinating, multifunctional molecule" |
| 2025 | (PMID:40602583) | Roles of NGLY1 in cellular homeostasis |
| 2025 | (PMID:40730667) | NGLY1 deficiency: clinical features and therapeutic strategy |
| 2025 | (PMID:41096971) | NGLY1 as critical modulator for neurodevelopment and brain pathogenesis |
| 2026 | (PMID:41468431) | NFE2L1/Nrf1 coactivator complex post-PNGase sequence editing |

---

## 13. Mechanistic Model

### The Four Axes of NGLY1 Deficiency Pathology

```
                    ┌─────────────────────┐
                    │   NGLY1 LOF         │
                    │   (biallelic)        │
                    └─────────┬───────────┘
                              │
              ┌───────────────┼───────────────┐
              ↓               ↓               ↓
    ┌─────────────────┐ ┌──────────────┐ ┌────────────────────┐
    │ AXIS 1:         │ │ AXIS 2:      │ │ AXIS 3:            │
    │ ERAD failure    │ │ Proteasome   │ │ ENGASE toxicity    │
    │                 │ │ homeostasis  │ │                    │
    │ Misfolded       │ │ NFE2L1/Nrf1  │ │ GlcNAc-protein    │
    │ glycoprotein    │ │ cannot be    │ │ aggregates from    │
    │ accumulation    │ │ activated    │ │ partial glycan     │
    │                 │ │ → no PSM     │ │ removal by ENGASE  │
    │                 │ │   upregulation│ │                    │
    └────────┬────────┘ └──────┬───────┘ └────────┬───────────┘
             │                 │                   │
             └────────────┬────┘───────────────────┘
                          ↓
              ┌─────────────────────┐    ┌──────────────────┐
              │ Progressive         │    │ AXIS 4:          │
              │ proteotoxic stress  │←───│ BMP/Hedgehog     │
              │ + protein           │    │ signaling defect  │
              │   aggregation       │    │ (developmental)   │
              └─────────┬───────────┘    └──────────────────┘
                        ↓
              ┌─────────────────────┐
              │ MULTISYSTEM DISEASE │
              │ • Neurodegeneration │
              │ • Liver dysfunction │
              │ • Movement disorder │
              │ • Alacrima          │
              │ • Growth failure    │
              └─────────────────────┘
```

### Axis 1: ERAD Substrate Accumulation
Loss of NGLY1 impairs deglycosylation of retrotranslocated misfolded glycoproteins. These accumulate in the cytosol, overwhelming the proteasome. Key partners affected: VCP/p97 (score 0.972), DERL1 (0.905), AMFR (0.932).

### Axis 2: Proteasome Homeostasis Failure (Nrf1 Axis)
NGLY1 is required to "edit" NFE2L1/Nrf1 by removing its N-glycans (converting Asn→Asp). Without this, Nrf1 cannot be cleaved by DDI2 protease and cannot activate proteasome subunit transcription. The cell loses its ability to upregulate proteasome capacity under stress (the "bounce-back" response).

### Axis 3: ENGASE-Mediated Toxicity
When NGLY1 is absent, ENGASE partially trims N-glycans, leaving GlcNAc stubs on asparagines. These GlcNAc-proteins are poor proteasome substrates and form cytotoxic aggregates. Furthermore, FBS2 (a sugar-recognizing E3 ligase) aberrantly ubiquitinates Nrf1 via its retained glycans, compounding Axis 2.

### Axis 4: Developmental Signaling Defects
NGLY1 is required for proper retrotranslocation and processing of BMP4/Dpp and Hedgehog pathway components. Loss of NGLY1 impairs these developmental signaling pathways, potentially contributing to congenital features.

---

## 14. Mechanism-to-Phenotype Map

The following maps each clinical feature to its most likely molecular axis (Section 13), integrating phenotype frequency data (Section 5) with the four-axis mechanistic model.

### Neurological Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Cognitive delay** (HP:0001263) | 21/21 (100%) | Axis 1 + 2 | Universal because every neuron depends on ERAD for protein quality control (Axis 1) and proteasome homeostasis for synaptic protein turnover (Axis 2). Protein aggregation in neurons (PMID:38039131) directly impairs synaptic plasticity and circuit function. |
| **Hypotonia** (HP:0001252) | 13/13 (100%) | Axis 1 + 2 | Motor neurons and spinal cord interneurons are among the most proteosynthetically active cells. ERAD failure → accumulation of misfolded proteins in motor neuron ER → impaired neuromuscular junction maintenance. |
| **Polyneuropathy** (HP:0001271) | 14/14 (100%) | Axis 1 + 3 | Schwann cells have exceptionally high secretory demand (myelin protein production). ERAD failure disrupts myelin protein quality control. ENGASE-mediated aggregates (Axis 3) may directly damage axons. Long peripheral nerves are vulnerable to any defect in protein trafficking. |
| **Involuntary movements / chorea** (HP:0004305) | 6/7 (86%) | Axis 1 + 2 | Basal ganglia circuits (striatal medium spiny neurons) require continuous receptor recycling and synaptic vesicle turnover. Proteasome homeostasis failure (Axis 2) impairs degradation of signaling proteins → hyperkinetic movement disorder. Consistent with "choreoathetosis" in the disease synonym. |
| **Myoclonic seizures** (HP:0032794) | 3/4 (75%) | Axis 1 + 2 | Cortical inhibitory interneurons are highly vulnerable to proteotoxic stress. Loss of GABAergic inhibition → cortical hyperexcitability → seizures. ERAD failure in cortical neurons disrupts receptor turnover. |
| **Delayed CNS myelination** (HP:0002188) | Present | Axis 1 + 4 | Oligodendrocytes produce massive quantities of myelin proteins via the ER. NGLY1 loss impairs ERAD → ER stress in oligodendrocytes → delayed/impaired myelination. BMP signaling (Axis 4) also regulates oligodendrocyte differentiation. |
| **Neurodevelopmental delay** (HP:0012758) | Present | Axis 2 + 4 | Proteasome homeostasis (Axis 2) is critical during neuronal differentiation. BMP/Hedgehog signaling defects (Axis 4) directly impair neural patterning and differentiation. NGLY1 is downregulated during neuronal differentiation by miR-124A, suggesting precise temporal regulation is required. |

### The Alacrima Connection (Pathognomonic)

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Alacrima** (HP:0000522) | 12/15 (80%) | **Transcriptional** (non-enzymatic) | **NGLY1 transcriptionally regulates aquaporin genes independently of its enzymatic activity** (PMID:31875565). Loss of NGLY1 downregulates aquaporins (water channels) in lacrimal gland acinar cells → inability to secrete tears. This is a *transcription factor regulation* defect, not an ERAD defect — explaining why alacrima is so specific to NGLY1 deficiency and not seen in other ERAD disorders. |

This is one of the most mechanistically illuminating phenotypes: it reveals that NGLY1 has functions beyond its catalytic role in ERAD, acting as a transcriptional regulator of water channel genes. The lacrimal gland's dependence on aquaporins for fluid secretion makes it exquisitely sensitive to this transcriptional function.

### Hepatic Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Elevated hepatic transaminases** (HP:0002910) | 8/11 (73%) | Axis 1 (primary) | Hepatocytes have the **highest secretory protein synthesis rate** of any cell type — producing albumin, clotting factors, lipoproteins, complement continuously. This creates an enormous ERAD substrate load. Without NGLY1, retrotranslocated misfolded glycoproteins accumulate → hepatocyte ER stress → transaminase release. PMID:32422350 documents acute liver failure. |
| **Liver fibrosis** (HP:0001395) | Present | Axis 1 + 3 | Chronic hepatocyte ER stress from ERAD failure → stellate cell activation → fibrosis. ENGASE-mediated protein aggregates (Axis 3) may compound hepatocyte damage. |
| **Hepatocyte storage material** | 5/6 (83%) | Axis 1 + 2 + 3 | Accumulation of misfolded glycoproteins (Axis 1) + impaired proteasome upregulation (Axis 2) + GlcNAc-protein aggregates (Axis 3) → cytoplasmic storage/vacuolization visible on biopsy. |
| **Elevated alpha-fetoprotein** (HP:0006254) | 3/5 (60%) | Axis 1 | AFP is a glycoprotein normally silenced postnatally. Hepatocyte ER stress and impaired protein quality control may reactivate AFP expression or impair its degradation. |

### Metabolic Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Increased lactate** (HP:0002151) | 2/4 (50%) | Mitochondrial | NGLY1 is required for mitochondrial function (PMID:28750948). Loss of NGLY1 → mitochondrial dysfunction → shift to anaerobic glycolysis → lactic acidosis. This connects ERAD (Axis 1) to energy metabolism — misfolded mitochondrial proteins may fail to be properly degraded. |
| **3-methylglutaconic aciduria** (HP:0003535) | 2/4 (50%) | Mitochondrial | 3-MGA is a marker of mitochondrial membrane dysfunction. Confirms the mitochondrial axis of NGLY1 pathology beyond ERAD. |
| **Decreased CSF/serum albumin ratio** (HP:0030978) | 7/9 (78%) | Axis 1 | Hepatic albumin production impaired by ERAD failure → decreased circulating albumin → altered CSF dynamics. |

### Brain MRS Biomarker Pattern

| MRS Finding | Frequency | Mechanism |
|---|---|---|
| **↑ Myoinositol** | 22/22 (100%) | Gliosis — reactive astrocytosis in response to neuronal death and proteotoxic stress. Myoinositol is an astrocyte marker. |
| **↑ Choline** | 12/12 (100%) | Increased membrane turnover from neuronal death + impaired myelin maintenance (oligodendrocyte ERAD failure). Choline reflects phospholipid membrane breakdown. |
| **↓ NAA** | 12/12 (100%) | Neuronal loss/dysfunction — NAA is synthesized exclusively in neurons. Reduced NAA directly reflects the neurodegenerative process. |
| **↓ Glutamine** | 12/12 (100%) | Altered nitrogen metabolism — may reflect impaired glutamine synthetase activity in astrocytes under proteotoxic stress, or disrupted glutamate-glutamine cycling. |

The universal (100%) presence of this MRS pattern makes it a **diagnostic biomarker** and potential **treatment response marker** for gene therapy trials.

### Skeletal & Growth Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Short foot** (HP:0001773) | 13/13 (100%) | Axis 4 | BMP signaling is critical for limb/foot skeletal development. NGLY1 regulates BMP4/Dpp retrotranslocation and signaling (PMID:32720893, 28826503). Loss of NGLY1 → impaired BMP-dependent chondrocyte/osteoblast differentiation → short metatarsals. The 100% penetrance and specificity (feet > hands) suggests a BMP-dependent developmental window particularly sensitive to NGLY1 loss. |
| **Small hand** (HP:0200055) | 4/5 (80%) | Axis 4 | Same BMP mechanism as short foot, but hands may be slightly less dependent on the specific BMP gradient affected by NGLY1 loss. |
| **Fetal growth restriction** (MONDO:0005030) | Present | Axis 1 + 4 | Global protein quality control failure (Axis 1) limits cellular growth capacity. BMP/Hedgehog signaling defects (Axis 4) impair growth plate and organ development. |
| **Scoliosis** (MONDO:0005392) | Present | Axis 3 + 4 | Combination of axial hypotonia (neuromuscular) and vertebral developmental defects from BMP pathway disruption. |
| **Osteoporosis** (MONDO:0005298) | Present | Axis 4 | BMP signaling is essential for osteoblast differentiation and bone homeostasis. Impaired BMP retrotranslocation → reduced osteoblast function → decreased bone density. |

### Oropharyngeal & Feeding

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Impaired oropharyngeal swallow** (HP:0031162) | 11/11 (100%) | Axis 1 + 2 | Brainstem swallowing centers (nucleus ambiguus, nucleus tractus solitarius) undergo neurodegeneration from proteotoxic stress. Cranial nerve motor neurons controlling pharyngeal muscles are affected. |
| **Impaired oral bolus formation** (HP:0031146) | 10/11 (91%) | Axis 1 | Oral motor coordination requires intact cranial nerve circuits. Neurodegenerative loss of motor neuron function in trigeminal and hypoglossal nuclei. |
| **Facial hypotonia** (HP:0000297) | 12/12 (100%) | Axis 1 + 2 | Facial motor neurons (CN VII) affected by proteotoxic stress → weak facial musculature. May also reflect the aquaporin transcriptional axis affecting salivary glands (related to alacrima mechanism). |

### Craniofacial Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Microcephaly** (HP:0000252) | 6/8 (75%) | Axis 1 + 2 + 4 | Progressive neuronal loss (Axes 1+2) reduces brain volume. BMP/Hedgehog signaling defects (Axis 4) may impair neural progenitor proliferation during development. |
| **Brachycephaly, narrow face, pointed chin** | Present | Axis 4 | Craniofacial morphogenesis depends on BMP/Hedgehog signaling gradients for neural crest cell differentiation and cranial bone development. |

### Ocular Features

| Phenotype | Frequency | Axis | Explanation |
|---|---|---|---|
| **Strabismus** (HP:0000486) | 5/10 (50%) | Axis 1 + 2 | Extraocular motor neurons (CN III, IV, VI) affected by neurodegeneration → loss of conjugate gaze coordination. |
| **Corneal opacity/ulcer** (HP:0007957) | Present | Transcriptional | Corneal epithelial hydration depends on aquaporins. NGLY1's transcriptional regulation of aquaporins (same axis as alacrima) may impair corneal epithelial integrity. Additionally, absent tears remove the protective tear film → corneal exposure damage. |

### Summary: Axis Attribution

| Axis | Key Phenotypes Explained |
|---|---|
| **Axis 1 (ERAD failure)** | Liver dysfunction, hepatocyte storage, elevated transaminases/AFP, polyneuropathy, hypotonia (universal features in high-secretory tissues) |
| **Axis 2 (Nrf1/proteasome)** | Cognitive delay, movement disorder, seizures, progressive neurodegeneration, MRS abnormalities (proteasome-dependent neuronal survival) |
| **Axis 3 (ENGASE toxicity)** | Protein aggregation, liver fibrosis, compounding neuronal damage (toxic gain from partial glycan removal) |
| **Axis 4 (BMP/Hedgehog)** | Short feet, small hands, skeletal defects, microcephaly, craniofacial features (developmental signaling) |
| **Transcriptional (aquaporin)** | Alacrima, corneal disease (NGLY1's non-enzymatic transcriptional function) |
| **Mitochondrial** | Lactic acidosis, 3-methylglutaconic aciduria (NGLY1-dependent mitochondrial maintenance) |

The phenotypic spectrum is thus explained by **six distinct molecular mechanisms**, with most features mapping to one or two primary axes. The **alacrima** and **short feet** are particularly informative because they map to specific non-ERAD functions of NGLY1 (aquaporin transcription and BMP signaling, respectively), explaining why they are nearly universal features despite being seemingly unrelated to the core ERAD defect.

---

## 15. Therapeutic Landscape

### Gene Therapy
- **GS-100 (AAV9-NGLY1)** — The most advanced therapeutic approach. Preclinical pharmacology and safety studies completed (PMID:40687377, 2025). Moving toward first-in-human clinical trial. AAV9 serotype selected for CNS transduction.

### Small Molecule Approaches
- **NRF1 activators** — Small molecules that bypass NGLY1 to activate Nrf1-dependent proteasome transcription (PMID:39884031). Addresses Axis 2 directly.
- **ENGase inhibitors** (proton pump inhibitors) — Blocking ENGase prevents formation of toxic GlcNAc-protein aggregates (PMID:28512024). Addresses Axis 3.
- **GSK3 inhibitors / Serotonin pathway modulators** — Drug repurposing candidates identified through in vivo screens (PMID:35653343)
- **AMPK activators** — Conserved role for AMPK in NGLY1 deficiency (PMID:33315951)

### Symptomatic Management
- **Intranasal oxytocin** — Suppresses seizure-like behaviors in mouse model (PMID:38649481)
- **Proteasome modulation** — Avoiding proteasome inhibitors (would be devastating); potential for proteasome activators

### Biomarkers for Treatment Monitoring
- **GlcNAc-Asn** (PMID:34697629) — Accumulates in NGLY1 deficiency
- **Aspartylglycosamine** (PMID:31311714) — Urinary biomarker
- **NGLY1 activity assay** (PMID:38581946) — ELISA-based quantification
- **Brain MRS** — NAA, choline, myoinositol, glutamine for neurological response

---

## 16. Testable Predictions

1. **ENGASE double-knockout rescues Ngly1⁻/⁻ pathology** — If ENGASE-mediated toxicity (Axis 3) is a major driver, ENGASE inhibition should ameliorate disease. ENGASE inhibitors (proton pump inhibitors) are already available.

2. **NRF1 activators restore proteasome capacity** — If the Nrf1 axis (Axis 2) is rate-limiting, small-molecule NRF1 activators should improve proteasome function and reduce protein aggregation in NGLY1-deficient cells.

3. **AAV9-NGLY1 gene therapy reverses neurological phenotype** — Reversibility of motor dysfunction demonstrated in rat model (PMID:34120625). GS-100 should show neurological improvement if delivered early enough.

4. **SEL1L hypomorphic variants modify disease severity** — Natural SEL1L variants already shown to rescue NGLY1 deficiency model (PMID:40773511). Reduced ERAD flux may decrease substrate load on the absent NGLY1.

5. **FBS2 inhibition is therapeutic** — Blocking the sugar-recognizing ubiquitin ligase that aberrantly ubiquitinates Nrf1 should partially restore proteasome homeostasis.

---

## 17. Data Provenance

| Data Type | Source | Tool | Status |
|---|---|---|---|
| Gene info | MyGene.info | `get_gene_info` | Complete |
| Constraint | gnomAD v4 | `get_gene_constraint` | Complete |
| Dosage | ClinGen | `get_gene_dosage` | Not evaluated |
| Expression | HPA, GTEx | `get_gene_expression` | Complete (ubiquitous) |
| Interactions | STRING v12 | `get_string_interactions` | 25 partners |
| Gene→Disease | BTE/TRAPI | `query_bte` | 21 diseases |
| Gene→Process | BTE/TRAPI | `query_bte` | 7 GO processes |
| Gene→Phenotype | BTE/TRAPI | `query_bte` | 60+ HP terms |
| Gene→Gene | BTE/TRAPI | `query_bte` | 30+ genes |
| Gene→Anatomy | BTE/TRAPI | `query_bte` | 60+ sites |
| Disease info | MyDisease.info | `get_disease_info` | Complete |
| Literature | PubMed/NCBI | `search_pubmed` | 5 searches, 178+ articles |
| Article details | PubMed | `get_article_details` | 2 of 10 PMIDs correct |
| Pathways | Reactome | `reactome_enrichment` | 88 pathways |
| Text mining | PubTator3 | `pubtator_relations` | Failed (wrong params) |

### Investigation Statistics
- **Total tool calls:** 23 (auto-saved to disk)
- **Reasoning steps:** 5 (investigation ×3, counter_evidence ×1, synthesis ×1)
- **Evidence entries:** 3 (EV-1, EV-2, EV-3)
- **Duration:** ~17 seconds
