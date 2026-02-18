# Gene Investigation: $ARGUMENTS

You are conducting a comprehensive gene investigation for **$ARGUMENTS** using the bioresearch-mcp MCP server. This protocol has produced 7 validated mechanistic biology reports (35,000+ words).

---

## Step 1: Get the Protocol

Call the MCP tool to get the full investigation protocol with concrete parameters:

```
get_investigation_protocol(gene: "$ARGUMENTS", phase: "full")
```

This returns the tool sequencing strategy, reasoning patterns, report template, and quality checklist with $ARGUMENTS interpolated into all examples.

---

## Step 2: Execute the Investigation Pipeline (Data + Reasoning Interleaved)

Follow the tool sequencing from the protocol. **Reasoning happens DURING data collection, not after.** Each reasoning checkpoint shapes subsequent queries.

### Phase 1: Initialize
- Call `start_investigation` with a hypothesis about $ARGUMENTS
- Call `resolve_name` to get the NCBIGene CURIE — **you need this for all BTE queries**

### Phase 2: Gene Characterization → THEN INTERPRET
- `get_gene_info`, `get_gene_constraint`, `get_gene_dosage`, `get_gene_expression`
- **STOP. Two reasoning steps before proceeding:**
  - `log_reasoning` — **Constraint interpretation** (Pattern 1): State what pLI/LOEUF means. Rule in/out haploinsufficiency. This constrains ALL downstream interpretation.
  - `log_reasoning` — **Build LOF chains** (Pattern 7): For each major gene function → what happens if lost → downstream consequence → predicted phenotype. These are hypotheses to test next.
- **Adaptive decisions:** If pLI≈0 + dominant disease → note to search for GOF/DN studies later. If high missense Z → plan to search for missense hotspots. If unusual gene function → plan additional BTE queries. If multiple domains → plan separate literature searches per domain.

### Phase 3: Network & KG → REASON BEFORE AND AFTER
- `get_string_interactions` — save interactor names
- `log_reasoning` — **Pathway guilt-by-association** (Pattern 8): What do mutations in interactor genes cause? PREDICT phenotypes BEFORE seeing BTE data.
- **Adaptive decisions:** If interactor is a known disease gene → add `get_disease_info`. If interactors cluster in a pathway → plan PubMed search for that pathway. If STRING reveals surprising connection → plan dedicated search.
- 5 `query_bte` calls: Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity
- `log_reasoning` — **Model refinement** (Patterns 3+4+7): Test LOF chains and pathway predictions against BTE results. Which predictions matched? Start multi-axis model. Flag unexplained phenotypes.
- **Adaptive decisions:** For each UNEXPLAINED phenotype → plan targeted PubMed search. If BTE reveals unexpected disease → add `get_disease_info`. If expression reveals unexpected tissue → search for tissue-specific function. If multiple diseases exist → plan separate disease queries.

### Phase 4: Literature → DESIGN SEARCHES FROM REASONING
- `get_disease_info` for the associated disorder (+ any additional diseases from adaptive decisions)
- `log_reasoning` — **Design search strategy**: Design 5+ PubMed queries INFORMED by your model. Include adaptive queries from phases 2R and 3. **5 is a minimum, not a ceiling.**
- 5+ targeted `search_pubmed` queries designed by reasoning
- `log_reasoning` — **Literature integration** (Pattern 6): Update LOF chain confidence. Which chains are now literature-supported? Select key PMIDs.
- **Adaptive decisions:** If literature reveals surprising connection → additional PubMed search. If LOF chain disproven → search for correct mechanism. If landmark paper found → `get_citations` for follow-ups. If therapeutic relevance → search for therapy/treatment.
- `get_article_details` for papers that confirm or challenge the model

### Phase 5: Enrichment → VALIDATE MODEL
- `reactome_enrichment` with $ARGUMENTS + 10-15 STRING interactors
- `pubtator_relations` for text-mined gene-disease relations
- `log_reasoning` — **Pathway validation**: Do Reactome pathways support each model axis?
- **Adaptive decisions:** If enriched pathway not in model → investigate with PubMed search. If axis has NO Reactome support → acknowledge as speculative or gather more evidence.

### Phase 6: Counter-Evidence & Synthesis
- `log_reasoning(step_type: "counter_evidence")` — Test 3+ alternative hypotheses
- **Adaptive decisions:** If any counter-evidence test FAILS → decide: additional PubMed search, different BTE query, or `get_article_details` for contradicting paper before proceeding.
- `log_reasoning(step_type: "counter_evidence")` — **Chain validation**: Score every LOF chain and pathway prediction. Predicted vs observed? Unconfirmed → testable predictions.
- **Adaptive decisions:** If unexplained phenotypes remain → one more targeted search, speculative chain (flagged), or honest gap acknowledgment.
- `log_reasoning(step_type: "synthesis")` — **Final model**: Name it. State confidence per axis. This feeds Sections 5, 12, 13, 14.
- `log_evidence` for 2-3 key claims
- `end_investigation`

---

## Step 3: Write the Report

Write the report to `readme.INFO.$ARGUMENTS.md` following the 15-section template:

1. **Gene Overview** — symbol, aliases, locus, protein, domains, function
2. **Constraint & Population Genetics** — pLI, LOEUF + **critical interpretation**
3. **Expression Profile** — brain regions, tissues, subcellular (with disease relevance)
4. **Disease Associations** — disorders, inheritance, OMIM/MONDO
5. **Molecular Mechanism** — name the model, describe with molecular detail
6. **Pathway Enrichment (Reactome)** — top pathways from gene + interactors
7. **Biological Processes** — GO terms by theme
8. **Protein Interaction Network** — STRING partners in functional modules
9. **Counter-Evidence Analysis** — 3+ counter-arguments tested and resolved
10. **Gene-Specific Context** — what makes this gene unique (title based on discovery)
11. **Literature Summary** — key papers table
12. **Mechanistic Model** — ASCII diagram + disease mechanism summary table
13. **Mechanism-to-Phenotype Map** — **THE SIGNATURE SECTION**: every phenotype → molecular mechanism
14. **Testable Predictions** — 5-7 experimentally testable predictions
15. **Data Provenance** — tool/source table + model knowledge disclaimer

---

## Scientific Reasoning Requirements

Apply these 8 patterns throughout:

1. **Constraint-first**: Check pLI/LOEUF BEFORE interpreting mechanism. pLI≈0 → dominant disease is NOT haploinsufficiency.
2. **Counter-evidence**: Actively test: "Could all variants be LOF?", "Does phenotype match constraint?"
3. **Mechanism-to-phenotype**: Every clinical feature traces to a specific molecular pathway. No unexplained phenotypes.
4. **Multi-axis modeling**: Group functions into 3-6 axes, each explaining phenotype subsets.
5. **Genotype-phenotype**: Compare dominant vs recessive, missense vs LOF when applicable.
6. **Cross-referencing**: STRING → Reactome input. Expression → validates phenotype mapping.
7. **Forward LOF consequence chain**: For each major gene function, reason forward: normal function → loss → downstream consequence → expected phenotype → compare to observed. When prediction matches observation, mechanism is validated. When it doesn't, flag the gap.
8. **Pathway guilt-by-association**: Check what phenotypes OTHER genes in the same pathway cause when mutated. Use this to explain phenotypes that seem unrelated to the gene's primary function, and to predict phenotypes not yet reported.

---

## Quality Checklist

Before finalizing, verify all 12 items:

- [ ] Checked constraint before interpreting mechanism
- [ ] Included counter-evidence reasoning step
- [ ] Every phenotype in Section 13 traces to a mechanism
- [ ] Used STRING interactors as Reactome input
- [ ] Included mechanistic model diagram (ASCII)
- [ ] Included testable predictions (beyond data summaries)
- [ ] Logged evidence with source attribution
- [ ] Data Provenance distinguishes tool-derived vs model-knowledge
- [ ] Identified gene-specific context section
- [ ] Ran 5+ distinct PubMed searches
- [ ] Built forward LOF consequence chains for each major gene function
- [ ] Checked what phenotypes OTHER pathway genes cause to explain/predict phenotypes

---

## Context Management

- If the context window fills during data collection, use `resume_investigation` to recover state
- Call `get_investigation_protocol(gene: "$ARGUMENTS", phase: "report_writing")` before writing the report to refresh the template
- All tool call data is auto-saved to the investigation directory — you can re-read specific results with `get_investigation_file` instead of re-querying APIs
