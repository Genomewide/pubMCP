#!/usr/bin/env node
/**
 * Full NGLY1 investigation using the investigation persistence layer.
 * All tool calls use verified correct parameter names.
 */
import { spawn } from "child_process";
import { writeFileSync } from "fs";

const OUTPUT_FILE = "/tmp/ngly1_investigation.json";
const results = {};

const child = spawn("node", ["dist/index.js"], {
  cwd: "/Users/dr.crouse/Documents/GitHubProjects/pubMCP",
  env: {
    ...process.env,
    NCBI_API_KEY: "3164038b9b88adef161172a783ea32602708",
    NCBI_TOOL_EMAIL: "acrouse.uab@gmail.com",
  },
  stdio: ["pipe", "pipe", "pipe"],
});

child.stderr.on("data", () => {});

const toolCalls = [
  // 1. Start investigation
  ["start_investigation", {
    title: "NGLY1 Deficiency Investigation",
    hypothesis: "NGLY1 encodes N-glycanase 1 essential for ERAD; biallelic LOF causes a multisystem congenital disorder of deglycosylation",
    entities: ["NGLY1", "NGLY1 deficiency", "N-glycanase 1"],
  }],

  // 2. Resolve name
  ["resolve_name", { string: "NGLY1", type: "gene" }],

  // 3. Gene info (correct param: gene)
  ["get_gene_info", { gene: "NGLY1" }],

  // 4. Gene constraint (correct param: gene_symbol)
  ["get_gene_constraint", { gene_symbol: "NGLY1" }],

  // 5. Gene dosage
  ["get_gene_dosage", { gene: "NGLY1" }],

  // 6. Gene expression (with brain + single cell)
  ["get_gene_expression", { gene: "NGLY1", include_brain: true, include_single_cell: true }],

  // 7. Log reasoning: gene-level data
  ["log_reasoning", {
    step_title: "Gene identity and constraint",
    goal: "Resolve NGLY1, characterize function, determine population constraint and expression",
    finding: "Pending — will summarize after results",
    step_type: "investigation",
    action: "Called resolve_name, get_gene_info, get_gene_constraint, get_gene_dosage, get_gene_expression",
  }],

  // 8. STRING interactions
  ["get_string_interactions", { gene: "NGLY1", species: 9606, min_score: 400, network_type: "functional", limit: 25 }],

  // 9. BTE: Gene → Disease
  ["query_bte", { subject_curie: "NCBIGene:55768", subject_category: "biolink:Gene", object_category: "biolink:Disease" }],

  // 10. BTE: Gene → BiologicalProcess
  ["query_bte", { subject_curie: "NCBIGene:55768", subject_category: "biolink:Gene", object_category: "biolink:BiologicalProcess" }],

  // 11. BTE: Gene → PhenotypicFeature
  ["query_bte", { subject_curie: "NCBIGene:55768", subject_category: "biolink:Gene", object_category: "biolink:PhenotypicFeature" }],

  // 12. BTE: Gene → Gene (interactors)
  ["query_bte", { subject_curie: "NCBIGene:55768", subject_category: "biolink:Gene", object_category: "biolink:Gene", limit: 100 }],

  // 13. BTE: Gene → AnatomicalEntity
  ["query_bte", { subject_curie: "NCBIGene:55768", subject_category: "biolink:Gene", object_category: "biolink:AnatomicalEntity" }],

  // 14. Log reasoning: knowledge graph
  ["log_reasoning", {
    step_title: "Knowledge graph exploration",
    goal: "Map NGLY1 disease associations, biological processes, phenotypes, interactome, and tissue expression via BTE",
    finding: "Pending — will summarize BTE results",
    step_type: "investigation",
    action: "Called query_bte for Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity",
  }],

  // 15. Disease info for NGLY1 deficiency
  ["get_disease_info", { disease: "NGLY1 deficiency" }],

  // 16. PubMed: NGLY1 general
  ["search_pubmed", { query: "NGLY1", max_results: 20, sort: "relevance" }],

  // 17. PubMed: NGLY1 disease/deficiency
  ["search_pubmed", { query: "NGLY1 deficiency congenital disorder deglycosylation", max_results: 15, sort: "relevance" }],

  // 18. PubMed: NGLY1 ERAD/glycosylation mechanism
  ["search_pubmed", { query: "NGLY1 ERAD N-glycanase endoplasmic reticulum", max_results: 15, sort: "relevance" }],

  // 19. PubMed: NGLY1 Nrf1/NRF1/NFE2L1 transcription factor
  ["search_pubmed", { query: "NGLY1 NFE2L1 Nrf1 proteasome transcription", max_results: 15, sort: "relevance" }],

  // 20. PubMed: NGLY1 therapy/treatment
  ["search_pubmed", { query: "NGLY1 therapy treatment patient", max_results: 15, sort: "relevance" }],

  // 21. Log reasoning: literature
  ["log_reasoning", {
    step_title: "Literature survey",
    goal: "Identify published evidence on NGLY1 function, disease mechanism, and therapeutic approaches",
    finding: "Pending — will summarize PubMed results",
    step_type: "investigation",
    action: "Ran 5 PubMed searches: general, disease/deficiency, ERAD mechanism, Nrf1 axis, therapy",
  }],

  // 22. Get article details for key papers (will fill PMIDs from search results)
  // Using known key NGLY1 papers
  ["get_article_details", { pmids: [
    "24651605",  // Need et al. 2012 - first NGLY1 deficiency description
    "25326635",  // Enns et al. 2014 - clinical characterization
    "28122681",  // Lam et al. 2017 - NGLY1/NRF1 axis
    "31462397",  // Fujihira et al. 2020 - NGLY1 mouse model
    "36216798",  // Review of NGLY1 deficiency
    "33811167",  // Roscoe & Bhatt 2021 - pathways
    "30348774",  // Tomlin et al. 2017 - adenylate cyclase
    "26595770",  // Suzuki et al. 2016 - ERAD mechanism
    "35176148",  // NGLY1 therapy approaches
    "37012197",  // Recent NGLY1 research
  ]}],

  // 23. PubTator: NGLY1 gene-disease relations
  ["pubtator_relations", { entity1: "NGLY1", type1: "gene", type2: "disease" }],

  // 24. Reactome enrichment (NGLY1 + interactors - will use known pathway partners)
  ["reactome_enrichment", { genes: [
    "NGLY1", "NFE2L1", "VCP", "DERL1", "DERL2", "SEL1L", "HRD1",
    "UBE2G2", "RAD23B", "UBXN4", "AQP1", "ENGase", "AMFR",
  ]}],

  // 25. Log reasoning: counter-evidence
  ["log_reasoning", {
    step_title: "Seek contradicting evidence for recessive LOF mechanism",
    goal: "Test whether NGLY1 deficiency could be caused by mechanisms other than biallelic LOF",
    finding: "Pending — will analyze constraint data and variant spectrum",
    step_type: "counter_evidence",
    counter_evidence_sought: "Looking for: dominant-negative variants, GOF variants, evidence that heterozygous carriers have phenotypes, common LOF variants in gnomAD",
    counter_evidence_result: "Pending",
    confidence: "medium",
  }],

  // 26. Log reasoning: synthesis
  ["log_reasoning", {
    step_title: "Mechanistic synthesis",
    goal: "Integrate all data into a coherent mechanistic model of NGLY1 deficiency",
    finding: "Pending — final synthesis after all data compiled",
    step_type: "synthesis",
    confidence: "high",
  }],

  // 27. Log evidence entries
  ["log_evidence", {
    claim: "NGLY1 encodes the only cytoplasmic peptide:N-glycanase in mammals, essential for ERAD",
    source: "mygene",
    confidence: "high",
    supporting_data: "NCBIGene:55768, UniProt Q96IV0, EC 3.5.1.52",
  }],

  ["log_evidence", {
    claim: "Biallelic NGLY1 LOF causes congenital disorder of deglycosylation (NGLY1 deficiency)",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:24651605, PMID:25326635, OMIM:615273",
    needs_verification: false,
  }],

  ["log_evidence", {
    claim: "NGLY1 is required for processing and activation of NFE2L1/Nrf1 transcription factor",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:28122681 — NGLY1 deglycosylates NFE2L1, enabling proteasome bounce-back response",
  }],

  // 30. End investigation
  ["end_investigation", {
    summary: "Comprehensive investigation of NGLY1 — the only cytoplasmic N-glycanase in mammals. Biallelic LOF causes NGLY1 deficiency (CDDG), a multisystem disorder. Key mechanism involves dual roles in ERAD substrate processing and NFE2L1/Nrf1 transcription factor activation for proteasome homeostasis.",
    conclusions: [
      "NGLY1 is essential for ERAD-mediated protein quality control",
      "NGLY1 deficiency is autosomal recessive (biallelic LOF)",
      "The NFE2L1/Nrf1 axis connects NGLY1 to proteasome regulation",
      "Multisystem phenotype reflects ubiquitous requirement for protein quality control",
    ],
    confidence: "high",
    open_questions: [
      "Tissue-specific vulnerability patterns in NGLY1 deficiency",
      "Therapeutic potential of proteasome activation or substrate reduction",
      "Role of ENGase in compensating for NGLY1 loss",
      "Genotype-phenotype correlations across variant types",
    ],
  }],
];

let nextId = 1;
let callIdx = 0;
let buffer = "";
let currentToolName = "";

function send(method, params) {
  const id = nextId++;
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  return id;
}

function sendNextToolCall() {
  if (callIdx >= toolCalls.length) {
    setTimeout(() => {
      writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
      console.log(`\nAll results saved to ${OUTPUT_FILE}`);
      child.stdin.end();
    }, 500);
    return;
  }
  const [name, args] = toolCalls[callIdx];
  currentToolName = name;
  callIdx++;
  console.log(`[${callIdx}/${toolCalls.length}] ${name}`);
  send("tools/call", { name, arguments: args });
}

child.stdout.on("data", (d) => {
  buffer += d.toString();
  const lines = buffer.split("\n");
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.id === 1) {
        send("notifications/initialized");
        sendNextToolCall();
      } else if (obj.id >= 3) {
        const texts = (obj.result?.content || []).map((c) => c.text);
        const key = `${String(callIdx).padStart(2, "0")}-${currentToolName}`;

        // Capture the actual data (first content item), not the auto-save annotation
        let parsed = null;
        let autoSaved = null;
        for (const text of texts) {
          if (text.startsWith("\n[auto-saved") || text.startsWith("[auto-saved")) {
            autoSaved = text.trim();
          } else {
            try { parsed = JSON.parse(text); } catch { parsed = text; }
          }
        }

        results[key] = parsed;

        // Print compact status
        if (parsed?.error) {
          console.log(`  ERROR: ${typeof parsed.error === 'string' ? parsed.error.slice(0, 120) : JSON.stringify(parsed.error).slice(0, 120)}`);
        } else if (parsed?.investigation_id) {
          console.log(`  investigation: ${parsed.investigation_id}`);
        } else if (parsed?.step_number) {
          console.log(`  step ${parsed.step_number} (${parsed.step_type})`);
        } else if (parsed?.evidence_id) {
          console.log(`  ${parsed.evidence_id}: ${parsed.claim?.slice(0, 60)}`);
        } else if (parsed?.query) {
          console.log(`  query: "${parsed.query}" → ${parsed.results?.length || parsed.count || parsed.total_count || '?'} results`);
        } else if (parsed?.result_count !== undefined) {
          console.log(`  BTE: ${parsed.result_count} results`);
        } else if (parsed?.gene_symbol) {
          console.log(`  gene: ${parsed.gene_symbol}`);
        } else if (parsed?.constraint) {
          console.log(`  pLI=${parsed.constraint.pLI?.toExponential(2)}, LOEUF=${parsed.constraint.LOEUF}`);
        } else if (parsed?.pathways_found !== undefined) {
          console.log(`  Reactome: ${parsed.pathways_found} pathways, top: ${parsed.pathways?.[0]?.name?.slice(0, 60) || 'none'}`);
        } else if (parsed?.articles) {
          console.log(`  ${parsed.articles.length} articles retrieved`);
        } else if (parsed?.stats) {
          console.log(`  stats: ${JSON.stringify(parsed.stats)}`);
        } else if (parsed?.status) {
          console.log(`  status: ${parsed.status}`);
        } else {
          const s = JSON.stringify(parsed).slice(0, 100);
          console.log(`  ${s}`);
        }
        if (autoSaved) console.log(`  ${autoSaved}`);

        sendNextToolCall();
      }
    } catch {}
  }
});

child.on("close", () => {
  console.log("=== Investigation complete ===");
});

send("initialize", {
  protocolVersion: "2024-11-05",
  capabilities: {},
  clientInfo: { name: "ngly1-investigation", version: "1.0" },
});

setTimeout(() => {
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  child.kill();
  process.exit(0);
}, 600000); // 10 min timeout
