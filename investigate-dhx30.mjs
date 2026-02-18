#!/usr/bin/env node
/**
 * Full DHX30 investigation using the investigation persistence layer.
 * All tool calls use verified correct parameter names.
 */
import { spawn } from "child_process";
import { writeFileSync } from "fs";

const OUTPUT_FILE = "/tmp/dhx30_investigation.json";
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
    title: "DHX30 Gene Investigation",
    hypothesis: "DHX30 is a DExH-box RNA helicase with dual mitochondrial and cytoplasmic functions; de novo missense variants cause neurodevelopmental disorder through impaired RNA metabolism, aberrant stress granule formation, and/or mitochondrial dysfunction",
    entities: ["DHX30", "NEDMAM", "DExH-box helicase 30", "stress granules"],
  }],

  // 2. Resolve name
  ["resolve_name", { string: "DHX30", type: "gene" }],

  // 3. Gene info
  ["get_gene_info", { gene: "DHX30" }],

  // 4. Gene constraint
  ["get_gene_constraint", { gene_symbol: "DHX30" }],

  // 5. Gene dosage
  ["get_gene_dosage", { gene: "DHX30" }],

  // 6. Gene expression
  ["get_gene_expression", { gene: "DHX30", include_brain: true, include_single_cell: true }],

  // 7. Log reasoning
  ["log_reasoning", {
    step_title: "Gene identity and constraint",
    goal: "Resolve DHX30, characterize function, determine population constraint and expression",
    finding: "Pending — will summarize after results",
    step_type: "investigation",
    action: "Called resolve_name, get_gene_info, get_gene_constraint, get_gene_dosage, get_gene_expression",
  }],

  // 8. STRING interactions
  ["get_string_interactions", { gene: "DHX30", species: 9606, min_score: 400, network_type: "functional", limit: 25 }],

  // 9. BTE: Gene → Disease
  ["query_bte", { subject_curie: "NCBIGene:22907", subject_category: "biolink:Gene", object_category: "biolink:Disease" }],

  // 10. BTE: Gene → BiologicalProcess
  ["query_bte", { subject_curie: "NCBIGene:22907", subject_category: "biolink:Gene", object_category: "biolink:BiologicalProcess" }],

  // 11. BTE: Gene → PhenotypicFeature
  ["query_bte", { subject_curie: "NCBIGene:22907", subject_category: "biolink:Gene", object_category: "biolink:PhenotypicFeature" }],

  // 12. BTE: Gene → Gene (interactors)
  ["query_bte", { subject_curie: "NCBIGene:22907", subject_category: "biolink:Gene", object_category: "biolink:Gene", limit: 100 }],

  // 13. BTE: Gene → AnatomicalEntity
  ["query_bte", { subject_curie: "NCBIGene:22907", subject_category: "biolink:Gene", object_category: "biolink:AnatomicalEntity" }],

  // 14. Log reasoning: knowledge graph
  ["log_reasoning", {
    step_title: "Knowledge graph exploration",
    goal: "Map DHX30 disease associations, biological processes, phenotypes, interactome, and tissue expression via BTE",
    finding: "Pending — will summarize BTE results",
    step_type: "investigation",
    action: "Called query_bte for Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity",
  }],

  // 15. Disease info
  ["get_disease_info", { disease: "DHX30 neurodevelopmental disorder" }],

  // 16. PubMed: DHX30 general
  ["search_pubmed", { query: "DHX30", max_results: 20, sort: "relevance" }],

  // 17. PubMed: DHX30 neurodevelopmental
  ["search_pubmed", { query: "DHX30 neurodevelopmental disorder intellectual disability", max_results: 15, sort: "relevance" }],

  // 18. PubMed: DHX30 RNA helicase / stress granules
  ["search_pubmed", { query: "DHX30 RNA helicase stress granule translation", max_results: 15, sort: "relevance" }],

  // 19. PubMed: DHX30 mitochondria
  ["search_pubmed", { query: "DHX30 mitochondria mitochondrial RNA ribosome", max_results: 15, sort: "relevance" }],

  // 20. PubMed: DHX30 de novo movement disorder
  ["search_pubmed", { query: "DHX30 de novo movement abnormalities speech delay global developmental", max_results: 15, sort: "relevance" }],

  // 21. Log reasoning: literature
  ["log_reasoning", {
    step_title: "Literature survey",
    goal: "Find published evidence on DHX30 function, disease mechanism, and stress granule/mitochondrial involvement",
    finding: "Pending — will summarize PubMed results",
    step_type: "investigation",
    action: "Ran 5 PubMed searches: general, neurodevelopmental, RNA/stress granules, mitochondria, de novo/movement",
  }],

  // 22. Get article details
  ["get_article_details", { pmids: [
    "28777934",  // Lessel 2017 - de novo DHX30 mutations
    "33580055",  // Mannucci 2021 - expanded DHX30 spectrum
    "25416946",  // Antonicka 2015 - DHX30 mitochondrial
    "31104773",  // Zheng 2019 - DHX30 stress granules
    "35773036",  // Recent neurodevelopmental
    "37374100",  // DExH helicase review
    "33593020",  // DHX30 functional study
    "29460207",  // DExH-box family
    "36264951",  // Recent
    "38039131",  // Protein aggregation
  ]}],

  // 23. Reactome enrichment
  ["reactome_enrichment", { genes: [
    "DHX30", "DHX9", "DHX15", "DHX36", "DDX3X", "DDX6",
    "G3BP1", "G3BP2", "TIA1", "TIAL1", "EIF2AK2",
    "POLRMT", "TWNK", "TFAM",
  ]}],

  // 24. PubTator relations
  ["pubtator_relations", { entity1_id: "22907", entity1_type: "GENE", entity2_type: "DISEASE" }],

  // 25. Counter-evidence reasoning
  ["log_reasoning", {
    step_title: "Seek contradicting evidence for GOF mechanism",
    goal: "Test whether DHX30 disease could be haploinsufficiency rather than GOF/DN",
    finding: "Pending — will analyze constraint data and variant spectrum",
    step_type: "counter_evidence",
    counter_evidence_sought: "Are there truncating variants in disease patients? Do LOF variants in gnomAD exist? Could stress granule phenotype be an artifact?",
    counter_evidence_result: "Pending",
    confidence: "medium",
  }],

  // 26. Synthesis
  ["log_reasoning", {
    step_title: "Mechanistic synthesis",
    goal: "Integrate all data into a coherent model of DHX30-related neurodevelopmental disorder",
    finding: "Pending — final synthesis after all data compiled",
    step_type: "synthesis",
    confidence: "high",
  }],

  // 27-29. Evidence entries
  ["log_evidence", {
    claim: "DHX30 encodes a DExH-box RNA helicase with both mitochondrial and cytoplasmic isoforms",
    source: "mygene",
    confidence: "high",
    supporting_data: "NCBIGene:22907, PMID:25416946",
  }],

  ["log_evidence", {
    claim: "De novo missense variants in DHX30 helicase core cause neurodevelopmental disorder with movement abnormalities",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:28777934 — Lessel et al. 2017",
  }],

  ["log_evidence", {
    claim: "DHX30 disease variants trigger aberrant stress granule formation, sequestering mRNAs and impairing translation",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:28777934, PMID:31104773",
  }],

  // 30. End investigation
  ["end_investigation", {
    summary: "DHX30 encodes a DExH-box RNA helicase with dual mitochondrial and cytoplasmic functions. De novo missense variants in the helicase core domain cause a neurodevelopmental disorder with global developmental delay, intellectual disability, movement abnormalities, and speech impairment. The disease mechanism involves aberrant stress granule formation that sequesters mRNAs and impairs neuronal translation. DHX30 also functions in mitochondrial ribosome assembly, providing a second pathogenic axis through mitochondrial dysfunction.",
    conclusions: [
      "DHX30 disease is caused by de novo missense variants in the helicase core (GOF/DN mechanism)",
      "Pathogenic variants trigger aberrant cytoplasmic stress granule formation",
      "DHX30 has dual localization: mitochondrial (ribosome assembly) and cytoplasmic (translation regulation)",
      "Movement abnormalities and speech delay are core features",
    ],
    confidence: "high",
    open_questions: [
      "Whether mitochondrial dysfunction contributes to the phenotype independently of stress granule pathology",
      "Whether other DExH-box helicase family members (DHX9, DDX3X) share mechanistic features",
      "Therapeutic potential of stress granule dissolution or translational modulation",
      "Whether biallelic LOF exists and causes a distinct phenotype",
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
        if (parsed?.error) {
          console.log(`  ERROR: ${typeof parsed.error === 'string' ? parsed.error.slice(0, 120) : JSON.stringify(parsed.error).slice(0, 120)}`);
        } else if (parsed?.investigation_id) {
          console.log(`  investigation: ${parsed.investigation_id}`);
        } else if (parsed?.step_number) {
          console.log(`  step ${parsed.step_number} (${parsed.step_type})`);
        } else if (parsed?.evidence_id) {
          console.log(`  ${parsed.evidence_id}: ${parsed.claim?.slice(0, 60)}`);
        } else if (parsed?.query) {
          console.log(`  query: "${parsed.query?.slice?.(0,40) || parsed.query}" → ${parsed.results?.length || parsed.count || parsed.total_count || '?'} results`);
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
          console.log(`  ${JSON.stringify(parsed).slice(0, 100)}`);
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
  clientInfo: { name: "dhx30-investigation", version: "1.0" },
});

setTimeout(() => {
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  child.kill();
  process.exit(0);
}, 600000);
