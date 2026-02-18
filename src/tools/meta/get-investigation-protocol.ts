/**
 * get_investigation_protocol — Returns the complete gene investigation protocol
 * including tool sequencing, report template, scientific reasoning patterns,
 * and quality checklist.
 *
 * This is a local-only tool that does not make any API calls.
 * It encodes the methodology that produced 7 validated gene investigation
 * reports (35,000+ words) across ZBTB20, FAM177A1, NGLY1, CLCN6, CLCN7,
 * DEAF1, and DHX30.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult } from "../../types.js";

/* ------------------------------------------------------------------ */
/*  Protocol content                                                   */
/* ------------------------------------------------------------------ */

export interface ProtocolStep {
  step: number;
  tool: string;
  params: Record<string, string>;
  notes: string;
}

export interface ProtocolPhase {
  name: string;
  description: string;
  steps: ProtocolStep[];
}

export function buildToolSequencing(gene: string): ProtocolPhase[] {
  return [
    {
      name: "Phase 1: Initialize & Resolve",
      description:
        "Start the investigation and resolve the gene to a standardized CURIE. " +
        "The NCBIGene CURIE from resolve_name is required for all BTE queries.",
      steps: [
        {
          step: 1,
          tool: "start_investigation",
          params: {
            title: `${gene} Gene Investigation`,
            hypothesis:
              "<your hypothesis about disease mechanism — refine as data comes in>",
            entities: `["${gene}"]`,
          },
          notes:
            "Formulate a working hypothesis. It does not need to be correct — " +
            "it will be tested and refined. Include key disease names and related genes.",
        },
        {
          step: 2,
          tool: "resolve_name",
          params: { string: gene, type: "gene" },
          notes:
            "Extract the NCBIGene CURIE (e.g., NCBIGene:10522) from the result. " +
            "You will need this for all query_bte calls and pubtator_relations.",
        },
      ],
    },
    {
      name: "Phase 2: Gene Characterization",
      description:
        "Gather core gene annotations, then IMMEDIATELY interpret them before " +
        "proceeding. Constraint data determines how you interpret EVERYTHING downstream.",
      steps: [
        {
          step: 3,
          tool: "get_gene_info",
          params: { gene },
          notes:
            "Extracts function, domains, GO terms, aliases, genomic location. " +
            "Pay attention to protein domains — these are the functional units " +
            "where pathogenic variants cluster.",
        },
        {
          step: 4,
          tool: "get_gene_constraint",
          params: { gene_symbol: gene },
          notes:
            "Returns pLI, LOEUF, o/e LOF, missense Z-score from gnomAD. " +
            "DO NOT just record these numbers — you will interpret them in step 7.",
        },
        {
          step: 5,
          tool: "get_gene_dosage",
          params: { gene },
          notes: "ClinGen dosage sensitivity. May return no data for many genes.",
        },
        {
          step: 6,
          tool: "get_gene_expression",
          params: {
            gene,
            include_brain: "true",
            include_single_cell: "true",
          },
          notes:
            "Tissue and brain region expression. Note which brain regions are " +
            "most relevant — you will use these to validate phenotype predictions.",
        },
      ],
    },
    {
      name: "Phase 2R: First Reasoning Checkpoint — Constraint & LOF Chains",
      description:
        "CRITICAL: Apply reasoning patterns 1 (constraint-first) and 7 (forward LOF " +
        "chains) BEFORE any network or literature queries. These conclusions shape " +
        "every subsequent query and interpretation.",
      steps: [
        {
          step: 7,
          tool: "log_reasoning",
          params: {
            step_title: "Constraint interpretation",
            goal: `Apply CONSTRAINT-FIRST reasoning to ${gene}`,
            finding:
              "<State what pLI/LOEUF values mean for disease mechanism. " +
              "Explicitly rule in or rule out haploinsufficiency. " +
              "If pLI≈0: dominant disease MUST be GOF/DN, not haploinsufficiency. " +
              "If pLI≈1: haploinsufficiency IS plausible. " +
              "State what mechanism type you expect and WHY.>",
            step_type: "investigation",
            confidence: "<based on constraint data clarity>",
          },
          notes:
            "PATTERN 1: CONSTRAINT-FIRST. This is the single most important " +
            "reasoning step. The conclusion here constrains every mechanistic " +
            "interpretation that follows. Do NOT proceed without stating this clearly.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If pLI≈0 + known dominant disease → note to search for 'dominant-negative' " +
            "or 'gain-of-function' functional studies in Phase 4 literature\n" +
            "- If pLI≈1 → note to search for 'haploinsufficiency' evidence\n" +
            "- If high missense Z (>3) → note to search for missense hotspot/clustering data\n" +
            "- If ClinGen dosage data available → factor into mechanism hypothesis\n" +
            "- If expression is highly brain-specific → prioritize neurological disease queries",
        },
        {
          step: 8,
          tool: "log_reasoning",
          params: {
            step_title: "Initial LOF consequence chains and adaptive query plan",
            goal: `Build forward prediction chains for each major function of ${gene} and plan adaptive queries`,
            finding:
              "<For each major function from get_gene_info, build a chain:\n" +
              "Function 1: [normal function] → [if lost] → [downstream consequence] → [expected phenotype]\n" +
              "Function 2: [normal function] → [if lost] → [downstream consequence] → [expected phenotype]\n" +
              "Function 3: ...\n" +
              "These are HYPOTHESES to test against BTE phenotype data in Phase 3.\n\n" +
              "ADAPTIVE QUERY PLAN:\n" +
              "- Based on gene functions, are there additional BTE categories to query? " +
              "(e.g., Gene→ChemicalEntity if gene is a transporter/channel)\n" +
              "- Are there specific pathway databases or gene families to investigate?\n" +
              "- Which LOF chains need the most data support? Prioritize those in literature searches.>",
            step_type: "investigation",
            confidence: "low",
            next_steps: `["Test these predictions against BTE phenotype/disease data", "Refine with expression-based tissue mapping", "Execute any additional adaptive queries identified"]`,
          },
          notes:
            "PATTERN 7: FORWARD LOF CHAINS. Build chains from gene function to predicted " +
            "phenotypes BEFORE you see the actual phenotype data. This forces hypothesis-driven " +
            "reasoning rather than post-hoc rationalization. Mark confidence as 'low' — " +
            "these are initial predictions to be tested.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If the gene has an unusual function (e.g., ion channel, RNA helicase, " +
            "kinase) → add a BTE query for the relevant substrate/target category\n" +
            "- If multiple distinct protein domains exist → plan separate literature " +
            "searches for each domain's function\n" +
            "- If any LOF chain predicts a non-neurological phenotype (e.g., immune, " +
            "metabolic) → add disease_info query for that phenotype category",
        },
      ],
    },
    {
      name: "Phase 3: Network & Knowledge Graph",
      description:
        "Map interaction network, then REASON about pathway implications before " +
        "running BTE queries. After BTE, update your LOF chains and start building " +
        "the multi-axis model.",
      steps: [
        {
          step: 9,
          tool: "get_string_interactions",
          params: {
            gene,
            species: "9606",
            min_score: "400",
            network_type: "functional",
            limit: "25",
          },
          notes:
            "Save the top interactor gene symbols — you will use them " +
            "as input to reactome_enrichment later.",
        },
        {
          step: 10,
          tool: "log_reasoning",
          params: {
            step_title: "Pathway guilt-by-association analysis",
            goal: `For top ${gene} STRING interactors, determine what diseases/phenotypes mutations in those genes cause`,
            finding:
              "<For each major interactor or interactor group:\n" +
              "- [Interactor gene]: mutations cause [known phenotype/disease]\n" +
              "- Pathway: [shared pathway name]\n" +
              "- PREDICTION: ${gene} LOF affecting this pathway → expect [phenotype]\n" +
              "Group interactors into functional modules (e.g., chromatin remodeling, " +
              "signaling, metabolism). For each module, predict phenotypic consequences.>",
            step_type: "investigation",
            confidence: "medium",
          },
          notes:
            "PATTERN 8: PATHWAY GUILT-BY-ASSOCIATION. Do this BEFORE BTE queries so " +
            "your predictions are blind to the phenotype data. This is powerful because " +
            "it explains phenotypes that seem unrelated to the gene's primary function. " +
            "Example: DEAF1 interacts with SMAD2/3/4 → TGF-beta mutations cause " +
            "craniofacial defects → predict DEAF1 craniofacial phenotype.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If a high-confidence interactor is itself a well-known disease gene → " +
            "add get_disease_info for that interactor's disease\n" +
            "- If interactors cluster in a specific pathway (e.g., Wnt, Notch, mTOR) → " +
            "add a PubMed search for '" + gene + " [pathway name]' in Phase 4\n" +
            "- If interactors suggest a non-obvious tissue context (e.g., immune, " +
            "metabolic) → add BTE AnatomicalEntity query for interactor genes\n" +
            "- If STRING reveals a surprising connection (e.g., a receptor, a " +
            "signaling molecule) → plan a dedicated PubMed search for that axis",
        },
        {
          step: 11,
          tool: "query_bte",
          params: {
            subject_curie: `NCBIGene:<ID from step 2>`,
            subject_category: "biolink:Gene",
            object_category: "biolink:Disease",
          },
          notes: "Gene → Disease associations from Translator/BTE.",
        },
        {
          step: 12,
          tool: "query_bte",
          params: {
            subject_curie: `NCBIGene:<ID from step 2>`,
            subject_category: "biolink:Gene",
            object_category: "biolink:BiologicalProcess",
          },
          notes: "Gene → GO Biological Process annotations.",
        },
        {
          step: 13,
          tool: "query_bte",
          params: {
            subject_curie: `NCBIGene:<ID from step 2>`,
            subject_category: "biolink:Gene",
            object_category: "biolink:PhenotypicFeature",
          },
          notes:
            "Gene → HPO Phenotypic Features. Compare these against your " +
            "LOF chain predictions from step 8 and pathway predictions from step 10.",
        },
        {
          step: 14,
          tool: "query_bte",
          params: {
            subject_curie: `NCBIGene:<ID from step 2>`,
            subject_category: "biolink:Gene",
            object_category: "biolink:Gene",
            limit: "100",
          },
          notes: "Gene → Gene interaction edges. Complements STRING data.",
        },
        {
          step: 15,
          tool: "query_bte",
          params: {
            subject_curie: `NCBIGene:<ID from step 2>`,
            subject_category: "biolink:Gene",
            object_category: "biolink:AnatomicalEntity",
          },
          notes:
            "Gene → Anatomical Entity (tissues, brain regions, subcellular). " +
            "Use this to validate which LOF chains are tissue-plausible.",
        },
        {
          step: 16,
          tool: "log_reasoning",
          params: {
            step_title: "Model refinement — test predictions against KG data",
            goal:
              `Update LOF chains and pathway predictions with BTE evidence for ${gene}`,
            finding:
              "<For each LOF chain from step 8:\n" +
              "- Chain: [function → loss → consequence → predicted phenotype]\n" +
              "- BTE phenotype match? [YES/NO — cite specific HPO terms]\n" +
              "- Expression support? [YES/NO — cite brain regions/tissues]\n" +
              "- Confidence update: [low→medium or low→still low]\n\n" +
              "For each pathway prediction from step 10:\n" +
              "- Prediction: [interactor pathway → expected phenotype]\n" +
              "- BTE match? [YES/NO]\n\n" +
              "NEW chains discovered from BTE data:\n" +
              "- [any unexpected phenotypes that suggest new functional axes]\n\n" +
              "EMERGING MULTI-AXIS MODEL:\n" +
              "- Axis 1: [name] — explains [phenotype subset]\n" +
              "- Axis 2: [name] — explains [phenotype subset]\n" +
              "- Axis 3: ...\n" +
              "UNRESOLVED: [phenotypes with no chain yet]>",
            step_type: "investigation",
            confidence: "medium",
          },
          notes:
            "PATTERNS 3, 4, 7 TOGETHER. This is where you test your predictions " +
            "against real data. Update LOF chains (pattern 7), start multi-axis model " +
            "(pattern 4), begin mechanism-to-phenotype mapping (pattern 3). " +
            "Any predicted phenotype NOT found in BTE may still appear in literature. " +
            "Any BTE phenotype NOT predicted by your chains needs a new explanation.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- For each UNEXPLAINED phenotype from BTE → plan a targeted PubMed search " +
            "in Phase 4 (e.g., '" + gene + " [unexplained phenotype]')\n" +
            "- If BTE reveals a disease association not in your hypothesis → add " +
            "get_disease_info for that specific disease\n" +
            "- If BTE Gene→Gene reveals important interactors not in STRING → note " +
            "for Reactome enrichment gene list\n" +
            "- If expression data reveals unexpected tissue (e.g., immune organs for " +
            "a 'neurological' gene) → add a PubMed search for '" + gene + " [tissue] function'\n" +
            "- If any LOF chain is strongly supported → elevate that axis and plan " +
            "a dedicated literature deep-dive\n" +
            "- If multiple disease associations exist → plan separate get_disease_info " +
            "calls for each disease in Phase 4",
        },
      ],
    },
    {
      name: "Phase 4: Literature & Disease",
      description:
        "Design PubMed searches based on your emerging model — NOT generic templates. " +
        "Each search targets a specific gap or question from your reasoning.",
      steps: [
        {
          step: 17,
          tool: "get_disease_info",
          params: { disease: `${gene} related disorder` },
          notes:
            "Use the most specific disease name you know from BTE results. " +
            "Returns MONDO, HPO phenotypes, and cross-references.",
        },
        {
          step: 18,
          tool: "log_reasoning",
          params: {
            step_title: "Design targeted literature search strategy",
            goal:
              `Design 5 PubMed queries for ${gene} based on model so far`,
            finding:
              "<Based on your constraint interpretation (step 7), LOF chains (step 8), " +
              "pathway associations (step 10), and model refinement (step 16):\n\n" +
              "Query 1 (broad): '" + gene + "' — baseline literature count\n" +
              "Query 2 (disease): '" + gene + " [specific disease name from BTE]' — " +
              "target the confirmed disease association\n" +
              "Query 3 (mechanism): '" + gene + " [domain/mechanism from constraint analysis]' — " +
              "if GOF/DN mechanism, search for that specifically\n" +
              "Query 4 (genotype-phenotype): '" + gene + " [mutation type from constraint]' — " +
              "search dominant/recessive/de novo based on what constraint predicts\n" +
              "Query 5 (unique axis): '" + gene + " [most interesting axis from step 16]' — " +
              "target the axis that most needs literature support>",
            step_type: "investigation",
          },
          notes:
            "CRITICAL: Do NOT use generic search templates. Your queries should be " +
            "INFORMED by constraint interpretation and your emerging model. " +
            "If constraint says GOF/DN, search for 'dominant-negative' not 'haploinsufficiency'. " +
            "If your model has a serotonin axis, make that query 5.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- Include any ADDITIONAL queries planned from steps 8, 10, and 16 " +
            "(unexplained phenotypes, surprising pathway connections, tissue-specific functions)\n" +
            "- If more than 5 queries are needed, add them — 5 is a minimum, not a ceiling\n" +
            "- If step 16 identified multiple distinct diseases → run separate disease queries\n" +
            "- If the gene family is important (e.g., CLC channels, DExH helicases) → " +
            "add a query for '" + gene + " family [related gene] comparison'\n" +
            "- If animal model data is needed to resolve a prediction → " +
            "add '" + gene + " mouse model knockout phenotype'",
        },
        {
          step: 19,
          tool: "search_pubmed",
          params: { query: gene, max_results: "20", sort: "relevance" },
          notes: "Query 1: Broad overview of gene literature.",
        },
        {
          step: 20,
          tool: "search_pubmed",
          params: {
            query: `${gene} <disease keywords from BTE/disease_info>`,
            max_results: "15",
            sort: "relevance",
          },
          notes: "Query 2: Disease-specific. Use names from steps 11 and 17.",
        },
        {
          step: 21,
          tool: "search_pubmed",
          params: {
            query: `${gene} <mechanism keywords from constraint analysis>`,
            max_results: "15",
            sort: "relevance",
          },
          notes:
            "Query 3: Mechanism-specific. If step 7 concluded GOF/DN, " +
            "search for that mechanism explicitly.",
        },
        {
          step: 22,
          tool: "search_pubmed",
          params: {
            query: `${gene} <genotype keywords informed by constraint>`,
            max_results: "15",
            sort: "relevance",
          },
          notes:
            "Query 4: Genotype-phenotype. Search for the mutation type " +
            "your constraint analysis predicts (dominant, recessive, de novo, missense).",
        },
        {
          step: 23,
          tool: "search_pubmed",
          params: {
            query: `${gene} <unique axis from multi-axis model>`,
            max_results: "15",
            sort: "relevance",
          },
          notes:
            "Query 5: Unique axis from step 16. Target the most interesting " +
            "or least-supported axis in your emerging model.",
        },
        {
          step: 24,
          tool: "log_reasoning",
          params: {
            step_title: "Literature integration — update model with published evidence",
            goal:
              `Integrate literature findings with ${gene} mechanistic model`,
            finding:
              "<For each LOF chain:\n" +
              "- Literature support? [cite PMIDs]\n" +
              "- Any chain DISPROVEN by literature? [flag and explain]\n" +
              "- New chains suggested by literature not in BTE data?\n\n" +
              "For each pathway prediction:\n" +
              "- Literature confirms/denies?\n\n" +
              "Model confidence update:\n" +
              "- Axis 1: [confidence now high/medium/low] because [reason]\n" +
              "- Axis 2: ...\n\n" +
              "KEY PAPERS for article details: [list PMIDs and why each matters]>",
            step_type: "investigation",
            confidence: "medium",
          },
          notes:
            "PATTERN 6: CROSS-REFERENCING. Integrate literature with your model. " +
            "Update chain confidence levels. Identify which LOF chains are now " +
            "literature-supported vs speculative. Select key PMIDs for step 25.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If literature reveals a surprising connection not in your model → " +
            "run an additional PubMed search for that connection\n" +
            "- If a LOF chain is DISPROVEN by literature → do you need to search " +
            "for the correct mechanism?\n" +
            "- If literature describes phenotypes not in BTE → add to your " +
            "mechanism-to-phenotype mapping and build new chains\n" +
            "- If a landmark paper is identified → run get_citations to find " +
            "follow-up studies and replications\n" +
            "- If functional studies are described but you need the details → " +
            "prioritize those PMIDs for get_article_details\n" +
            "- If the gene has therapeutic relevance → add a PubMed search for " +
            "'" + gene + " therapy treatment drug'",
        },
        {
          step: 25,
          tool: "get_article_details",
          params: {
            pmids: "<key PMIDs identified in step 24>",
          },
          notes:
            "Get full abstracts for 5-10 most important papers. " +
            "Selection should be INFORMED by step 24 reasoning — " +
            "prioritize papers that confirm or challenge your model.",
        },
      ],
    },
    {
      name: "Phase 5: Enrichment & Pathway Validation",
      description:
        "Pathway enrichment using the gene plus STRING interactors, " +
        "then validate whether Reactome pathways support your multi-axis model.",
      steps: [
        {
          step: 26,
          tool: "reactome_enrichment",
          params: {
            genes: `["${gene}", "<top STRING interactors from step 9>"]`,
          },
          notes:
            "CRITICAL: Include 10-15 STRING interactors alongside the target gene. " +
            "This reveals pathway context that the gene alone may not show.",
        },
        {
          step: 27,
          tool: "pubtator_relations",
          params: {
            entity1_id: "<NCBI Gene ID from step 2>",
            entity1_type: "GENE",
            entity2_type: "DISEASE",
          },
          notes:
            "Text-mined gene-disease relations from PubTator3. " +
            "May return 0 results for less-studied genes.",
        },
        {
          step: 28,
          tool: "log_reasoning",
          params: {
            step_title: "Pathway validation — do Reactome results support the model?",
            goal: `Validate ${gene} multi-axis model against Reactome pathway enrichment`,
            finding:
              "<For each axis in your model:\n" +
              "- Reactome pathway support? [list enriched pathways that match]\n" +
              "- Any axes with NO pathway support? [flag — may be speculative]\n" +
              "- Any enriched pathways that suggest a NEW axis?\n\n" +
              "LOF chain updates:\n" +
              "- Chain pathways now confirmed at the pathway level\n" +
              "- Pathway connections between axes (convergence points)>",
            step_type: "investigation",
            confidence: "medium",
          },
          notes:
            "Validate your model against pathway data. Reactome enrichment often " +
            "reveals connections between axes that weren't obvious from individual " +
            "tool results. Also identifies axes that may be speculative (no pathway support).\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If Reactome reveals a highly enriched pathway not in your model → " +
            "run a PubMed search for '" + gene + " [pathway name]' to investigate\n" +
            "- If an axis has NO Reactome support → acknowledge as speculative " +
            "in counter-evidence (step 29), or search for more evidence\n" +
            "- If Reactome reveals convergence between axes → strengthen those " +
            "connections in the final model\n" +
            "- If PubTator returns gene-disease relations not in BTE → investigate " +
            "those associations with get_disease_info",
        },
      ],
    },
    {
      name: "Phase 6: Counter-Evidence & Synthesis",
      description:
        "Systematically challenge your model. Test every major conclusion. " +
        "Validate every LOF chain. Then produce the final integrated synthesis.",
      steps: [
        {
          step: 29,
          tool: "log_reasoning",
          params: {
            step_title: "Systematic counter-evidence testing",
            goal: `Test whether the mechanistic model for ${gene} could be wrong`,
            finding: "<test results>",
            step_type: "counter_evidence",
            counter_evidence_sought:
              "<Test at least 3 alternative hypotheses:\n" +
              "1. Could all variants be simple LOF? [constraint data says...]\n" +
              "2. Does the observed phenotype spectrum match what the model predicts? [gaps?]\n" +
              "3. Are there alternative mechanistic explanations? [what else could explain this?]\n" +
              "4. Could any axis be an artifact of overexpression studies? [if applicable]\n" +
              "5. Does the phenotype in animal models match human disease? [if data available]>",
            counter_evidence_result:
              "<For each test: PASSED (hypothesis survived) or FAILED (needs revision). " +
              "State the evidence clearly.>",
            confidence: "medium",
          },
          notes:
            "PATTERN 2: COUNTER-EVIDENCE. Be rigorous. For each alternative hypothesis, " +
            "state it clearly, present the evidence, and give a verdict. If any test FAILS, " +
            "revise your model before proceeding to synthesis.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If any counter-evidence test FAILS (model needs revision) → decide " +
            "whether additional data is needed before synthesis: a new PubMed search, " +
            "a different BTE query, or a get_article_details for a contradicting paper\n" +
            "- If the animal model test reveals discrepancies → search for " +
            "'" + gene + " mouse knockout phenotype' if not already done\n" +
            "- If an axis is found to be an artifact → remove it from the model " +
            "and decide if remaining axes explain all phenotypes",
        },
        {
          step: 30,
          tool: "log_reasoning",
          params: {
            step_title: "LOF chain and prediction validation",
            goal: `Validate all forward prediction chains for ${gene}`,
            finding:
              "<CHAIN VALIDATION TABLE:\n" +
              "Chain 1: [function → loss → consequence → predicted phenotype]\n" +
              "  Predicted: [phenotype] | Observed: [YES/NO] | Evidence: [source]\n" +
              "Chain 2: ...\n\n" +
              "PATHWAY PREDICTION VALIDATION:\n" +
              "Prediction 1: [pathway gene → known phenotype → predicted for target]\n" +
              "  Confirmed: [YES/NO] | Evidence: [source]\n\n" +
              "UNEXPLAINED PHENOTYPES: [any observed phenotype with no chain]\n" +
              "UNCONFIRMED PREDICTIONS: [any predicted phenotype not yet observed — " +
              "these become testable predictions in the report]>",
            step_type: "counter_evidence",
            confidence: "high",
          },
          notes:
            "PATTERNS 7+8 VALIDATION. Explicitly score every prediction chain. " +
            "Unconfirmed predictions become Section 14 (Testable Predictions). " +
            "Unexplained phenotypes need new chains or honest acknowledgment of gaps.\n\n" +
            "ADAPTIVE QUERY DECISIONS:\n" +
            "- If UNEXPLAINED phenotypes remain → decide: (a) build a speculative chain " +
            "and flag it, (b) run one more targeted PubMed search, or (c) honestly " +
            "acknowledge the gap in the report\n" +
            "- If unconfirmed predictions are particularly interesting → they become " +
            "the strongest testable predictions (Section 14) — no additional query needed\n" +
            "- If chain validation reveals the model is weaker than expected → " +
            "consider whether additional data collection could strengthen it before writing",
        },
        {
          step: 31,
          tool: "log_reasoning",
          params: {
            step_title: "Final integrated mechanistic model",
            goal: `Produce the definitive mechanistic model for ${gene}-related disorders`,
            finding:
              "<FINAL MODEL NAME: [name the model, e.g., 'Dual Dysfunction Model']\n\n" +
              "AXES (with confidence):\n" +
              "Axis 1: [name] — [description] — confidence: [high/medium/low]\n" +
              "Axis 2: ...\n\n" +
              "DISEASE MECHANISM SUMMARY:\n" +
              "Mutation type 1: [molecular effect] → [disease] — [inheritance]\n" +
              "Mutation type 2: ...\n\n" +
              "KEY EVIDENCE HIERARCHY:\n" +
              "1. [strongest evidence point]\n" +
              "2. [second strongest]\n" +
              "3. ...\n\n" +
              "REMAINING UNCERTAINTIES:\n" +
              "- [honest list of what is not yet resolved]>",
            step_type: "synthesis",
            confidence: "high",
          },
          notes:
            "ALL 8 PATTERNS converge here. Name the model. State confidence per axis. " +
            "This synthesis directly feeds the report: Section 5 (Mechanism), " +
            "Section 12 (Mechanistic Model), Section 13 (Mechanism-to-Phenotype Map), " +
            "Section 14 (Testable Predictions from unconfirmed chains).",
        },
        {
          step: 32,
          tool: "log_evidence",
          params: {
            claim: "<primary claim about gene function>",
            source: "<tool that provided the evidence>",
            confidence: "high",
            supporting_data: "<PMIDs, scores, or other evidence>",
          },
          notes: "Log 2-3 key evidence entries for the most important claims.",
        },
        {
          step: 33,
          tool: "end_investigation",
          params: {
            summary: "<1-2 paragraph summary of findings>",
            conclusions: "<array of key conclusions>",
            confidence: "high",
            open_questions:
              "<array of unresolved questions — include unconfirmed chain predictions>",
          },
          notes:
            "Close the investigation. All tool call data has been auto-saved to disk. " +
            "Include unconfirmed LOF chain predictions as open questions.",
        },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Report template                                                    */
/* ------------------------------------------------------------------ */

interface ReportSection {
  number: number;
  title: string;
  description: string;
  data_sources: string[];
}

const REPORT_TEMPLATE: ReportSection[] = [
  {
    number: 1,
    title: "Gene Overview",
    description:
      "Table: symbol, aliases, locus, NCBI Gene, protein size, key domains, localization. " +
      "Narrative paragraph describing the gene's primary function.",
    data_sources: ["get_gene_info", "resolve_name"],
  },
  {
    number: 2,
    title: "Constraint & Population Genetics",
    description:
      "Table: pLI, LOEUF, o/e LOF, missense Z-score with values AND interpretation. " +
      "CRITICAL paragraph explaining what constraint means for disease mechanism. " +
      "Example: 'pLI near 0 demonstrates that haploinsufficiency is tolerated, " +
      "therefore the dominant disease must operate through gain-of-function or " +
      "dominant-negative mechanisms.'",
    data_sources: ["get_gene_constraint", "get_gene_dosage"],
  },
  {
    number: 3,
    title: "Expression Profile",
    description:
      "Three sub-tables: Brain regions (with disease relevance column), " +
      "non-neural tissues (with significance column), subcellular localization. " +
      "Map expression to phenotype: e.g., hippocampal expression → memory/learning phenotype.",
    data_sources: ["get_gene_expression", "query_bte (AnatomicalEntity)"],
  },
  {
    number: 4,
    title: "Disease Associations",
    description:
      "All known disease associations with inheritance pattern, mechanism, " +
      "OMIM/MONDO identifiers. Distinguish between confirmed Mendelian disorders, " +
      "risk factor associations, and model organism evidence.",
    data_sources: [
      "query_bte (Disease)",
      "get_disease_info",
      "search_pubmed",
    ],
  },
  {
    number: 5,
    title: "Molecular Mechanism",
    description:
      "Name the gene-specific mechanism model (e.g., 'Dual Disease Model', " +
      "'Three Mechanisms from One Transporter'). Describe each disease mechanism " +
      "with molecular detail: what the mutation does to the protein, how this " +
      "disrupts the pathway, and why this produces the clinical phenotype.",
    data_sources: [
      "get_gene_info",
      "get_gene_constraint",
      "search_pubmed",
      "get_article_details",
    ],
  },
  {
    number: 6,
    title: "Pathway Enrichment (Reactome)",
    description:
      "Top enriched Reactome pathways from the gene + STRING interactors. " +
      "Group by pathway category. Highlight pathways that explain disease mechanism.",
    data_sources: ["reactome_enrichment"],
  },
  {
    number: 7,
    title: "Biological Processes",
    description:
      "GO biological processes from BTE, organized by functional theme. " +
      "Connect processes to disease mechanism.",
    data_sources: ["query_bte (BiologicalProcess)", "get_gene_info"],
  },
  {
    number: 8,
    title: "Protein Interaction Network",
    description:
      "STRING interactors organized into functional modules (not just a list). " +
      "Example modules: 'Chromatin remodeling: HDAC1, EP300, REST', " +
      "'Signaling: SMAD2, SMAD3, BMPR1A'. Include STRING scores.",
    data_sources: [
      "get_string_interactions",
      "query_bte (Gene)",
    ],
  },
  {
    number: 9,
    title: "Counter-Evidence Analysis",
    description:
      "REQUIRED. Address at least 3 counter-arguments. For each: " +
      "state the alternative hypothesis, present the evidence for/against, " +
      "and state the verdict. Example: 'Could dominant disease be haploinsufficiency? " +
      "No — pLI=0.0 and LOEUF=1.18 demonstrate LOF is tolerated in gnomAD.'",
    data_sources: ["log_reasoning (counter_evidence)", "all prior data"],
  },
  {
    number: 10,
    title: "Gene-Specific Context",
    description:
      "VARIES BY GENE. Discover what makes this gene unique during the investigation. " +
      "Examples: 'CLC Family Context' (CLCN7), 'DExH/DEAD-Box Helicase Disease Family' (DHX30), " +
      "'The DEAF1-HTR1A-Serotonin Axis' (DEAF1), 'Therapeutic Landscape' (NGLY1). " +
      "Title this section based on what you discover.",
    data_sources: ["investigation-dependent"],
  },
  {
    number: 11,
    title: "Literature Summary",
    description:
      "Table: PMID, Year, Authors, Key Finding. Organize by topic: " +
      "discovery papers, functional studies, clinical reports, reviews.",
    data_sources: ["search_pubmed", "get_article_details"],
  },
  {
    number: 12,
    title: "Mechanistic Model",
    description:
      "ASCII diagram showing the major functional axes of the gene and how they converge. " +
      "Example: 5 axes branching from central gene, each leading to downstream effects. " +
      "Follow with a Disease Mechanism Summary table: Mutation Class | Molecular Effect | " +
      "Disease | Severity.",
    data_sources: ["synthesis of all prior sections"],
  },
  {
    number: 13,
    title: "Mechanism-to-Phenotype Map",
    description:
      "THE SIGNATURE SECTION. For every clinical feature, trace the specific molecular " +
      "mechanism that explains it. Organize by phenotype category: Cognitive/Language, " +
      "Motor/Movement, Seizures, Behavioral/Psychiatric, Craniofacial, Other. " +
      "Each row: Phenotype | Mechanism/Axis | Explanation (citing expression data, " +
      "pathway enrichment, and literature). No unexplained phenotypes.",
    data_sources: [
      "query_bte (PhenotypicFeature)",
      "query_bte (AnatomicalEntity)",
      "get_disease_info",
      "reactome_enrichment",
      "search_pubmed",
    ],
  },
  {
    number: 14,
    title: "Testable Predictions",
    description:
      "5-7 numbered predictions that could be experimentally validated. " +
      "Each prediction must: state what you predict, explain the rationale, " +
      "and suggest how it could be tested. These must go beyond summarizing " +
      "known data — they should propose NEW experiments or observations.",
    data_sources: ["synthesis of all prior sections"],
  },
  {
    number: 15,
    title: "Data Provenance",
    description:
      "Table: Tool | Source | Data Type for every tool used. " +
      "Include raw data location (investigation directory). " +
      "Add a 'Model Knowledge' section listing which elements " +
      "required domain reasoning beyond raw tool outputs.",
    data_sources: ["investigation metadata"],
  },
];

/* ------------------------------------------------------------------ */
/*  Reasoning patterns                                                 */
/* ------------------------------------------------------------------ */

interface ReasoningPattern {
  name: string;
  rule: string;
  example: string;
}

const REASONING_PATTERNS: ReasoningPattern[] = [
  {
    name: "Constraint-first interpretation",
    rule:
      "ALWAYS check pLI and LOEUF before interpreting disease mechanism. " +
      "pLI near 0 (and LOEUF > 0.35) means LOF is tolerated → dominant disease " +
      "CANNOT be haploinsufficiency. pLI near 1 (and LOEUF < 0.35) means LOF is " +
      "depleted → haploinsufficiency IS plausible for dominant disease.",
    example:
      "DEAF1: pLI=1.69e-18, LOEUF=1.18 → LOF is fully tolerated. Therefore " +
      "the autosomal dominant form (VSVS) must be gain-of-function or dominant-negative, " +
      "which functional studies confirm.",
  },
  {
    name: "Counter-evidence seeking",
    rule:
      "Actively search for evidence that disproves your working hypothesis. " +
      "For every gene, ask at minimum: (1) Could all variants be simple LOF? " +
      "(2) Does the phenotype match what constraint data predict? " +
      "(3) Are there alternative explanations for the clinical features?",
    example:
      "CLCN7: 'Could neurodegeneration be secondary to bone disease?' No — " +
      "Clcn7 knockout mice show neurodegeneration even with normal bone remodeling, " +
      "proving it is a primary lysosomal defect.",
  },
  {
    name: "Mechanism-to-phenotype mapping",
    rule:
      "For EVERY clinical feature in the disease, trace a specific molecular " +
      "pathway that explains it. Use expression data to validate: if the gene " +
      "is expressed in the hippocampus, hippocampal phenotypes (memory/learning) " +
      "are mechanistically plausible. No unexplained phenotypes allowed.",
    example:
      "DHX30: Dyskinesia → DHX30 expressed in basal ganglia + stress granule " +
      "formation disrupts local translation in motor circuits.",
  },
  {
    name: "Multi-axis modeling",
    rule:
      "Group the gene's molecular functions into conceptual axes (3-6 axes). " +
      "Each axis should explain a distinct subset of phenotypes. Show how axes " +
      "can converge (e.g., serotonergic axis + developmental axis both contribute " +
      "to behavioral phenotype).",
    example:
      "DEAF1 five axes: Serotonergic (HTR1A) → mood/behavior; Neural Development → " +
      "brain formation; Immune Tolerance → autoimmunity; Chromatin → gene silencing; " +
      "Developmental Signaling → craniofacial.",
  },
  {
    name: "Genotype-phenotype correlation",
    rule:
      "When a gene causes multiple disease forms, systematically compare: " +
      "inheritance pattern, mutation type, molecular effect, phenotype severity, " +
      "and specific features. Use a comparison table.",
    example:
      "CLCN7: AR osteopetrosis 4 (biallelic LOF) vs AD Albers-Schonberg " +
      "(heterozygous DN) vs HODD (GOF) — three diseases from one gene with " +
      "distinct mutation mechanisms.",
  },
  {
    name: "Cross-referencing data sources",
    rule:
      "Use outputs from one tool as inputs to another. Key cross-references: " +
      "(1) STRING interactors → Reactome enrichment input; " +
      "(2) Expression data → validates mechanism-to-phenotype mapping; " +
      "(3) BTE Gene→Gene results → expands STRING network; " +
      "(4) PubMed results → key PMIDs → get_article_details.",
    example:
      "STRING returns HDAC1, EP300, REST as DEAF1 interactors → include in " +
      "Reactome enrichment → reveals NOTCH signaling and chromatin remodeling " +
      "pathways that explain transcriptional dysregulation phenotype.",
  },
  {
    name: "Forward functional prediction (LOF consequence chain)",
    rule:
      "Reason FORWARD from gene function to predicted phenotype: " +
      "(1) What does this gene normally do? " +
      "(2) If that function is lost, what is the immediate downstream consequence? " +
      "(3) What cellular/tissue-level effect does that consequence produce? " +
      "(4) What clinical phenotype would you EXPECT from that effect? " +
      "(5) Does the expected phenotype match what is actually observed in patients? " +
      "This chain should be constructed for each major function of the gene. " +
      "When prediction matches observation, the mechanism is validated. " +
      "When prediction does NOT match, flag it as a gap requiring explanation.",
    example:
      "DEAF1 normally represses HTR1A transcription → LOF derepresses HTR1A → " +
      "excess 5-HT1A receptor expression → serotonergic signaling dysregulation → " +
      "PREDICT: mood lability, aggression, sleep disturbance, altered pain sensitivity → " +
      "OBSERVED: all four phenotypes present in DAND patients. Chain validated.",
  },
  {
    name: "Pathway guilt-by-association",
    rule:
      "When the gene participates in a known signaling pathway, check what phenotypes " +
      "OTHER genes in that pathway cause when mutated. If other pathway members cause " +
      "a specific phenotype, predict that LOF of your gene may produce a similar phenotype. " +
      "This is especially powerful for: (1) explaining phenotypes that seem unrelated to " +
      "the gene's primary function, (2) predicting phenotypes not yet reported in patients, " +
      "(3) connecting the gene to established disease biology. Always cite the specific " +
      "pathway gene and its known phenotype.",
    example:
      "DEAF1 interacts with SMAD2/3/4 (TGF-beta/BMP pathway) → mutations in other " +
      "TGF-beta pathway genes (TGFBR1, TGFBR2, SMAD3) cause craniofacial defects and " +
      "connective tissue abnormalities → PREDICT DEAF1 LOF affects craniofacial development → " +
      "OBSERVED: brachycephaly, frontal bossing, flat face, joint hypermobility in DAND patients. " +
      "The phenotype is explained by pathway biology, not just DEAF1's primary transcription function.",
  },
];

/* ------------------------------------------------------------------ */
/*  Quality checklist                                                   */
/* ------------------------------------------------------------------ */

const QUALITY_CHECKLIST: string[] = [
  "Did you check constraint data (pLI/LOEUF) before interpreting disease mechanism?",
  "Did you include at least one counter-evidence reasoning step?",
  "Does every phenotype in Section 13 trace to a specific molecular mechanism?",
  "Did you use STRING interactors as input to Reactome enrichment?",
  "Did you include a mechanistic model diagram (ASCII)?",
  "Did you include testable predictions (not just summaries of known data)?",
  "Did you log evidence for key claims with source attribution?",
  "Does Data Provenance distinguish tool-derived vs model-knowledge claims?",
  "Did you identify a gene-specific context section (Section 10)?",
  "Did you run 5+ distinct PubMed searches covering different angles?",
  "Did you build forward LOF consequence chains for each major gene function (function → loss → downstream effect → expected phenotype → compare to observed)?",
  "Did you check what phenotypes OTHER genes in the same pathway cause and use that to explain or predict phenotypes?",
];

/* ------------------------------------------------------------------ */
/*  Response builders                                                   */
/* ------------------------------------------------------------------ */

function buildDataCollectionResponse(gene: string) {
  const phases = buildToolSequencing(gene);
  return {
    protocol_version: "1.0.0",
    phase: "data_collection",
    gene,
    description:
      "Tool sequencing strategy for collecting all data needed for a " +
      "comprehensive gene investigation. Follow these phases in order.",
    tool_sequencing: phases,
    total_steps: phases.reduce((n, p) => n + p.steps.length, 0),
    key_dependencies: [
      "Step 2 (resolve_name) provides the NCBIGene CURIE needed for all BTE queries",
      "Step 8 (get_string_interactions) provides gene list for Reactome enrichment",
      "Steps 16-20 (search_pubmed) provide PMIDs for get_article_details",
    ],
  };
}

function buildSynthesisResponse(gene: string) {
  return {
    protocol_version: "1.0.0",
    phase: "synthesis",
    gene,
    description:
      "Scientific reasoning patterns for synthesizing collected data into a " +
      "coherent mechanistic model. Apply these patterns during analysis.",
    reasoning_patterns: REASONING_PATTERNS,
    counter_evidence_guide: {
      minimum_tests: 3,
      mandatory_questions: [
        `Could all ${gene} disease variants be simple loss-of-function?`,
        `Does the phenotype match what constraint data predict for ${gene}?`,
        "Are there alternative explanations for the clinical features?",
      ],
      format:
        "For each counter-argument: state alternative hypothesis → present evidence → verdict",
    },
  };
}

function buildReportWritingResponse(gene: string) {
  return {
    protocol_version: "1.0.0",
    phase: "report_writing",
    gene,
    output_file: `readme.INFO.${gene}.md`,
    description:
      `Write the report as 'readme.INFO.${gene}.md'. Follow this 15-section ` +
      "template exactly. Apply the quality checklist before finalizing.",
    report_template: REPORT_TEMPLATE,
    quality_checklist: QUALITY_CHECKLIST,
    formatting_notes: [
      "Use markdown tables for structured data (not bulleted lists)",
      "Include a one-line subtitle under the H1 title summarizing the key finding",
      "Use --- horizontal rules between sections",
      "For the mechanistic model (Section 12), use ASCII art / code block for the diagram",
      "For mechanism-to-phenotype map (Section 13), group tables by phenotype category",
      "Testable predictions (Section 14) must be numbered and go beyond data summaries",
    ],
  };
}

function buildFullResponse(gene: string) {
  const phases = buildToolSequencing(gene);
  return {
    protocol_version: "1.0.0",
    phase: "full",
    gene,
    description:
      `Complete investigation protocol for ${gene}. This protocol has been validated ` +
      "across 7 gene investigations producing 35,000+ words of mechanistic biology reports. " +
      "Follow the tool sequencing to collect data, apply reasoning patterns to synthesize, " +
      "and use the report template to write the final report.",
    tool_sequencing: phases,
    total_tool_calls: phases.reduce((n, p) => n + p.steps.length, 0),
    key_dependencies: [
      "Step 2 (resolve_name) provides the NCBIGene CURIE needed for all BTE queries",
      "Step 8 (get_string_interactions) provides gene list for Reactome enrichment",
      "Steps 16-20 (search_pubmed) provide PMIDs for get_article_details",
    ],
    reasoning_patterns: REASONING_PATTERNS,
    counter_evidence_guide: {
      minimum_tests: 3,
      mandatory_questions: [
        `Could all ${gene} disease variants be simple loss-of-function?`,
        `Does the phenotype match what constraint data predict for ${gene}?`,
        "Are there alternative explanations for the clinical features?",
      ],
    },
    report_template: REPORT_TEMPLATE,
    quality_checklist: QUALITY_CHECKLIST,
    output_file: `readme.INFO.${gene}.md`,
  };
}

/* ------------------------------------------------------------------ */
/*  Input schema                                                       */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  gene: z
    .string()
    .describe(
      "Gene symbol to investigate. Examples: 'DEAF1', 'ZBTB20', 'CLCN7', 'NGLY1'"
    ),
  phase: z
    .enum(["full", "data_collection", "synthesis", "report_writing"])
    .optional()
    .default("full")
    .describe(
      "Which phase of the protocol to return. Use 'full' at the start of an " +
        "investigation. Use specific phases mid-investigation to refresh context " +
        "without overwhelming the context window. " +
        "'data_collection' = tool sequencing (30 steps in 6 phases); " +
        "'synthesis' = reasoning patterns and counter-evidence guidelines; " +
        "'report_writing' = 15-section report template and quality checklist."
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                        */
/* ------------------------------------------------------------------ */

export const getInvestigationProtocol: ToolModule = {
  definition: {
    name: "get_investigation_protocol",
    description:
      "Get the complete gene investigation protocol — the methodology that produced " +
      "7 validated mechanistic biology reports (ZBTB20, FAM177A1, NGLY1, CLCN6, CLCN7, " +
      "DEAF1, DHX30). Returns tool sequencing strategy, scientific reasoning patterns, " +
      "15-section report template, and quality checklist.\n\n" +
      "**When to call this tool:**\n" +
      "- At the START of any gene investigation — call with phase='full' to get the complete protocol\n" +
      "- Mid-investigation to refresh specific guidance — call with phase='data_collection', " +
      "'synthesis', or 'report_writing'\n" +
      "- Before writing the report — call with phase='report_writing' for the template\n\n" +
      "**What you get:**\n" +
      "- Tool sequencing: ~33 tool calls in 7 phases with reasoning interleaved at every stage\n" +
      "- Reasoning patterns: 8 scientific reasoning rules (constraint-first, counter-evidence, LOF consequence chains, pathway guilt-by-association, etc.)\n" +
      "- Report template: 15 sections with descriptions and data source mappings\n" +
      "- Quality checklist: 10 self-evaluation items\n\n" +
      "**The gene name is interpolated into tool call examples** so you get " +
      "immediately actionable parameters (not generic placeholders).",
    inputSchema,
  },

  async handler(args) {
    const { gene, phase } = inputSchema.parse(args);
    const g = gene.toUpperCase();

    switch (phase) {
      case "data_collection":
        return toolResult(buildDataCollectionResponse(g));
      case "synthesis":
        return toolResult(buildSynthesisResponse(g));
      case "report_writing":
        return toolResult(buildReportWritingResponse(g));
      case "full":
      default:
        return toolResult(buildFullResponse(g));
    }
  },
};

export default getInvestigationProtocol;
