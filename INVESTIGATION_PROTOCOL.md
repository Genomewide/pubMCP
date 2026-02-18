# Gene Investigation Protocol — bioresearch-mcp

> This protocol produces comprehensive mechanistic biology reports using the bioresearch-mcp MCP server (31 tools). It has been validated across 7 gene investigations producing 35,000+ words of reports for ZBTB20, FAM177A1, NGLY1, CLCN6, CLCN7, DEAF1, and DHX30.

**Protocol version:** 1.0.0

---

## How to Use This Document

| Context | Instructions |
|---------|-------------|
| **Claude Code** | Use the `/investigate {GENE}` command — it includes this protocol + orchestration |
| **Any MCP client** | Call `get_investigation_protocol(gene: "{GENE}", phase: "full")` to get this protocol programmatically |
| **Cursor** | Add this file to `.cursorrules` or project instructions |
| **Claude Projects** | Paste as custom instructions |
| **Manual** | Read and follow the sections below |

Replace `{GENE}` with the gene symbol you are investigating (e.g., DEAF1, BRCA1, SCN1A).

---

## Tool Sequencing Strategy

Follow these 7 phases in order. ~33 tool calls total. **Reasoning is interleaved with data collection** — you interpret data at each checkpoint before proceeding, and conclusions shape subsequent queries.

### Phase 1: Initialize & Resolve (2 calls)

| Step | Tool | Key Parameters | Notes |
|------|------|---------------|-------|
| 1 | `start_investigation` | title, hypothesis, entities | Formulate a working hypothesis — it will be refined |
| 2 | `resolve_name` | string: "{GENE}", type: "gene" | **Extract the NCBIGene CURIE** (e.g., NCBIGene:10522) — needed for all BTE queries |

### Phase 2: Gene Characterization (4 data calls)

| Step | Tool | Key Parameters | Notes |
|------|------|---------------|-------|
| 3 | `get_gene_info` | gene: "{GENE}" | Function, domains, GO terms, aliases |
| 4 | `get_gene_constraint` | gene_symbol: "{GENE}" | **CRITICAL**: pLI, LOEUF, missense Z — determines mechanism interpretation |
| 5 | `get_gene_dosage` | gene: "{GENE}" | ClinGen dosage (may be empty) |
| 6 | `get_gene_expression` | gene, include_brain: true, include_single_cell: true | Brain expression essential for phenotype mapping |

### Phase 2R: First Reasoning Checkpoint (2 reasoning calls)

**STOP AND THINK before proceeding.** Apply patterns 1 and 7. Each conclusion shapes downstream queries.

| Step | Tool | Reasoning Pattern | What to Do |
|------|------|-------------------|------------|
| 7 | `log_reasoning` | **Pattern 1: Constraint-first** | State what pLI/LOEUF means for mechanism. Rule in/out haploinsufficiency. If pLI≈0 → dominant disease MUST be GOF/DN. If pLI≈1 → haploinsufficiency plausible. This constrains ALL downstream interpretation. |
| 8 | `log_reasoning` | **Pattern 7: Forward LOF chains** | For each major gene function, build: function → loss → downstream consequence → expected phenotype. These are HYPOTHESES to test in Phase 3. Mark confidence as "low" — predictions before data. |

**Adaptive query decisions after Phase 2R:**
- If pLI≈0 + dominant disease → note to search for "dominant-negative" or "gain-of-function" functional studies in Phase 4
- If pLI≈1 → note to search for "haploinsufficiency" evidence
- If high missense Z (>3) → plan to search for missense hotspot data
- If expression is highly brain-specific → prioritize neurological disease queries
- If gene has unusual function (ion channel, RNA helicase) → add BTE query for relevant substrate/target category
- If multiple protein domains → plan separate literature searches for each domain

### Phase 3: Network & Knowledge Graph (6 data + 2 reasoning)

| Step | Tool | Key Parameters | Notes |
|------|------|---------------|-------|
| 9 | `get_string_interactions` | gene: "{GENE}", min_score: 400, limit: 25 | **Save interactor names** for Reactome and guilt-by-association |
| 10 | `log_reasoning` | **Pattern 8: Pathway guilt-by-association** | For top interactors: what diseases do mutations in those genes cause? Group interactors into functional modules. PREDICT phenotypes BEFORE seeing BTE phenotype data. |
| 11-15 | `query_bte` (×5) | Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity | Full knowledge graph exploration |
| 16 | `log_reasoning` | **Patterns 3+4+7: Model refinement** | Test LOF chains (step 8) and pathway predictions (step 10) against BTE data. Which predictions MATCH? Which DON'T? Start multi-axis model. Flag unexplained phenotypes. |

For BTE queries, use: `subject_curie: "NCBIGene:<ID>", subject_category: "biolink:Gene", object_category: "biolink:<Target>"`.

**Adaptive query decisions after Phase 3:**
- After step 10: If high-confidence interactor is a known disease gene → add `get_disease_info` for that disease. If interactors cluster in a specific pathway (Wnt, Notch, mTOR) → plan PubMed search for "{GENE} [pathway]". If STRING reveals surprising connection → plan dedicated literature search for that axis.
- After step 16: For each UNEXPLAINED phenotype → plan targeted PubMed search. If BTE reveals disease not in hypothesis → add `get_disease_info`. If expression reveals unexpected tissue → search "{GENE} [tissue] function". If BTE Gene→Gene reveals important interactors not in STRING → add to Reactome gene list.

### Phase 4: Literature & Disease (7 data + 2 reasoning)

| Step | Tool | Key Parameters | Notes |
|------|------|---------------|-------|
| 17 | `get_disease_info` | disease: "{GENE}-related disorder" | MONDO, HPO phenotypes |
| 18 | `log_reasoning` | **Design search strategy** | Design 5+ PubMed queries INFORMED by your model: constraint shapes query 3, multi-axis model shapes query 5. Include any ADDITIONAL queries planned from steps 8, 10, 16. **5 is a minimum, not a ceiling.** |
| 19-23 | `search_pubmed` (×5+) | Targeted queries from step 18 | Queries designed by reasoning, not templates |
| 24 | `log_reasoning` | **Pattern 6: Cross-referencing** | Integrate literature with model. Update LOF chain confidence. Which chains are now literature-supported? Which are challenged? Select key PMIDs. |
| 25 | `get_article_details` | pmids from step 24 reasoning | Full abstracts for papers that confirm or challenge model |

**Adaptive query decisions after Phase 4:**
- If literature reveals surprising connection → run additional PubMed search
- If a LOF chain is DISPROVEN → search for the correct mechanism
- If a landmark paper is identified → run `get_citations` for follow-up studies
- If therapeutic relevance emerges → search "{GENE} therapy treatment drug"
- If gene family comparison is important → search "{GENE} family [related gene]"

### Phase 5: Enrichment & Pathway Validation (2 data + 1 reasoning)

| Step | Tool | Key Parameters | Notes |
|------|------|---------------|-------|
| 26 | `reactome_enrichment` | genes: ["{GENE}", + STRING interactors] | **Include 10-15 STRING interactors** — reveals pathway context |
| 27 | `pubtator_relations` | entity1_id, entity1_type: "GENE", entity2_type: "DISEASE" | Text-mined relations (may be sparse) |
| 28 | `log_reasoning` | **Pathway validation** | Do Reactome pathways support each axis of your model? Any axes with NO pathway support? Any new connections between axes? |

**Adaptive query decisions after Phase 5:**
- If Reactome reveals highly enriched pathway not in model → run PubMed search for "{GENE} [pathway]"
- If an axis has NO Reactome support → acknowledge as speculative or search for more evidence
- If PubTator reveals gene-disease relations not in BTE → investigate with `get_disease_info`

### Phase 6: Counter-Evidence & Synthesis (3 reasoning + 2-3 evidence + close)

| Step | Tool | Reasoning Pattern | What to Do |
|------|------|-------------------|------------|
| 29 | `log_reasoning` | **Pattern 2: Counter-evidence** | Test 3+ alternative hypotheses. Could all variants be LOF? Does phenotype match constraint? Alternative explanations? For each: state hypothesis → evidence → verdict. |
| 30 | `log_reasoning` | **Patterns 7+8: Chain validation** | Score EVERY LOF chain and pathway prediction. Predicted vs observed? Unconfirmed predictions → Section 14. Unexplained phenotypes → gaps to acknowledge. |
| 31 | `log_reasoning` | **All 8 patterns: Final synthesis** | Name the model. State confidence per axis. Disease mechanism summary. Key evidence hierarchy. Remaining uncertainties. This feeds Sections 5, 12, 13, 14 of the report. |
| 32 | `log_evidence` (×2-3) | Key claims | Source attribution required |
| 33 | `end_investigation` | summary, conclusions, open_questions | Include unconfirmed predictions as open questions |

**Adaptive query decisions after Phase 6:**
- If counter-evidence test FAILS → decide whether additional data needed before writing: new PubMed search, different BTE query, or `get_article_details` for contradicting paper
- If UNEXPLAINED phenotypes remain → either build speculative chain (flagged), run one more search, or honestly acknowledge gap
- If model is weaker than expected → consider additional data collection before writing report

---

## Report Structure (15 Sections)

Write the report as `readme.INFO.{GENE}.md`.

### 1. Gene Overview
Symbol, aliases, locus, NCBI ID, protein size, key domains, localization. Narrative of function.
*Sources: get_gene_info, resolve_name*

### 2. Constraint & Population Genetics
Table: pLI, LOEUF, o/e LOF, missense Z with values AND interpretation. **Critical paragraph** explaining what constraint means for disease mechanism.
*Sources: get_gene_constraint, get_gene_dosage*

### 3. Expression Profile
Three sub-tables: Brain regions (with disease relevance), non-neural tissues (with significance), subcellular localization. Map expression to phenotype.
*Sources: get_gene_expression, query_bte (AnatomicalEntity)*

### 4. Disease Associations
All known disorders with inheritance, mechanism, OMIM/MONDO. Distinguish confirmed Mendelian vs risk associations.
*Sources: query_bte (Disease), get_disease_info, search_pubmed*

### 5. Molecular Mechanism
Name the gene-specific mechanism model. Describe each disease mechanism with molecular detail.
*Sources: get_gene_info, get_gene_constraint, search_pubmed, get_article_details*

### 6. Pathway Enrichment (Reactome)
Top pathways from gene + interactors, grouped by category. Highlight pathways explaining disease.
*Sources: reactome_enrichment*

### 7. Biological Processes
GO terms from BTE organized by theme, connected to disease mechanism.
*Sources: query_bte (BiologicalProcess), get_gene_info*

### 8. Protein Interaction Network
STRING partners organized into functional modules (not a flat list). Include scores.
*Sources: get_string_interactions, query_bte (Gene)*

### 9. Counter-Evidence Analysis
**REQUIRED.** Address 3+ counter-arguments. For each: alternative hypothesis → evidence → verdict.
*Sources: all prior data*

### 10. Gene-Specific Context
**VARIES BY GENE.** Discover what makes this gene unique. Examples: gene family comparison, unique biological axis, therapeutic landscape. Title based on discovery.
*Sources: investigation-dependent*

### 11. Literature Summary
Table: PMID, Year, Authors, Key Finding. Organize by topic.
*Sources: search_pubmed, get_article_details*

### 12. Mechanistic Model
ASCII diagram of functional axes. Disease mechanism summary table: Mutation Class | Molecular Effect | Disease | Severity.
*Sources: synthesis of all sections*

### 13. Mechanism-to-Phenotype Map
**THE SIGNATURE SECTION.** For every clinical feature, trace the specific molecular mechanism. Group by phenotype category (Cognitive, Motor, Seizures, Behavioral, Craniofacial, Other). Columns: Phenotype | Mechanism/Axis | Explanation. **No unexplained phenotypes.**
*Sources: query_bte (PhenotypicFeature, AnatomicalEntity), get_disease_info, reactome_enrichment, search_pubmed*

### 14. Testable Predictions
5-7 numbered predictions with rationale. Must propose NEW experiments/observations — not just summarize known data.
*Sources: synthesis of all sections*

### 15. Data Provenance
Table: Tool | Source | Data Type. Raw data location. Model Knowledge disclaimer for domain reasoning.
*Sources: investigation metadata*

---

## Scientific Reasoning Patterns

### 1. Constraint-First Interpretation
**ALWAYS** check pLI and LOEUF before interpreting disease mechanism.
- pLI ≈ 0, LOEUF > 0.35 → LOF tolerated → dominant disease is NOT haploinsufficiency
- pLI ≈ 1, LOEUF < 0.35 → LOF depleted → haploinsufficiency IS plausible

*Example: DEAF1 pLI=1.69e-18 → dominant form must be gain-of-function/dominant-negative*

### 2. Counter-Evidence Seeking
Actively search for evidence disproving your hypothesis. Mandatory questions:
1. Could all variants be simple loss-of-function?
2. Does the phenotype match constraint predictions?
3. Are there alternative explanations?

*Example: CLCN7 — neurodegeneration is primary (not secondary to bone disease), proven by knockout mice*

### 3. Mechanism-to-Phenotype Mapping
For EVERY clinical feature, trace a specific molecular pathway. Validate with expression data: gene expressed in hippocampus → memory phenotype is mechanistically plausible.

*Example: DHX30 dyskinesia → expressed in basal ganglia + stress granule disruption in motor circuits*

### 4. Multi-Axis Modeling
Group molecular functions into 3-6 conceptual axes. Each axis explains a distinct phenotype subset. Show convergence points.

*Example: DEAF1 — Serotonergic, Neural Development, Immune Tolerance, Chromatin, Developmental Signaling*

### 5. Genotype-Phenotype Correlation
When multiple disease forms exist, systematically compare: inheritance, mutation type, molecular effect, severity, specific features. Use a comparison table.

*Example: CLCN7 — AR osteopetrosis 4 vs AD Albers-Schonberg vs HODD (three mechanisms, one gene)*

### 6. Cross-Referencing Data Sources
Use outputs from one tool as inputs to another:
- STRING interactors → Reactome enrichment input
- Expression data → validates mechanism-to-phenotype mapping
- BTE Gene→Gene → expands STRING network
- PubMed results → key PMIDs → get_article_details

### 7. Forward Functional Prediction (LOF Consequence Chain)
Reason FORWARD from gene function to predicted phenotype:
1. What does this gene normally do?
2. If that function is lost, what is the immediate downstream consequence?
3. What cellular/tissue-level effect does that produce?
4. What clinical phenotype would you EXPECT?
5. Does the expected phenotype match what is OBSERVED in patients?

Build this chain for each major function of the gene. When prediction matches observation, the mechanism is validated. When it doesn't, flag the gap.

*Example: DEAF1 represses HTR1A → LOF derepresses HTR1A → excess 5-HT1A → serotonergic dysregulation → PREDICT mood lability, aggression, sleep disturbance, pain insensitivity → all four OBSERVED in DAND patients. Chain validated.*

### 8. Pathway Guilt-by-Association
When the gene participates in a known signaling pathway, check what phenotypes OTHER genes in that pathway cause when mutated. If other pathway members cause a specific phenotype, predict your gene's LOF may produce similar phenotypes. This is powerful for:
- Explaining phenotypes that seem unrelated to the gene's primary function
- Predicting phenotypes not yet reported in patients
- Connecting the gene to established disease biology

Always cite the specific pathway gene and its known phenotype.

*Example: DEAF1 interacts with SMAD2/3/4 (TGF-beta/BMP pathway) → mutations in TGFBR1, TGFBR2, SMAD3 cause craniofacial defects and connective tissue abnormalities → PREDICT DEAF1 LOF affects craniofacial development → OBSERVED: brachycephaly, frontal bossing, joint hypermobility in DAND patients.*

---

## Quality Checklist

Before finalizing the report, verify:

- [ ] Checked constraint data before interpreting mechanism
- [ ] Included at least one counter-evidence reasoning step
- [ ] Every phenotype in Section 13 traces to a molecular mechanism
- [ ] Used STRING interactors as Reactome enrichment input
- [ ] Included mechanistic model diagram (ASCII)
- [ ] Included testable predictions (not just summaries)
- [ ] Logged evidence for key claims with source attribution
- [ ] Data Provenance distinguishes tool-derived vs model-knowledge
- [ ] Identified a gene-specific context section (Section 10)
- [ ] Ran 5+ distinct PubMed searches covering different angles
- [ ] Built forward LOF consequence chains for each major gene function
- [ ] Checked what phenotypes OTHER pathway genes cause to explain/predict phenotypes

---

## PubMed Search Strategy

Design 5 targeted searches, each testing a different angle:

| Query # | Focus | Template |
|---------|-------|----------|
| 1 | Broad overview | `{GENE}` |
| 2 | Disease/phenotype | `{GENE} <disease name> <key phenotype>` |
| 3 | Molecular mechanism | `{GENE} <domain name> <function keyword>` |
| 4 | Genotype-phenotype | `{GENE} dominant recessive missense loss-of-function` |
| 5 | Unique axis | `{GENE} <unique biology from phases 2-3>` |

The 5th query is gene-specific — design it based on what you discover during data collection (e.g., serotonin for DEAF1, ERAD for NGLY1, lysosomal pH for CLCN7, stress granules for DHX30).
