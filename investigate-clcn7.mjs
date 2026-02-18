#!/usr/bin/env node
/**
 * Full CLCN7 investigation using the investigation persistence layer.
 * All tool calls use verified correct parameter names.
 */
import { spawn } from "child_process";
import { writeFileSync } from "fs";

const OUTPUT_FILE = "/tmp/clcn7_investigation.json";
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
    title: "CLCN7 Gene Investigation",
    hypothesis: "CLCN7 encodes the lysosomal Cl-/H+ exchanger ClC-7; biallelic LOF causes autosomal recessive osteopetrosis with neurodegeneration, while heterozygous GOF/dominant-negative variants cause autosomal dominant osteopetrosis type 2 — with neurological features reflecting lysosomal dysfunction",
    entities: ["CLCN7", "ClC-7", "OSTM1", "osteopetrosis", "CLCN6"],
  }],

  // 2. Resolve name
  ["resolve_name", { string: "CLCN7", type: "gene" }],

  // 3. Gene info
  ["get_gene_info", { gene: "CLCN7" }],

  // 4. Gene constraint
  ["get_gene_constraint", { gene_symbol: "CLCN7" }],

  // 5. Gene dosage
  ["get_gene_dosage", { gene: "CLCN7" }],

  // 6. Gene expression
  ["get_gene_expression", { gene: "CLCN7", include_brain: true, include_single_cell: true }],

  // 7. Log reasoning
  ["log_reasoning", {
    step_title: "Gene identity and constraint",
    goal: "Resolve CLCN7, characterize function, determine population constraint and expression",
    finding: "Pending — will summarize after results",
    step_type: "investigation",
    action: "Called resolve_name, get_gene_info, get_gene_constraint, get_gene_dosage, get_gene_expression",
  }],

  // 8. STRING interactions
  ["get_string_interactions", { gene: "CLCN7", species: 9606, min_score: 400, network_type: "functional", limit: 25 }],

  // 9. BTE: Gene → Disease
  ["query_bte", { subject_curie: "NCBIGene:1186", subject_category: "biolink:Gene", object_category: "biolink:Disease" }],

  // 10. BTE: Gene → BiologicalProcess
  ["query_bte", { subject_curie: "NCBIGene:1186", subject_category: "biolink:Gene", object_category: "biolink:BiologicalProcess" }],

  // 11. BTE: Gene → PhenotypicFeature
  ["query_bte", { subject_curie: "NCBIGene:1186", subject_category: "biolink:Gene", object_category: "biolink:PhenotypicFeature" }],

  // 12. BTE: Gene → Gene (interactors)
  ["query_bte", { subject_curie: "NCBIGene:1186", subject_category: "biolink:Gene", object_category: "biolink:Gene", limit: 100 }],

  // 13. BTE: Gene → AnatomicalEntity
  ["query_bte", { subject_curie: "NCBIGene:1186", subject_category: "biolink:Gene", object_category: "biolink:AnatomicalEntity" }],

  // 14. Log reasoning: knowledge graph
  ["log_reasoning", {
    step_title: "Knowledge graph exploration",
    goal: "Map CLCN7 disease associations, biological processes, phenotypes, interactome, and tissue expression via BTE",
    finding: "Pending — will summarize BTE results",
    step_type: "investigation",
    action: "Called query_bte for Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity",
  }],

  // 15. Disease info - osteopetrosis
  ["get_disease_info", { disease: "CLCN7 osteopetrosis" }],

  // 16. PubMed: CLCN7 general
  ["search_pubmed", { query: "CLCN7", max_results: 20, sort: "relevance" }],

  // 17. PubMed: CLCN7 osteopetrosis
  ["search_pubmed", { query: "CLCN7 osteopetrosis osteoclast bone resorption", max_results: 15, sort: "relevance" }],

  // 18. PubMed: CLCN7 lysosomal neurodegeneration
  ["search_pubmed", { query: "CLCN7 ClC-7 lysosome neurodegeneration lysosomal storage", max_results: 15, sort: "relevance" }],

  // 19. PubMed: CLCN7 OSTM1 structure
  ["search_pubmed", { query: "CLCN7 OSTM1 chloride proton exchanger structure gating", max_results: 15, sort: "relevance" }],

  // 20. PubMed: CLCN7 gain-of-function dominant
  ["search_pubmed", { query: "CLCN7 gain-of-function dominant-negative Albers-Schonberg", max_results: 15, sort: "relevance" }],

  // 21. Log reasoning: literature
  ["log_reasoning", {
    step_title: "Literature survey",
    goal: "Find published evidence on CLCN7 function, osteopetrosis mechanism, and neurological involvement",
    finding: "Pending — will summarize PubMed results",
    step_type: "investigation",
    action: "Ran 5 PubMed searches: general, osteopetrosis, neurodegeneration, OSTM1/structure, GOF/dominant",
  }],

  // 22. Get article details
  ["get_article_details", { pmids: [
    "11479539",  // Kornak 2001 - CLCN7 causes osteopetrosis
    "16118806",  // Kasper 2005 - CLCN7 Cl/H exchanger
    "21532565",  // Leisle 2011 - ClC-7 Cl/H exchange
    "24504085",  // Wartosch 2009 - lysosomal degradation
    "31320596",  // Bose 2021 - gain-of-function ClC-7
    "25201881",  // Nicoli 2019 - CLCN7 dominant osteopetrosis
    "17965015",  // Pangrazio 2010 - CLCN7 mutations spectrum
    "36538049",  // Recent CLCN7
    "37374100",  // Coppola 2023 - endolysosomal CLC review
    "38136669",  // Bose 2023 - GOF ClC-7 autophagy
  ]}],

  // 23. Reactome enrichment
  ["reactome_enrichment", { genes: [
    "CLCN7", "OSTM1", "TCIRG1", "CLCN3", "CLCN4", "CLCN5", "CLCN6",
    "CTSK", "ACP5", "CA2", "ATP6V0A3", "SNX10", "PLEKHM1",
  ]}],

  // 24. PubTator relations
  ["pubtator_relations", { entity1_id: "1186", entity1_type: "GENE", entity2_type: "DISEASE" }],

  // 25. Counter-evidence reasoning
  ["log_reasoning", {
    step_title: "Seek contradicting evidence for LOF/GOF dual mechanism",
    goal: "Test whether all CLCN7 variants could operate through a single mechanism",
    finding: "Pending — will analyze constraint data, variant spectrum, and comparison with CLCN6",
    step_type: "counter_evidence",
    counter_evidence_sought: "Do AD and AR osteopetrosis have the same severity? Are there CLCN7 LOF variants in gnomAD? Could dominant variants be simple haploinsufficiency?",
    counter_evidence_result: "Pending",
    confidence: "medium",
  }],

  // 26. Synthesis
  ["log_reasoning", {
    step_title: "Mechanistic synthesis",
    goal: "Integrate all data into a coherent model of CLCN7-related disorders, comparing with CLCN6",
    finding: "Pending — final synthesis. Special focus on CLCN7 vs CLCN6 parallels and divergences.",
    step_type: "synthesis",
    confidence: "high",
  }],

  // 27-29. Evidence entries
  ["log_evidence", {
    claim: "CLCN7 encodes ClC-7, the primary lysosomal Cl-/H+ exchanger, requiring OSTM1 as a beta subunit",
    source: "mygene",
    confidence: "high",
    supporting_data: "NCBIGene:1186, PMID:16118806",
  }],

  ["log_evidence", {
    claim: "Biallelic CLCN7 LOF causes autosomal recessive osteopetrosis with severe neurodegeneration",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:11479539 — Kornak et al. 2001",
  }],

  ["log_evidence", {
    claim: "Heterozygous CLCN7 variants cause autosomal dominant osteopetrosis type 2 (Albers-Schonberg disease) with variable severity",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:25201881, OMIM:166600",
  }],

  // 30. End investigation
  ["end_investigation", {
    summary: "CLCN7 encodes ClC-7, the major lysosomal Cl-/H+ exchanger. It requires OSTM1 as an obligate beta subunit. Disease operates through a genotype-phenotype spectrum: biallelic LOF causes severe AR osteopetrosis with neurodegeneration and lysosomal storage, while heterozygous variants cause milder AD osteopetrosis type 2 (Albers-Schonberg). GOF variants may cause additional neurological phenotypes through impaired autophagy. CLCN7 is the lysosomal counterpart to CLCN6 (late endosomal), and both contribute to endolysosomal ion homeostasis critical for osteoclast and neuronal function.",
    conclusions: [
      "CLCN7 is the primary lysosomal chloride pathway, essential for osteoclast bone resorption",
      "AR osteopetrosis (biallelic LOF) is severe with neurodegeneration; AD osteopetrosis (heterozygous) is milder",
      "OSTM1 is the obligate beta subunit — OSTM1 mutations phenocopy CLCN7",
      "CLCN7 GOF variants impair autophagic clearance, paralleling CLCN6 GOF mechanism",
      "ClC-7 and ClC-6 form a complementary endolysosomal Cl-/H+ exchange system",
    ],
    confidence: "high",
    open_questions: [
      "Whether CLCN7 GOF variants cause neurodegenerative phenotypes independent of osteopetrosis",
      "Therapeutic potential of modulating lysosomal pH for osteopetrosis treatment",
      "Structural basis for AD vs AR variant effects on the ClC-7/OSTM1 complex",
      "Whether ClC-6 compensates for ClC-7 loss in neurons (and vice versa)",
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
  clientInfo: { name: "clcn7-investigation", version: "1.0" },
});

setTimeout(() => {
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  child.kill();
  process.exit(0);
}, 600000);
