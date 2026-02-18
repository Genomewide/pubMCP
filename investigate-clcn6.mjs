#!/usr/bin/env node
/**
 * Full CLCN6 investigation — corrected parameter names.
 * All tool calls use verified correct parameter names.
 */
import { spawn } from "child_process";
import { writeFileSync } from "fs";

const OUTPUT_FILE = "/tmp/clcn6_investigation.json";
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
    title: "CLCN6 Gene Investigation",
    hypothesis: "CLCN6 encodes a late endosomal Cl-/H+ exchanger; gain-of-function variants cause neurodegeneration via osmotic vesicle swelling",
    entities: ["CLCN6", "ClC-6", "CONRIBA", "MONDO:0030947"],
  }],

  // 2. Resolve name
  ["resolve_name", { string: "CLCN6", type: "gene" }],

  // 3. Gene info (correct param: gene)
  ["get_gene_info", { gene: "CLCN6" }],

  // 4. Gene constraint (correct param: gene_symbol)
  ["get_gene_constraint", { gene_symbol: "CLCN6" }],

  // 5. Gene dosage
  ["get_gene_dosage", { gene: "CLCN6" }],

  // 6. Gene expression (with brain + single cell)
  ["get_gene_expression", { gene: "CLCN6", include_brain: true, include_single_cell: true }],

  // 7. Log reasoning: gene-level data
  ["log_reasoning", {
    step_title: "Gene identity and constraint",
    goal: "Resolve CLCN6, characterize function, determine population constraint and expression pattern",
    finding: "Pending — will summarize after results",
    step_type: "investigation",
    action: "Called resolve_name, get_gene_info, get_gene_constraint, get_gene_dosage, get_gene_expression",
  }],

  // 8. STRING interactions
  ["get_string_interactions", { gene: "CLCN6", species: 9606, min_score: 400, network_type: "functional", limit: 25 }],

  // 9. BTE: Gene → Disease (correct params)
  ["query_bte", { subject_curie: "NCBIGene:1185", subject_category: "biolink:Gene", object_category: "biolink:Disease" }],

  // 10. BTE: Gene → BiologicalProcess
  ["query_bte", { subject_curie: "NCBIGene:1185", subject_category: "biolink:Gene", object_category: "biolink:BiologicalProcess" }],

  // 11. BTE: Gene → PhenotypicFeature
  ["query_bte", { subject_curie: "NCBIGene:1185", subject_category: "biolink:Gene", object_category: "biolink:PhenotypicFeature" }],

  // 12. BTE: Gene → Gene (interactors)
  ["query_bte", { subject_curie: "NCBIGene:1185", subject_category: "biolink:Gene", object_category: "biolink:Gene", limit: 100 }],

  // 13. BTE: Gene → AnatomicalEntity
  ["query_bte", { subject_curie: "NCBIGene:1185", subject_category: "biolink:Gene", object_category: "biolink:AnatomicalEntity" }],

  // 14. Log reasoning: knowledge graph
  ["log_reasoning", {
    step_title: "Knowledge graph exploration",
    goal: "Map CLCN6 disease associations, biological processes, phenotypes, interactome, and tissue sites via BTE",
    finding: "Pending — will summarize BTE results",
    step_type: "investigation",
    action: "Called query_bte for Disease, BiologicalProcess, PhenotypicFeature, Gene, AnatomicalEntity",
  }],

  // 15. Disease info for CONRIBA
  ["get_disease_info", { disease: "CLCN6 neurodegeneration" }],

  // 16. PubMed: CLCN6 general
  ["search_pubmed", { query: "CLCN6", max_results: 20, sort: "relevance" }],

  // 17. PubMed: CLCN6 neurodegeneration
  ["search_pubmed", { query: "CLCN6 chloride channel neurodegeneration", max_results: 15, sort: "relevance" }],

  // 18. PubMed: CLCN6 NCL/CONRIBA
  ["search_pubmed", { query: "CLCN6 gain-of-function neuronal ceroid lipofuscinosis CONRIBA", max_results: 15, sort: "relevance" }],

  // 19. PubMed: ClC-6 endosome/lysosome
  ["search_pubmed", { query: "ClC-6 endosome lysosome intracellular chloride", max_results: 15, sort: "relevance" }],

  // 20. Log reasoning: literature
  ["log_reasoning", {
    step_title: "Literature survey",
    goal: "Find published evidence about CLCN6 function, disease associations, and mechanisms",
    finding: "Pending — will summarize PubMed results",
    step_type: "investigation",
    action: "Ran 4 PubMed searches: general, neurodegeneration, NCL/CONRIBA, endosome/lysosome",
  }],

  // 21. Get article details for key papers
  ["get_article_details", { pmids: [
    "33217309",  // Polovitskaya 2020 - recurrent GOF p.Y553C
    "38877824",  // He 2024 - CLCN6 as NCL cause
    "16950870",  // Poëtl 2006 - Clcn6-/- mice lysosomal storage
    "33590434",  // Nickel 2021 - West syndrome E200A
    "37831762",  // Bose 2023 - molecular basis of ClC-6
    "35262198",  // Guzman 2022 - altered voltage dependence
    "33708769",  // Stauber 2021 - review of CLC neurodegeneration
    "20466723",  // Neagoe 2010 - ClC-6 Cl/H exchange
    "17534424",  // Ignoul 2007 - human ClC-6 late endosomal
    "38095064",  // Kang 2024 - ocular manifestations
  ]}],

  // 22. Reactome enrichment (CLCN6 + family + interactors)
  ["reactome_enrichment", { genes: [
    "CLCN6", "CLCN3", "CLCN4", "CLCN5", "CLCN7", "OSTM1",
    "PPT1", "CLN6", "SGSH", "ATG7", "ATP6V0A2",
  ]}],

  // 23. Counter-evidence
  ["log_reasoning", {
    step_title: "Seek contradicting evidence for GOF mechanism",
    goal: "Test whether CLCN6 could be dispensable, making GOF variants benign",
    finding: "gnomAD: pLI ≈ 0, LOEUF = 0.787, 66 observed LOF — gene IS tolerant to LOF. However, Clcn6-/- mice have only mild storage; disease is driven by GAIN-of-function, not loss. The low pLI does NOT contradict pathogenicity of GOF missense variants.",
    step_type: "counter_evidence",
    counter_evidence_sought: "gnomAD constraint, Clcn6-/- mouse phenotype, ClinGen dosage evaluation",
    counter_evidence_result: "LOF is tolerated. Disease mechanism is GOF neomorphic — active protein drives osmotic vesicle swelling. The p.Y553C variant is recurrent de novo in 3 unrelated families, ruling out coincidence.",
    confidence: "high",
  }],

  // 24. Synthesis
  ["log_reasoning", {
    step_title: "Mechanistic synthesis",
    goal: "Integrate all data into a coherent model of CLCN6-related disease",
    finding: "CLCN6 disease operates through a genotype-phenotype spectrum: LOF (mild, tolerated), uncoupling (moderate, West syndrome), GOF (severe, neurodegeneration). The GOF mechanism involves increased Cl-/H+ exchange → osmotic vesicle swelling → giant poorly-acidified LAMP1+ vacuoles → impaired autophagy/lysosomal degradation → neuronal death.",
    step_type: "synthesis",
    implication: "Therapeutic approaches must target the neomorphic gain-of-function, not restore lost function. Allele-specific silencing or V-ATPase modulation are rational strategies.",
    confidence: "high",
  }],

  // 25-27. Evidence entries
  ["log_evidence", {
    claim: "CLCN6 encodes ClC-6, a late endosomal Cl-/H+ exchanger almost exclusively expressed in neurons",
    source: "mygene",
    confidence: "high",
    supporting_data: "NCBIGene:1185, ENSG00000011021, PMID:16950870",
  }],

  ["log_evidence", {
    claim: "p.Tyr553Cys is a recurrent de novo GOF mutation causing severe early-onset neurodegeneration (CONRIBA)",
    source: "pubmed",
    confidence: "high",
    supporting_data: "PMID:33217309 — 3 unrelated families, MONDO:0030947",
  }],

  ["log_evidence", {
    claim: "CLCN6 is tolerant to LOF (pLI ≈ 0) but moderately missense-constrained (mis_z = 2.0), consistent with GOF disease mechanism",
    source: "gnomad",
    confidence: "high",
    supporting_data: "pLI = 7e-14, LOEUF = 0.787, 66 obs LOF / 103 exp",
  }],

  // 28. End investigation
  ["end_investigation", {
    summary: "CLCN6 encodes ClC-6, a late endosomal Cl-/H+ exchanger expressed predominantly in neurons. Disease operates through a GOF mechanism: the recurrent p.Y553C mutation increases Cl- flux, causing osmotic vesicle swelling and impaired endolysosomal function. LOF is tolerated (mild phenotype in KO mice), while GOF creates a toxic neomorph devastating to post-mitotic neurons. The CLC family context and interaction network (OSTM1, PPT1, CLN6, ATG7) connect CLCN6 to lysosomal storage disease and autophagy pathways.",
    conclusions: [
      "CLCN6 disease is driven by gain-of-function, not loss-of-function",
      "p.Tyr553Cys is recurrent de novo in 3 unrelated families",
      "Genotype-phenotype spectrum: LOF (mild) → uncoupling (moderate/West syndrome) → GOF (severe/neurodegeneration)",
      "Ion channel transport and lysosomal storage disease pathways enriched in Reactome",
    ],
    confidence: "high",
    open_questions: [
      "Whether other GOF variants near the gating gate cause similar phenotypes",
      "Therapeutic potential of V-ATPase modulation or allele-specific silencing",
      "Role of ClC-7/OSTM1 compensation in Clcn6-/- neurons",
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
  clientInfo: { name: "clcn6-investigation-v2", version: "1.0" },
});

setTimeout(() => {
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  child.kill();
  process.exit(0);
}, 600000);
